import os
import logging
from datetime import datetime, timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .waqi import fetch_live_aqi
from .advice import get_personalized_advice
from .mongo import (
    save_advice_entry,
    get_advice_history,
    save_profile_data,
    get_profile_data,
    is_using_memory_store
)
from .rate_limit import advice_limiter
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from llm import check_llm_connection

logger = logging.getLogger(__name__)

VALID_PERSONAS = [
    "daily_commuter",
    "family_with_toddlers",
    "elderly_at_home",
    "student",
    "outdoor_worker"
]

def get_client_ip(request):
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0].strip()
    else:
        ip = request.META.get('REMOTE_ADDR', '127.0.0.1')
    return ip

class HealthCheckView(APIView):
    """
    GET /api/health
    Returns system health and active configuration.
    """
    def get(self, request):
        db_mode = "in-memory-fallback" if is_using_memory_store() else "mongodb"
        provider = os.getenv("LLM_PROVIDER", "gemini")
        model = os.getenv("LLM_MODEL", "gemini-2.5-flash")
        has_llm_key = bool(os.getenv("LLM_API_KEY", "").strip())
        has_waqi_token = bool(os.getenv("WAQI_TOKEN", "").strip())

        return Response({
            "status": "healthy",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "database": {
                "type": db_mode,
                "connected": True
            },
            "llm": {
                "provider": provider,
                "model": model,
                "api_key_configured": has_llm_key
            },
            "waqi": {
                "token_configured": has_waqi_token
            }
        }, status=status.HTTP_200_OK)


class LLMCheckView(APIView):
    """
    GET /api/llm-check
    Makes one tiny LLM call (ask for {"ok": true} in JSON) and returns {provider, model, ok, error}.
    """
    def get(self, request):
        result = check_llm_connection()
        status_code = status.HTTP_200_OK if result.get("ok") else status.HTTP_503_SERVICE_UNAVAILABLE
        return Response(result, status=status_code)


class AQIView(APIView):
    """
    GET /api/aqi?lat=&lng=  OR  ?city=
    Fetches real-time AQI and pollutant data from WAQI (with MongoDB 10-min cache).
    """
    def get(self, request):
        lat_param = request.query_params.get('lat')
        lng_param = request.query_params.get('lng')
        city_param = request.query_params.get('city')

        lat: float = None
        lng: float = None

        if lat_param and lng_param:
            try:
                lat = float(lat_param)
                lng = float(lng_param)
            except ValueError:
                return Response(
                    {"error": "Invalid coordinates. 'lat' and 'lng' must be numeric floats."},
                    status=status.HTTP_400_BAD_REQUEST
                )

        if not lat and not lng and not city_param:
            return Response(
                {"error": "Please provide either coordinates (?lat=&lng=) or a city (?city=)."},
                status=status.HTTP_400_BAD_REQUEST
            )

        data, err, err_status = fetch_live_aqi(lat=lat, lng=lng, city=city_param)
        if err:
            return Response({"error": err}, status=err_status)

        return Response(data, status=status.HTTP_200_OK)


class AdviceView(APIView):
    """
    POST /api/advice
    Body: { lat, lng | city, persona, language: "en"|"hi", device_id: ... }
    Always fetches live AQI itself, prompts LLM (or fallback), and saves to history.
    """
    def post(self, request):
        ip = get_client_ip(request)
        device_id = request.data.get('device_id') or ip
        rate_key = f"{ip}_{device_id}"

        # Rate limiting check
        if not advice_limiter.is_allowed(rate_key):
            return Response(
                {"error": "Too many requests. Please wait a minute before requesting fresh recommendations."},
                status=status.HTTP_429_TOO_MANY_REQUESTS
            )

        persona = request.data.get('persona', 'daily_commuter')
        if persona not in VALID_PERSONAS:
            return Response(
                {"error": f"Invalid persona '{persona}'. Must be one of: {', '.join(VALID_PERSONAS)}"},
                status=status.HTTP_400_BAD_REQUEST
            )

        language = request.data.get('language', 'en').lower()
        if language not in ['en', 'hi']:
            language = 'en'

        lat_param = request.data.get('lat')
        lng_param = request.data.get('lng')
        city_param = request.data.get('city')

        lat = None
        lng = None
        if lat_param is not None and lng_param is not None:
            try:
                lat = float(lat_param)
                lng = float(lng_param)
            except (ValueError, TypeError):
                pass

        if lat is None and lng is None and not city_param:
            return Response(
                {"error": "Location required: please provide either (lat, lng) or city."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # 1. Fetch real AQI data directly on the backend
        aqi_data, err, err_status = fetch_live_aqi(lat=lat, lng=lng, city=city_param)
        if err:
            return Response({"error": f"Could not obtain live AQI for advice: {err}"}, status=err_status)

        # 2. Generate personalized advice
        advice_result = get_personalized_advice(aqi_data, persona, language)

        # 3. Save entry to advice_history
        history_entry = {
            "device_id": device_id,
            "persona": persona,
            "language": language,
            "station": aqi_data.get("station_name"),
            "aqi": aqi_data.get("aqi"),
            "pm25": aqi_data.get("pm25"),
            "timestamp": datetime.now(timezone.utc),
            "advice": advice_result
        }
        save_advice_entry(history_entry)

        # Return full payload including verified AQI reading and generated plan
        return Response({
            "aqi_data": aqi_data,
            "advice": advice_result
        }, status=status.HTTP_200_OK)


class ProfileView(APIView):
    """
    POST /api/profile
    Body: { device_id, persona, city, language }
    """
    def post(self, request):
        device_id = request.data.get('device_id')
        if not device_id:
            return Response({"error": "device_id is required"}, status=status.HTTP_400_BAD_REQUEST)

        persona = request.data.get('persona', 'daily_commuter')
        city = request.data.get('city', '')
        language = request.data.get('language', 'en')

        save_profile_data(device_id, {
            "persona": persona,
            "city": city,
            "language": language
        })
        return Response({"status": "saved", "device_id": device_id}, status=status.HTTP_200_OK)


class ProfileDetailView(APIView):
    """
    GET /api/profile/<device_id>
    """
    def get(self, request, device_id):
        profile = get_profile_data(device_id)
        if not profile:
            return Response({"error": "Profile not found"}, status=status.HTTP_404_NOT_FOUND)
        return Response(profile, status=status.HTTP_200_OK)


class HistoryView(APIView):
    """
    GET /api/history?device_id=
    Returns the last 10 advice entries for this device.
    """
    def get(self, request):
        device_id = request.query_params.get('device_id')
        if not device_id:
            return Response({"error": "device_id query parameter is required"}, status=status.HTTP_400_BAD_REQUEST)

        entries = get_advice_history(device_id, limit=10)
        return Response(entries, status=status.HTTP_200_OK)
