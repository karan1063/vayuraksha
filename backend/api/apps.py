from django.apps import AppConfig
import logging

logger = logging.getLogger(__name__)

class ApiConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'api'

    def ready(self):
        # Auto-initialize MongoDB connection and indexes on startup
        try:
            from .mongo import init_db
            init_db()
        except Exception as e:
            logger.warning(f"Initial DB check completed with notice: {e}")
