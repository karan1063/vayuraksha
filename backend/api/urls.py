from django.urls import path
from .views import (
    HealthCheckView,
    LLMCheckView,
    AQIView,
    AdviceView,
    ProfileView,
    ProfileDetailView,
    HistoryView,
)

urlpatterns = [
    path('health', HealthCheckView.as_view(), name='health'),
    path('llm-check', LLMCheckView.as_view(), name='llm-check'),
    path('aqi', AQIView.as_view(), name='aqi'),
    path('advice', AdviceView.as_view(), name='advice'),
    path('profile', ProfileView.as_view(), name='profile'),
    path('profile/<str:device_id>', ProfileDetailView.as_view(), name='profile-detail'),
    path('history', HistoryView.as_view(), name='history'),
    path('timeline', __import__('api.timeline', fromlist=['TimelineView']).TimelineView.as_view(), name='timeline'),
]
