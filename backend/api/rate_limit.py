import time
from typing import Dict, List
import logging

logger = logging.getLogger(__name__)

class SimpleRateLimiter:
    def __init__(self, max_requests: int = 20, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._records: Dict[str, List[float]] = {}

    def is_allowed(self, key: str) -> bool:
        now = time.time()
        cutoff = now - self.window_seconds

        # Clean old timestamps
        timestamps = self._records.get(key, [])
        valid_timestamps = [t for t in timestamps if t > cutoff]

        if len(valid_timestamps) >= self.max_requests:
            logger.warning(f"Rate limit exceeded for key: {key}")
            return False

        valid_timestamps.append(now)
        self._records[key] = valid_timestamps
        return True

advice_limiter = SimpleRateLimiter(max_requests=25, window_seconds=60)
