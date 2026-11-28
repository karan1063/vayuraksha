import os
import json
import re
import time
import logging
from pathlib import Path
from typing import Dict, Any, List, Optional
import dotenv
import httpx

# Ensure .env is explicitly loaded from backend directory
env_path = Path(__file__).resolve().parent / ".env"
if env_path.exists():
    dotenv.load_dotenv(dotenv_path=env_path)
else:
    dotenv.load_dotenv()

logger = logging.getLogger(__name__)

def _clean_json_text(text: str) -> str:
    """Strip markdown code blocks if the LLM returned ```json ... ```"""
    text = text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text, flags=re.IGNORECASE)
        text = re.sub(r"\s*```$", "", text)
    return text.strip()

def _call_gemini_candidate(api_key: str, model_name: str, system_prompt: str, user_prompt: str) -> str:
    """Calls Gemini REST endpoint with 30s timeout and 2s retry on 429/5xx."""
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={api_key}"
    payload = {
        "contents": [
            {
                "role": "user",
                "parts": [{"text": user_prompt}]
            }
        ],
        "system_instruction": {
            "parts": [{"text": system_prompt}]
        },
        "generationConfig": {
            "response_mime_type": "application/json",
            "temperature": 0.2
        }
    }
    headers = {"Content-Type": "application/json"}

    for attempt in range(2):
        try:
            with httpx.Client(timeout=30.0) as client:
                resp = client.post(url, headers=headers, json=payload)
                if resp.status_code == 200:
                    data = resp.json()
                    return data["candidates"][0]["content"]["parts"][0]["text"]

                err_text = resp.text
                if attempt == 0 and resp.status_code in [429, 500, 502, 503, 504]:
                    logger.warning(f"Gemini API transient HTTP {resp.status_code}. Retrying in 2s...")
                    time.sleep(2)
                    continue
                raise ValueError(f"Gemini API HTTP {resp.status_code}: {err_text[:160]}")
        except Exception as e:
            if attempt == 0 and any(k in str(e).lower() for k in ["429", "503", "timeout", "rate", "spike"]):
                logger.warning(f"Gemini API error ({type(e).__name__}: {e}). Retrying in 2s...")
                time.sleep(2)
                continue
            raise e

def _call_gemini_with_fallback(api_key: str, initial_model: str, system_prompt: str, user_prompt: str) -> tuple[Dict[str, Any], str]:
    """Tries initial model first, then fallbacks. Logs which model succeeded."""
    candidate_models: List[str] = []
    if initial_model:
        candidate_models.append(initial_model)

    # Model fallback list requested: try configured LLM_MODEL first, then fallbacks
    for fallback in ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-flash-latest", "gemini-3.1-flash-lite", "gemini-3.5-flash", "gemini-3.8-flash"]:
        if fallback not in candidate_models:
            candidate_models.append(fallback)

    last_exc = None
    for m in candidate_models:
        try:
            logger.info(f"Attempting Gemini generation with model '{m}'...")
            raw_text = _call_gemini_candidate(api_key, m, system_prompt, user_prompt)
            cleaned = _clean_json_text(raw_text)
            parsed = json.loads(cleaned)
            logger.info(f"Gemini call SUCCESSFUL using model: '{m}'")
            return parsed, m
        except Exception as exc:
            last_exc = exc
            logger.error(f"Gemini model '{m}' failed with {type(exc).__name__}: {exc}")
            continue

    raise ValueError(f"All Gemini model candidates failed. Last error: {type(last_exc).__name__}: {last_exc}")

def generate_json(system_prompt: str, user_prompt: str) -> Dict[str, Any]:
    """
    Unified LLM interface supporting 'gemini', 'groq', and 'openrouter'.
    Reads configuration solely from environment variables.
    Logs real error type and message without ever exposing the API key.
    """
    provider = (os.getenv("LLM_PROVIDER") or "gemini").lower().strip()
    api_key = (os.getenv("LLM_API_KEY") or "").strip()
    model = (os.getenv("LLM_MODEL") or "").strip()

    if not api_key:
        err = "LLM_API_KEY is not configured or empty in backend/.env"
        logger.error(f"LLM Configuration Error: {err}")
        raise ValueError(err)

    logger.info(f"Invoking LLM provider='{provider}', requested_model='{model or 'default'}'")

    try:
        if provider == "gemini":
            parsed, used_model = _call_gemini_with_fallback(api_key, model, system_prompt, user_prompt)
            return parsed

        elif provider == "groq":
            model_name = model or "llama-3.3-70b-versatile"
            url = "https://api.groq.com/openai/v1/chat/completions"
            payload = {
                "model": model_name,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                "response_format": {"type": "json_object"},
                "temperature": 0.2
            }
            headers = {
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json"
            }

            with httpx.Client(timeout=30.0) as client:
                resp = client.post(url, headers=headers, json=payload)
                if resp.status_code != 200:
                    raise ValueError(f"Groq API returned HTTP {resp.status_code}: {resp.text[:200]}")
                data = resp.json()
                raw_text = data["choices"][0]["message"]["content"]
                return json.loads(_clean_json_text(raw_text))

        elif provider == "openrouter":
            model_name = model or "google/gemini-2.5-flash"
            url = "https://openrouter.ai/api/v1/chat/completions"
            payload = {
                "model": model_name,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                "response_format": {"type": "json_object"},
                "temperature": 0.2
            }
            headers = {
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json"
            }

            with httpx.Client(timeout=30.0) as client:
                resp = client.post(url, headers=headers, json=payload)
                if resp.status_code != 200:
                    raise ValueError(f"OpenRouter API returned HTTP {resp.status_code}: {resp.text[:200]}")
                data = resp.json()
                raw_text = data["choices"][0]["message"]["content"]
                return json.loads(_clean_json_text(raw_text))

        else:
            raise ValueError(f"Unsupported LLM provider '{provider}'. Must be 'gemini', 'groq', or 'openrouter'.")

    except Exception as exc:
        logger.error(f"Primary LLM provider '{provider}' failed with error {type(exc).__name__}: {exc}")

        # Check if fallback provider is configured
        fallback_provider = (os.getenv("LLM_FALLBACK_PROVIDER") or "").lower().strip()
        fallback_key = (os.getenv("LLM_FALLBACK_API_KEY") or "").strip()
        fallback_model = (os.getenv("LLM_FALLBACK_MODEL") or "").strip()

        if fallback_provider and fallback_key:
            logger.info(f"Switching to fallback provider '{fallback_provider}'...")
            os.environ["LLM_PROVIDER"] = fallback_provider
            os.environ["LLM_API_KEY"] = fallback_key
            if fallback_model:
                os.environ["LLM_MODEL"] = fallback_model
            try:
                return generate_json(system_prompt, user_prompt)
            finally:
                os.environ["LLM_PROVIDER"] = provider
                os.environ["LLM_API_KEY"] = api_key
                if model:
                    os.environ["LLM_MODEL"] = model
        raise exc

def check_llm_connection() -> Dict[str, Any]:
    """
    Makes a tiny test call asking for {"ok": true} in JSON.
    Returns {provider, model, ok, error}.
    """
    provider = (os.getenv("LLM_PROVIDER") or "gemini").lower().strip()
    model = (os.getenv("LLM_MODEL") or "").strip()
    api_key = (os.getenv("LLM_API_KEY") or "").strip()

    if not api_key:
        return {
            "provider": provider,
            "model": model or "none",
            "ok": False,
            "error": "LLM_API_KEY is not set or empty in backend/.env"
        }

    try:
        system_prompt = "You are a health API health-checker. Respond with strict JSON only."
        user_prompt = "Return exactly JSON: {\"ok\": true}"

        if provider == "gemini":
            parsed, used_model = _call_gemini_with_fallback(api_key, model, system_prompt, user_prompt)
            return {
                "provider": provider,
                "model": used_model,
                "ok": True,
                "error": None
            }
        else:
            res = generate_json(system_prompt, user_prompt)
            return {
                "provider": provider,
                "model": model or "default",
                "ok": bool(res.get("ok")),
                "error": None
            }
    except Exception as e:
        logger.error(f"LLM check failed with {type(e).__name__}: {e}")
        return {
            "provider": provider,
            "model": model or "default",
            "ok": False,
            "error": f"{type(e).__name__}: {str(e)[:160]}"
        }
