import pytest
from api.waqi import normalize_waqi_data, get_cache_key

def test_normalize_waqi_data_complete():
    raw_waqi_response = {
        "aqi": 312,
        "idx": 7024,
        "attributions": [
            {
                "url": "http://www.cpcb.nic.in/",
                "name": "CPCB - Central Pollution Control Board India"
            }
        ],
        "city": {
            "geo": [28.63576, 77.22445],
            "name": "Connaught Place, Delhi, India",
            "url": "https://aqicn.org/city/delhi/connaught-place"
        },
        "dominentpol": "pm25",
        "iaqi": {
            "co": {"v": 12.3},
            "h": {"v": 62.0},
            "no2": {"v": 45.2},
            "o3": {"v": 21.0},
            "pm10": {"v": 180.0},
            "pm25": {"v": 312.0},
            "so2": {"v": 15.6},
            "t": {"v": 18.5},
            "w": {"v": 2.1}
        },
        "time": {
            "s": "2026-11-28 13:00:00",
            "tz": "+05:30",
            "iso": "2026-11-28T13:00:00+05:30"
        }
    }

    normalized = normalize_waqi_data(raw_waqi_response)

    assert normalized["station_name"] == "Connaught Place, Delhi, India"
    assert normalized["aqi"] == 312
    assert normalized["dominant_pollutant"] == "pm25"
    assert normalized["pm25"] == 312.0
    assert normalized["pm10"] == 180.0
    assert normalized["no2"] == 45.2
    assert normalized["o3"] == 21.0
    assert normalized["so2"] == 15.6
    assert normalized["co"] == 12.3
    assert normalized["temperature"] == 18.5
    assert normalized["humidity"] == 62.0
    assert normalized["wind"] == 2.1
    assert normalized["source_name"] == "CPCB - Central Pollution Control Board India"
    assert normalized["source_url"] == "http://www.cpcb.nic.in/"
    assert "2026-11-28" in normalized["updated_at"]

def test_normalize_waqi_data_missing_pollutants_are_null():
    """
    CRITICAL REQUIREMENT:
    Missing pollutants must be null (None in Python), NEVER invented or guessed.
    """
    sparse_raw = {
        "aqi": 85,
        "city": {"name": "Test Station"},
        "iaqi": {
            "pm25": {"v": 28.4}
            # pm10, no2, o3, so2, co, weather are omitted
        }
    }

    normalized = normalize_waqi_data(sparse_raw)

    assert normalized["aqi"] == 85
    assert normalized["pm25"] == 28.4
    assert normalized["pm10"] is None
    assert normalized["no2"] is None
    assert normalized["o3"] is None
    assert normalized["so2"] is None
    assert normalized["co"] is None
    assert normalized["temperature"] is None
    assert normalized["humidity"] is None
    assert normalized["wind"] is None

def test_get_cache_key():
    key_coords = get_cache_key(lat=28.613912, lng=77.209021)
    assert key_coords == "geo:28.614;77.209"

    key_city = get_cache_key(city="  Delhi NCR  ")
    assert key_city == "city:delhi ncr"
