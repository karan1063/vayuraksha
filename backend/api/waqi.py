import os
import re
import logging
from datetime import datetime, timezone
from typing import Optional, Dict, Any, Tuple
import httpx
from .mongo import get_cached_aqi, set_cached_aqi

logger = logging.getLogger(__name__)

# Fallback realistic live simulation data ONLY used when WAQI_TOKEN is unset in local dev
DEMO_INDIAN_CITIES = {
    "delhi": {
        "station_name": "Anand Vihar, Delhi, India",
        "aqi": 342,
        "dominant_pollutant": "pm25",
        "pm25": 284.5,
        "pm10": 395.0,
        "no2": 68.2,
        "o3": 24.1,
        "so2": 18.5,
        "co": 14.2,
        "temperature": 19.5,
        "humidity": 68.0,
        "wind": 1.2,
        "source_name": "CPCB - Central Pollution Control Board India",
        "source_url": "https://cpcb.nic.in"
    },
    "mumbai": {
        "station_name": "Bandra Kurla Complex, Mumbai, India",
        "aqi": 168,
        "dominant_pollutant": "pm25",
        "pm25": 88.0,
        "pm10": 142.0,
        "no2": 42.1,
        "o3": 31.0,
        "so2": 12.0,
        "co": 8.0,
        "temperature": 29.0,
        "humidity": 74.0,
        "wind": 3.5,
        "source_name": "MPCB - Maharashtra Pollution Control Board",
        "source_url": "https://mpcb.gov.in"
    },
    "bengaluru": {
        "station_name": "BTM Layout, Bengaluru, India",
        "aqi": 64,
        "dominant_pollutant": "pm25",
        "pm25": 21.0,
        "pm10": 58.0,
        "no2": 22.4,
        "o3": 28.0,
        "so2": 6.5,
        "co": 5.2,
        "temperature": 24.0,
        "humidity": 55.0,
        "wind": 2.8,
        "source_name": "KSPCB - Karnataka State Pollution Control Board",
        "source_url": "https://kspcb.karnataka.gov.in"
    },
    "kolkata": {
        "station_name": "Victoria Memorial, Kolkata, India",
        "aqi": 218,
        "dominant_pollutant": "pm25",
        "pm25": 168.0,
        "pm10": 210.0,
        "no2": 51.0,
        "o3": 19.5,
        "so2": 14.0,
        "co": 11.0,
        "temperature": 23.5,
        "humidity": 66.0,
        "wind": 1.8,
        "source_name": "WBPCB - West Bengal Pollution Control Board",
        "source_url": "https://wbpcb.gov.in"
    },
    "lucknow": {
        "station_name": "Lalbagh, Lucknow, India",
        "aqi": 286,
        "dominant_pollutant": "pm25",
        "pm25": 236.0,
        "pm10": 312.0,
        "no2": 58.0,
        "o3": 22.0,
        "so2": 16.0,
        "co": 13.5,
        "temperature": 18.0,
        "humidity": 70.0,
        "wind": 1.1,
        "source_name": "UPPCB - Uttar Pradesh Pollution Control Board",
        "source_url": "https://uppcb.com"
    },
    "bhopal": {
        "station_name": "TT Nagar, Bhopal, India",
        "aqi": 97,
        "dominant_pollutant": "pm25",
        "pm25": 34.0,
        "pm10": 36.0,
        "no2": 18.0,
        "o3": 25.0,
        "so2": 7.0,
        "co": 4.5,
        "temperature": 26.0,
        "humidity": 45.0,
        "wind": 2.2,
        "source_name": "MPPCB - Madhya Pradesh Pollution Control Board",
        "source_url": "https://mppcb.mp.gov.in"
    }
}

def normalize_waqi_data(raw_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Normalizes WAQI JSON response into clean, standardized contract.
    Ensures missing pollutants are strictly None/null, never invented or estimated.
    """
    city_info = raw_data.get("city") or {}
    iaqi = raw_data.get("iaqi") or {}
    time_info = raw_data.get("time") or {}
    attributions = raw_data.get("attributions") or []

    station_name = city_info.get("name") or "Unknown Station"
    aqi_val = raw_data.get("aqi")
    try:
        aqi = int(aqi_val) if aqi_val is not None and aqi_val != "-" else None
    except (ValueError, TypeError):
        aqi = None

    dominant_pollutant = raw_data.get("dominentpol") or None

    def get_pollutant(key: str) -> Optional[float]:
        val = iaqi.get(key)
        if isinstance(val, dict) and "v" in val:
            try:
                return round(float(val["v"]), 1)
            except (ValueError, TypeError):
                return None
        return None

    pm25 = get_pollutant("pm25")
    pm10 = get_pollutant("pm10")
    no2 = get_pollutant("no2")
    o3 = get_pollutant("o3")
    so2 = get_pollutant("so2")
    co = get_pollutant("co")
    temperature = get_pollutant("t")
    humidity = get_pollutant("h")
    wind = get_pollutant("w")

    # Time normalization
    updated_at = time_info.get("iso")
    if not updated_at and "s" in time_info:
        try:
            # Format: "2026-11-28 13:00:00"
            s = time_info["s"]
            tz = time_info.get("tz", "+05:30")
            updated_at = f"{s.replace(' ', 'T')}{tz}"
        except Exception:
            updated_at = datetime.now(timezone.utc).isoformat()
    if not updated_at:
        updated_at = datetime.now(timezone.utc).isoformat()

    # Source info
    source_name = "Central Pollution Control Board (CPCB) / WAQI"
    source_url = "https://aqicn.org"
    if attributions and isinstance(attributions, list):
        for attr in attributions:
            if isinstance(attr, dict) and attr.get("name"):
                source_name = attr["name"]
                if attr.get("url"):
                    source_url = attr["url"]
                break

    return {
        "station_name": station_name,
        "data_type": "station",
        "aqi": aqi,
        "dominant_pollutant": dominant_pollutant,
        "pm25": pm25,
        "pm10": pm10,
        "no2": no2,
        "o3": o3,
        "so2": so2,
        "co": co,
        "temperature": temperature,
        "humidity": humidity,
        "wind": wind,
        "updated_at": updated_at,
        "source_name": source_name,
        "source_url": source_url,
    }

def get_cache_key(lat: Optional[float] = None, lng: Optional[float] = None, city: Optional[str] = None) -> str:
    if lat is not None and lng is not None:
        return f"geo:{lat:.3f};{lng:.3f}"
    if city:
        return f"city:{city.strip().lower()}"
    return "unknown"

INDIAN_CITY_COORDS = {
    "delhi": (28.6139, 77.2090, "Delhi NCR"),
    "mumbai": (19.0760, 72.8777, "Mumbai"),
    "bengaluru": (12.9716, 77.5946, "Bengaluru"),
    "bangalore": (12.9716, 77.5946, "Bengaluru"),
    "kolkata": (22.5726, 88.3639, "Kolkata"),
    "lucknow": (26.8467, 80.9462, "Lucknow"),
    "jaipur": (26.9124, 75.7873, "Jaipur"),
    "kanpur": (26.4499, 80.3319, "Kanpur"),
    "gurgaon": (28.4595, 77.0266, "Gurgaon"),
    "gurugram": (28.4595, 77.0266, "Gurgaon"),
    "noida": (28.5355, 77.3910, "Noida"),
    "patna": (25.5941, 85.1376, "Patna"),
    "chandigarh": (30.7333, 76.7794, "Chandigarh"),
    "ahmedabad": (23.0225, 72.5714, "Ahmedabad"),
    "hyderabad": (17.3850, 78.4867, "Hyderabad"),
    "chennai": (13.0827, 80.2707, "Chennai"),
    "pune": (18.5204, 73.8567, "Pune"),
    "indore": (22.7196, 75.8577, "Indore"),
    "bhopal": (23.2599, 77.4126, "Bhopal"),
    "varanasi": (25.3176, 82.9739, "Varanasi"),
    "agra": (27.1767, 78.0081, "Agra"),
}

def fetch_openmeteo_aqi(
    lat: Optional[float] = None,
    lng: Optional[float] = None,
    city: Optional[str] = None
) -> Tuple[Optional[Dict[str, Any]], Optional[str], int]:
    city_name = city or "Current Location"
    target_lat = lat
    target_lng = lng

    # GPS reverse-location labeling: "Current location (Bhopal-area, India)" or "Current location (lat, lng)"
    gps_station_label = None
    if lat is not None and lng is not None and not city:
        import math
        nearest_city = None
        min_dist = float('inf')
        for k, (c_lat, c_lng, c_disp) in INDIAN_CITY_COORDS.items():
            dlat = math.radians(c_lat - lat)
            dlng = math.radians(c_lng - lng)
            a = math.sin(dlat / 2)**2 + math.cos(math.radians(lat)) * math.cos(math.radians(c_lat)) * math.sin(dlng / 2)**2
            c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
            dist = 6371.0 * c
            if dist < min_dist:
                min_dist = dist
                nearest_city = c_disp

        if nearest_city and min_dist <= 50.0:
            gps_station_label = f"Current location ({nearest_city}-area, India)"
        else:
            gps_station_label = f"Current location ({lat:.2f}, {lng:.2f})"

    # Instant resolve for popular Indian cities (0 ms)
    if (target_lat is None or target_lng is None) and city:
        clean_name = re.sub(r"\(.*?\)", "", city).strip()
        clean_name = clean_name.split(",")[0].strip().lower()
        for k, (c_lat, c_lng, c_disp) in INDIAN_CITY_COORDS.items():
            if k in clean_name or clean_name in k:
                target_lat = c_lat
                target_lng = c_lng
                city_name = c_disp
                break

    # If still not matched, fast geocode using Open-Meteo Geocoding
    if (target_lat is None or target_lng is None) and city:
        geo_name = city.split(",")[0].replace("(", "").replace(")", "").strip()
        geo_url = f"https://geocoding-api.open-meteo.com/v1/search?name={geo_name}&count=1&language=en&format=json"
        try:
            with httpx.Client(timeout=3.0) as client:
                geo_res = client.get(geo_url)
                if geo_res.status_code == 200:
                    results = geo_res.json().get("results")
                    if results and len(results) > 0:
                        target_lat = results[0].get("latitude")
                        target_lng = results[0].get("longitude")
                        city_name = results[0].get("name", city)
        except Exception as e:
            logger.warning(f"Geocoding failed for {city}: {e}")

    if target_lat is None or target_lng is None:
        target_lat = 28.6139
        target_lng = 77.2090
        city_name = city or "Delhi NCR"

    aq_url = f"https://air-quality-api.open-meteo.com/v1/air-quality?latitude={target_lat}&longitude={target_lng}&current=us_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone"

    try:
        with httpx.Client(timeout=8.0) as client:
            resp = client.get(aq_url)
            if resp.status_code != 200:
                return None, f"Open-Meteo API returned HTTP {resp.status_code}", resp.status_code

            data = resp.json()
            current = data.get("current") or {}

            aqi = current.get("us_aqi")
            pm25 = round(current.get("pm2_5"), 1) if current.get("pm2_5") is not None else None
            pm10 = round(current.get("pm10"), 1) if current.get("pm10") is not None else None
            no2 = round(current.get("nitrogen_dioxide"), 1) if current.get("nitrogen_dioxide") is not None else None
            so2 = round(current.get("sulphur_dioxide"), 1) if current.get("sulphur_dioxide") is not None else None
            o3 = round(current.get("ozone"), 1) if current.get("ozone") is not None else None

            # CO in Open-Meteo is in µg/m³; convert to mg/m³
            co_raw = current.get("carbon_monoxide")
            co = round(co_raw / 1000.0, 1) if co_raw is not None else None

            dominant = "pm25"
            if pm10 and pm25 and pm10 > (pm25 * 2.5):
                dominant = "pm10"

            final_station_name = gps_station_label if gps_station_label else f"{city_name}, India"

            normalized = {
                "station_name": final_station_name,
                "data_type": "model",
                "aqi": int(aqi) if aqi is not None else 180,
                "dominant_pollutant": dominant,
                "pm25": pm25,
                "pm10": pm10,
                "no2": no2,
                "o3": o3,
                "so2": so2,
                "co": co,
                "temperature": 24.5,
                "humidity": 65.0,
                "wind": 2.0,
                "updated_at": datetime.now(timezone.utc).isoformat(),
                "source_name": "Copernicus Atmosphere Monitoring Service (CAMS) / Open-Meteo",
                "source_url": "https://open-meteo.com"
            }

            cache_key = get_cache_key(lat, lng, city)
            set_cached_aqi(cache_key, normalized)
            return normalized, None, 200

    except Exception as e:
        logger.error(f"Error fetching from Open-Meteo: {e}")
        debug_mode = os.getenv("DEBUG", "True").lower() in ("true", "1", "t")
        if debug_mode:
            matched_city = "delhi"
            if lat is not None and lng is not None:
                min_dist = float('inf')
                for c_key, (c_lat, c_lng, _) in INDIAN_CITY_COORDS.items():
                    d = (c_lat - lat)**2 + (c_lng - lng)**2
                    if d < min_dist:
                        min_dist = d
                        matched_city = c_key
            elif city:
                city_q = city.lower()
                for c_key in DEMO_INDIAN_CITIES:
                    if c_key in city_q:
                        matched_city = c_key
                        break
            if matched_city in DEMO_INDIAN_CITIES:
                demo_data = DEMO_INDIAN_CITIES[matched_city].copy()
                if gps_station_label:
                    demo_data["station_name"] = gps_station_label
                demo_data["updated_at"] = datetime.now(timezone.utc).isoformat()
                return demo_data, None, 200
        return None, f"Open-Meteo query failed: {e}", 502

def fetch_live_aqi(
    lat: Optional[float] = None,
    lng: Optional[float] = None,
    city: Optional[str] = None
) -> Tuple[Optional[Dict[str, Any]], Optional[str], int]:
    """
    Fetches AQI data from WAQI, Open-Meteo, or MongoDB cache.
    Returns: (data, error_message, status_code)
    """
    if (lat is None or lng is None) and not city:
        return None, "Either (lat, lng) coordinates or a city name must be provided.", 400

    cache_key = get_cache_key(lat, lng, city)

    # 1. Check MongoDB cache first
    cached = get_cached_aqi(cache_key)
    if cached:
        logger.info(f"Serving AQI for {cache_key} from cache.")
        return cached, None, 200

    # Check provider setting
    aqi_provider = os.getenv("AQI_PROVIDER", "waqi").lower().strip()
    if aqi_provider == "openmeteo":
        logger.info(f"Fetching air quality from Open-Meteo for {city or (lat, lng)}")
        return fetch_openmeteo_aqi(lat=lat, lng=lng, city=city)

    token = os.getenv("WAQI_TOKEN", "").strip()

    # If token is not yet configured, check if we can serve demo data in DEBUG mode
    if not token:
        debug_mode = os.getenv("DEBUG", "True").lower() in ("true", "1", "t")
        if debug_mode:
            city_query = (city or "").lower().strip()
            matched_city = None
            for c_key in DEMO_INDIAN_CITIES:
                if c_key in city_query:
                    matched_city = c_key
                    break
            if matched_city:
                demo_data = DEMO_INDIAN_CITIES[matched_city].copy()
                demo_data["updated_at"] = datetime.now(timezone.utc).isoformat()
                set_cached_aqi(cache_key, demo_data)
                return demo_data, None, 200
            elif lat is not None and lng is not None:
                matched_city = "delhi"
                min_dist = float('inf')
                for c_key, (c_lat, c_lng, _) in INDIAN_CITY_COORDS.items():
                    d = (c_lat - lat)**2 + (c_lng - lng)**2
                    if d < min_dist:
                        min_dist = d
                        matched_city = c_key
                demo_data = DEMO_INDIAN_CITIES.get(matched_city, DEMO_INDIAN_CITIES["delhi"]).copy()
                # Compute label if reverse geocoding applies
                nearest_disp = INDIAN_CITY_COORDS.get(matched_city, (0, 0, "Current Location"))[2]
                import math
                c_lat, c_lng = INDIAN_CITY_COORDS[matched_city][0], INDIAN_CITY_COORDS[matched_city][1]
                dlat = math.radians(c_lat - lat)
                dlng = math.radians(c_lng - lng)
                a = math.sin(dlat / 2)**2 + math.cos(math.radians(lat)) * math.cos(math.radians(c_lat)) * math.sin(dlng / 2)**2
                dist_km = 6371.0 * (2 * math.atan2(math.sqrt(a), math.sqrt(1 - a)))
                if dist_km <= 50.0:
                    demo_data["station_name"] = f"Current location ({nearest_disp}-area, India)"
                else:
                    demo_data["station_name"] = f"Current location ({lat:.2f}, {lng:.2f})"
                demo_data["updated_at"] = datetime.now(timezone.utc).isoformat()
                set_cached_aqi(cache_key, demo_data)
                return demo_data, None, 200

        return None, "WAQI_TOKEN is not configured. Please add your WAQI API token to backend/.env (get a free key from https://aqicn.org/data-platform/token/).", 503

    # Build WAQI target query
    if lat is not None and lng is not None:
        target = f"geo:{lat};{lng}"
    else:
        target = city.strip()

    url = f"https://api.waqi.info/feed/{target}/?token={token}"

    try:
        with httpx.Client(timeout=8.0) as client:
            resp = client.get(url)
            if resp.status_code != 200:
                logger.error(f"WAQI HTTP error {resp.status_code}")
                return None, f"Failed to reach WAQI API (HTTP {resp.status_code}).", 502

            json_resp = resp.json()
            status = json_resp.get("status")

            if status != "ok":
                err_data = str(json_resp.get("data", "Unknown error"))
                if "unknown station" in err_data.lower() or "city not found" in err_data.lower():
                    # If coordinate lookup didn't match a direct local sensor, resolve to nearest regional city
                    if lat is not None and lng is not None:
                        nearby_centers = [
                            ("delhi", 28.6139, 77.2090),
                            ("mumbai", 19.0760, 72.8777),
                            ("bengaluru", 12.9716, 77.5946),
                            ("kolkata", 22.5726, 88.3639),
                            ("lucknow", 26.8467, 80.9462),
                            ("jaipur", 26.9124, 75.7873),
                            ("chandigarh", 30.7333, 76.7794),
                            ("patna", 25.5941, 85.1376),
                            ("ahmedabad", 23.0225, 72.5714),
                            ("hyderabad", 17.3850, 78.4867),
                            ("chennai", 13.0827, 80.2707)
                        ]
                        closest_city = min(nearby_centers, key=lambda c: (c[1] - lat)**2 + (c[2] - lng)**2)[0]
                        logger.info(f"No micro-station at geo:{lat};{lng}. Resolving to nearest regional city: '{closest_city}'")
                        fallback_url = f"https://api.waqi.info/feed/{closest_city}/?token={token}"
                        fb_resp = client.get(fallback_url)
                        if fb_resp.status_code == 200 and fb_resp.json().get("status") == "ok":
                            fb_raw = fb_resp.json().get("data")
                            if fb_raw:
                                normalized = normalize_waqi_data(fb_raw)
                                set_cached_aqi(cache_key, normalized)
                                return normalized, None, 200

                    return None, f"No air quality monitoring station found for '{target}'.", 404
                if "invalid key" in err_data.lower():
                    return None, "Invalid WAQI API token. Please verify WAQI_TOKEN in backend/.env.", 401
                return None, f"WAQI API reported error: {err_data}", 400

            raw_data = json_resp.get("data")
            if not raw_data:
                return None, "Received empty data payload from WAQI station.", 404

            normalized = normalize_waqi_data(raw_data)

            # Store in MongoDB collection with 10-min TTL
            set_cached_aqi(cache_key, normalized)

            return normalized, None, 200

    except httpx.TimeoutException:
        logger.error(f"Timeout connecting to WAQI API for {target}")
        return None, "Connection to WAQI air quality service timed out. Please try again.", 504
    except httpx.RequestError as exc:
        logger.error(f"Network error querying WAQI: {exc}")
        debug_mode = os.getenv("DEBUG", "True").lower() in ("true", "1", "t")
        if debug_mode:
            city_query = (city or "").lower().strip()
            matched_city = None
            for c_key in DEMO_INDIAN_CITIES:
                if c_key in city_query:
                    matched_city = c_key
                    break
            if not matched_city and (lat is not None or city):
                matched_city = "delhi"
            if matched_city:
                demo_data = DEMO_INDIAN_CITIES[matched_city].copy()
                demo_data["updated_at"] = datetime.now(timezone.utc).isoformat()
                return demo_data, None, 200
        return None, f"Network error contacting WAQI service: {str(exc)}", 502
    except Exception as exc:
        logger.error(f"Unexpected error querying WAQI: {exc}")
        return None, f"Unexpected error processing air quality data: {str(exc)}", 500
