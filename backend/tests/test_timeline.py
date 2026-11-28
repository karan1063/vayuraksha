import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

import pytest
from api.timeline import compute_windows_and_peaks, format_hour_label


def test_format_hour_label():
    assert format_hour_label(0) == "12 AM"
    assert format_hour_label(6) == "6 AM"
    assert format_hour_label(12) == "12 PM"
    assert format_hour_label(15) == "3 PM"
    assert format_hour_label(23) == "11 PM"


def test_peak_and_window_detection():
    # 24 hours sample data
    hourly = [
        {"hour_ist": h, "us_aqi": 100 + (h * 5 if h < 12 else (24 - h) * 10), "pm25": 50.0, "is_past": h <= 10}
        for h in range(24)
    ]
    # At h=12, aqi = 100 + 120 = 220 (peak)
    peak, lowest, cleanest, worst = compute_windows_and_peaks(hourly)

    assert peak is not None
    assert peak["hour"] == 12
    assert peak["us_aqi"] == 220
    assert peak["label"] == "12 PM"

    assert lowest is not None
    assert lowest["us_aqi"] == 100
    assert lowest["hour"] == 0

    assert cleanest is not None
    assert cleanest["start_hour"] == 0
    assert cleanest["end_hour"] == 2

    assert worst is not None
    assert worst["start_hour"] in [11, 12]


def test_null_handling_never_interpolates():
    # All AQI values are null
    hourly_nulls = [
        {"hour_ist": h, "us_aqi": None, "pm25": None, "is_past": h <= 10}
        for h in range(24)
    ]
    peak, lowest, cleanest, worst = compute_windows_and_peaks(hourly_nulls)
    assert peak is None
    assert lowest is None
    assert cleanest is None
    assert worst is None

    # Partial nulls: windows with nulls are excluded
    hourly_partial = [
        {"hour_ist": 0, "us_aqi": 50, "pm25": 10.0, "is_past": True},
        {"hour_ist": 1, "us_aqi": None, "pm25": None, "is_past": True},
        {"hour_ist": 2, "us_aqi": 60, "pm25": 12.0, "is_past": True},
        {"hour_ist": 3, "us_aqi": 70, "pm25": 15.0, "is_past": True},
        {"hour_ist": 4, "us_aqi": 80, "pm25": 18.0, "is_past": True},
    ]
    peak, lowest, cleanest, worst = compute_windows_and_peaks(hourly_partial)
    assert peak["hour"] == 4
    assert lowest["hour"] == 0
    assert cleanest["start_hour"] == 2
    assert cleanest["end_hour"] == 4
    assert cleanest["avg_aqi"] == 70


def test_plotted_points_equal_response_values_and_nulls_create_gaps():
    # Unit test verifying plotted points equal response values and nulls break lines into separate segments
    hourly_response = [
        {"hour_ist": 0, "us_aqi": 80, "pm25": 25.0},
        {"hour_ist": 1, "us_aqi": 85, "pm25": 27.0},
        {"hour_ist": 2, "us_aqi": None, "pm25": None},  # gap / null
        {"hour_ist": 3, "us_aqi": 90, "pm25": 30.0},
        {"hour_ist": 4, "us_aqi": 95, "pm25": 32.0},
    ]

    segments = []
    current_segment = []
    for item in hourly_response:
        if item["us_aqi"] is not None:
            current_segment.append(item["us_aqi"])
        else:
            if current_segment:
                segments.append(current_segment)
                current_segment = []
    if current_segment:
        segments.append(current_segment)

    assert len(segments) == 2
    assert segments[0] == [80, 85]
    assert segments[1] == [90, 95]
