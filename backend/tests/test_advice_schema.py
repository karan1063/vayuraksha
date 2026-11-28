import pytest
from pydantic import ValidationError
from api.advice import AdviceResponse, RoutineItem, MaskGuide, generate_fallback_advice, get_aqi_band, validate_advice_quality

def test_advice_schema_valid():
    valid_data = {
        "risk_summary": "High risk of airway irritation during morning commute.",
        "risk_level": "very_unhealthy",
        "daily_routine": [
            {
                "title": "Shift Peak Commute",
                "action": "Travel between 12 PM - 3 PM instead of 8 AM.",
                "why": "Live PM2.5 is 245 µg/m³ (16x WHO guide). Thermal inversion traps morning smog.",
                "impact": "Reduces respiratory exposure by 45%."
            },
            {
                "title": "Cabin Air Recirculation",
                "action": "Set vehicle AC to internal recirculation.",
                "why": "Roadside NO2 and PM2.5 are dangerously elevated at AQI 280.",
                "impact": "Cuts cabin toxic particulate entry by 60%."
            },
            {
                "title": "Trip Chaining",
                "action": "Combine errands into one trip.",
                "why": "Prolonged cumulative exposure causes mucosal distress.",
                "impact": "Saves 35% time spent in smog."
            }
        ],
        "indoor_air": [
            {
                "title": "Timed Purifier Cycle",
                "action": "Run HEPA on high in living room.",
                "why": "Outdoor PM2.5 infiltrates poorly sealed doors.",
                "impact": "Keeps indoor PM2.5 below 25 µg/m³."
            },
            {
                "title": "Zero Incense Sticks",
                "action": "Do not burn dhoop or agarbatti.",
                "why": "Incense adds 150+ µg/m³ indoor particulate load.",
                "impact": "Eliminates secondary indoor toxic hydrocarbons."
            },
            {
                "title": "Afternoon Cross-Ventilation",
                "action": "Briefly open windows at 2 PM for 15 mins.",
                "why": "Midday solar heat lifts the smog boundary layer.",
                "impact": "Refreshes oxygen without heavy particle influx."
            }
        ],
        "sustainable_alternatives": [
            {
                "title": "Metro Transition",
                "action": "Choose underground Delhi metro.",
                "why": "Direct vehicular exhaust accounts for 30% of winter smog.",
                "impact": "Reduces individual daily travel footprint by 2 kg CO2."
            },
            {
                "title": "Cut Idling at Red Lights",
                "action": "Switch off ignition at signals > 15s.",
                "why": "Idling engines emit disproportionate CO and NO2.",
                "impact": "Saves fuel and lowers neighborhood junction toxins."
            },
            {
                "title": "Report Biomass Burning",
                "action": "Use municipal 311 app to report burning.",
                "why": "Waste burning causes extreme localized PM2.5 spikes.",
                "impact": "Prevents neighborhood micro-spikes."
            }
        ],
        "mask_guide": {
            "recommended": "N95 Respirator",
            "why": "Live PM2.5 is 245 µg/m³, exceeding WHO limit by 16 times."
        }
    }

    validated = AdviceResponse.model_validate(valid_data)
    assert validated.risk_level == "very_unhealthy"
    assert len(validated.daily_routine) == 3
    assert len(validated.indoor_air) == 3
    assert len(validated.sustainable_alternatives) == 3
    assert validated.mask_guide.recommended == "N95 Respirator"

def test_advice_schema_rejects_under_3_items():
    invalid_data = {
        "risk_summary": "Summary",
        "risk_level": "moderate",
        "daily_routine": [
            {"title": "1", "action": "A", "why": "W", "impact": "I"} # Only 1 item, requires 3-5
        ],
        "indoor_air": [
            {"title": "1", "action": "A", "why": "W", "impact": "I"},
            {"title": "2", "action": "A", "why": "W", "impact": "I"},
            {"title": "3", "action": "A", "why": "W", "impact": "I"}
        ],
        "sustainable_alternatives": [
            {"title": "1", "action": "A", "why": "W", "impact": "I"},
            {"title": "2", "action": "A", "why": "W", "impact": "I"},
            {"title": "3", "action": "A", "why": "W", "impact": "I"}
        ],
        "mask_guide": {"recommended": "N95", "why": "High PM"}
    }

    with pytest.raises(ValidationError):
        AdviceResponse.model_validate(invalid_data)

def test_fallback_advice_generator():
    mock_aqi = {
        "station_name": "Anand Vihar, Delhi",
        "aqi": 342,
        "pm25": 284.5,
        "pm10": 395.0
    }

    fallback = generate_fallback_advice(mock_aqi, persona="daily_commuter", language="en")

    assert fallback["is_fallback"] is True
    assert fallback["fallback_notice"] == "Basic advice (AI unavailable)"
    assert fallback["risk_level"] == "hazardous"
    assert len(fallback["daily_routine"]) >= 3
    assert len(fallback["indoor_air"]) >= 3
    assert len(fallback["sustainable_alternatives"]) >= 3
    assert "284.5" in fallback["mask_guide"]["why"] or "15" in fallback["mask_guide"]["why"]

def test_aqi_bands():
    assert get_aqi_band(35) == "good"
    assert get_aqi_band(75) == "moderate"
    assert get_aqi_band(130) == "unhealthy_sensitive"
    assert get_aqi_band(180) == "unhealthy"
    assert get_aqi_band(250) == "very_unhealthy"
    assert get_aqi_band(350) == "hazardous"

def test_validate_advice_quality_checks_digits_and_safety():
    mock_aqi = {"aqi": 210, "pm25": 160.0, "pm10": 240.0}

    # Advice where a why has no digit
    bad_advice = {
        "daily_routine": [
            {"title": "Rest", "action": "Stay inside", "why": "Pollution is very high outside.", "impact": "Protects health"},
            {"title": "Mask", "action": "Wear mask", "why": "AQI is 210.", "impact": "Helps"},
            {"title": "Transit", "action": "Metro", "why": "PM2.5 is 160.", "impact": "Saves emissions"}
        ],
        "indoor_air": [
            {"title": "Purifier", "action": "Run HEPA", "why": "PM2.5 is 160.", "impact": "Cleans air"},
            {"title": "Doors", "action": "Shut doors", "why": "AQI is 210.", "impact": "Stops dust"},
            {"title": "No smoke", "action": "No incense", "why": "PM10 is 240.", "impact": "Prevents soot"}
        ],
        "sustainable_alternatives": [
            {"title": "Metro", "action": "Train", "why": "AQI 210.", "impact": "Less CO2"},
            {"title": "Signals", "action": "Engine off", "why": "AQI 210.", "impact": "Less CO"},
            {"title": "Reporting", "action": "App", "why": "PM2.5 160.", "impact": "Prevents fires"}
        ],
        "mask_guide": {"recommended": "N95", "why": "PM2.5 is 160 µg/m³."}
    }
    is_valid, reason = validate_advice_quality(bad_advice, mock_aqi)
    assert not is_valid
    assert "contains no digits" in reason

    # Advice recommending opening windows when AQI is 210 (>= 151)
    unsafe_advice = {
        "daily_routine": [
            {"title": "Jog", "action": "Outdoor exercise at noon", "why": "AQI is 210.", "impact": "Health"},
            {"title": "Mask", "action": "Wear mask", "why": "AQI is 210.", "impact": "Helps"},
            {"title": "Transit", "action": "Metro", "why": "PM2.5 is 160.", "impact": "Saves emissions"}
        ],
        "indoor_air": [
            {"title": "Purifier", "action": "Run HEPA", "why": "PM2.5 is 160.", "impact": "Cleans air"},
            {"title": "Ventilate", "action": "Open windows at midday", "why": "AQI is 210.", "impact": "Fresh air"},
            {"title": "No smoke", "action": "No incense", "why": "PM10 is 240.", "impact": "Prevents soot"}
        ],
        "sustainable_alternatives": [
            {"title": "Metro", "action": "Train", "why": "AQI 210.", "impact": "Less CO2"},
            {"title": "Signals", "action": "Engine off", "why": "AQI 210.", "impact": "Less CO"},
            {"title": "Reporting", "action": "App", "why": "PM2.5 160.", "impact": "Prevents fires"}
        ],
        "mask_guide": {"recommended": "N95", "why": "PM2.5 is 160 µg/m³."}
    }
    is_valid_unsafe, reason_unsafe = validate_advice_quality(unsafe_advice, mock_aqi)
    assert not is_valid_unsafe
    assert "Safety violation" in reason_unsafe

def test_fallback_advice_satisfies_all_safety_rules_for_high_aqi():
    mock_high_aqi = {"aqi": 280, "pm25": 190.0, "pm10": 260.0}
    fallback = generate_fallback_advice(mock_high_aqi, persona="daily_commuter", language="en")
    
    # Check that safety rules are satisfied (recommends staying indoors, avoids outdoor workouts and opening windows)
    all_actions = [it["action"] for it in fallback["daily_routine"] + fallback["indoor_air"]]
    all_text = " ".join(all_actions).lower()
    assert "remain indoors" in all_text
    assert "avoid all outdoor workouts" in all_text
    assert "keep all windows" in all_text
    assert "do not open windows" in all_text

    # Check that every why quotes real numbers
    is_valid, reason = validate_advice_quality(fallback, mock_high_aqi)
    assert is_valid is True, f"Fallback validation failed: {reason}"


def test_routine_item_optional_fields_when_impact_level_icon():
    # Item without optional fields defaults cleanly
    item_minimal = RoutineItem(
        title="Quick Errand",
        action="Complete tasks efficiently",
        why="AQI is 95",
        impact="May reduce exposure"
    )
    assert item_minimal.when is None
    assert item_minimal.impact_level == "medium"
    assert item_minimal.icon is None

    # Item with optional fields populated
    item_full = RoutineItem(
        title="Midday commute",
        action="Travel in closed transport",
        why="PM2.5 is 42",
        impact="Lowers particulate intake",
        when="11:30 AM - 4 PM",
        impact_level="high",
        icon="bus"
    )
    assert item_full.when == "11:30 AM - 4 PM"
    assert item_full.impact_level == "high"
    assert item_full.icon == "bus"


def test_timeline_comparison_returns_nothing_when_data_missing():
    # Logic mirrors getTimelineComparison: returns None if when or timeline data missing
    from api.timeline import compute_windows_and_peaks
    # Empty hourly or missing when returns None
    assert compute_windows_and_peaks([]) == (None, None, None, None)


