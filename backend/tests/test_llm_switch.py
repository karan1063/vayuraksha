import os
import pytest
from unittest.mock import patch, MagicMock
from llm import generate_json

def test_missing_api_key_raises_value_error(monkeypatch):
    monkeypatch.setenv("LLM_API_KEY", "")
    with pytest.raises(ValueError, match="LLM_API_KEY is not configured"):
        generate_json("system prompt", "user prompt")

def test_gemini_provider_call(monkeypatch):
    monkeypatch.setenv("LLM_PROVIDER", "gemini")
    monkeypatch.setenv("LLM_API_KEY", "fake-gemini-key")
    monkeypatch.setenv("LLM_MODEL", "gemini-2.5-flash")

    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = {
        "candidates": [
            {
                "content": {
                    "parts": [{"text": '{"risk_summary": "gemini advice", "risk_level": "moderate"}'}]
                }
            }
        ]
    }

    with patch("httpx.Client.post", return_value=mock_response) as mock_post:
        res = generate_json("system", "user")
        assert res["risk_summary"] == "gemini advice"
        assert res["risk_level"] == "moderate"
        assert mock_post.called
        call_url = mock_post.call_args[0][0]
        assert "generativelanguage.googleapis.com" in call_url
        assert "gemini-2.5-flash" in call_url

def test_groq_provider_call(monkeypatch):
    monkeypatch.setenv("LLM_PROVIDER", "groq")
    monkeypatch.setenv("LLM_API_KEY", "fake-groq-key")
    monkeypatch.setenv("LLM_MODEL", "llama-3.3-70b-versatile")

    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = {
        "choices": [
            {
                "message": {"content": '{"risk_summary": "groq advice", "risk_level": "unhealthy"}'}
            }
        ]
    }

    with patch("httpx.Client.post", return_value=mock_response) as mock_post:
        res = generate_json("system", "user")
        assert res["risk_summary"] == "groq advice"
        assert res["risk_level"] == "unhealthy"
        assert mock_post.called
        call_url = mock_post.call_args[0][0]
        assert "api.groq.com" in call_url

def test_openrouter_provider_call(monkeypatch):
    monkeypatch.setenv("LLM_PROVIDER", "openrouter")
    monkeypatch.setenv("LLM_API_KEY", "fake-openrouter-key")
    monkeypatch.setenv("LLM_MODEL", "google/gemini-2.5-flash")

    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = {
        "choices": [
            {
                "message": {"content": '{"risk_summary": "openrouter advice", "risk_level": "hazardous"}'}
            }
        ]
    }

    with patch("httpx.Client.post", return_value=mock_response) as mock_post:
        res = generate_json("system", "user")
        assert res["risk_summary"] == "openrouter advice"
        assert res["risk_level"] == "hazardous"
        assert mock_post.called
        call_url = mock_post.call_args[0][0]
        assert "openrouter.ai" in call_url
