import os
import logging
from datetime import datetime, timezone, timedelta
from typing import Optional, Dict, Any, List
import pymongo
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError

logger = logging.getLogger(__name__)

class InMemoryCollection:
    def __init__(self, name: str, ttl_seconds: Optional[int] = None, ttl_field: Optional[str] = None):
        self.name = name
        self.ttl_seconds = ttl_seconds
        self.ttl_field = ttl_field
        self._data: List[Dict[str, Any]] = []

    def _purge_expired(self):
        if not self.ttl_seconds or not self.ttl_field:
            return
        now = datetime.now(timezone.utc)
        valid = []
        for doc in self._data:
            dt = doc.get(self.ttl_field)
            if isinstance(dt, datetime):
                # Ensure dt is timezone aware
                if dt.tzinfo is None:
                    dt = dt.replace(tzinfo=timezone.utc)
                if (now - dt).total_seconds() < self.ttl_seconds:
                    valid.append(doc)
            else:
                valid.append(doc)
        self._data = valid

    def find_one(self, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        self._purge_expired()
        for doc in self._data:
            match = True
            for k, v in query.items():
                if doc.get(k) != v:
                    match = False
                    break
            if match:
                res = doc.copy()
                res.pop('_id', None)
                return res
        return None

    def insert_one(self, doc: Dict[str, Any]):
        doc_copy = doc.copy()
        if '_id' not in doc_copy:
            doc_copy['_id'] = str(len(self._data) + 1)
        self._data.append(doc_copy)
        return doc_copy

    def update_one(self, filter_query: Dict[str, Any], update: Dict[str, Any], upsert: bool = False):
        self._purge_expired()
        target = None
        for doc in self._data:
            match = True
            for k, v in filter_query.items():
                if doc.get(k) != v:
                    match = False
                    break
            if match:
                target = doc
                break

        if target:
            if '$set' in update:
                target.update(update['$set'])
            else:
                target.update(update)
            return True
        elif upsert:
            new_doc = filter_query.copy()
            if '$set' in update:
                new_doc.update(update['$set'])
            else:
                new_doc.update(update)
            self.insert_one(new_doc)
            return True
        return False

    def find(self, query: Optional[Dict[str, Any]] = None):
        self._purge_expired()
        query = query or {}
        matched = []
        for doc in self._data:
            match = True
            for k, v in query.items():
                if doc.get(k) != v:
                    match = False
                    break
            if match:
                res = doc.copy()
                res.pop('_id', None)
                matched.append(res)

        class Cursor:
            def __init__(self, items):
                self.items = items

            def sort(self, key, direction=-1):
                def get_sort_val(item):
                    v = item.get(key)
                    if isinstance(v, datetime):
                        return v.timestamp()
                    return v or 0
                reverse = (direction == -1 or direction == pymongo.DESCENDING)
                self.items.sort(key=get_sort_val, reverse=reverse)
                return self

            def limit(self, count):
                self.items = self.items[:count]
                return self

            def __iter__(self):
                return iter(self.items)

            def to_list(self):
                return self.items

        return Cursor(matched)

    def create_index(self, *args, **kwargs):
        # In-memory no-op
        pass


class InMemoryDatabase:
    def __init__(self):
        self.aqi_readings = InMemoryCollection("aqi_readings", ttl_seconds=600, ttl_field="cached_at")
        self.advice_history = InMemoryCollection("advice_history")
        self.profiles = InMemoryCollection("profiles")


_client: Optional[pymongo.MongoClient] = None
_db = None
_is_in_memory: bool = False

def init_db():
    global _client, _db, _is_in_memory
    uri = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
    db_name = os.getenv("MONGODB_DB", "air_quality_assistant")

    try:
        # Quick timeout so app starts without lag if Mongo is not running
        client = pymongo.MongoClient(uri, serverSelectionTimeoutMS=1500)
        client.admin.command('ping')
        _client = client
        _db = client[db_name]
        _is_in_memory = False

        # Create collections and indexes
        try:
            # 10 min TTL index on cached_at
            _db.aqi_readings.create_index("cached_at", expireAfterSeconds=600)
            _db.aqi_readings.create_index("cache_key", unique=True)
            _db.profiles.create_index("device_id", unique=True)
            _db.advice_history.create_index("device_id")
            _db.advice_history.create_index([("timestamp", pymongo.DESCENDING)])
            logger.info(f"Connected to MongoDB at {uri}, indexes ensured on '{db_name}'.")
        except Exception as idx_err:
            logger.warning(f"Indexes warning: {idx_err}")

    except (ConnectionFailure, ServerSelectionTimeoutError, Exception) as err:
        logger.warning(f"MongoDB not reachable at {uri} ({err}). Falling back to in-memory store.")
        _db = InMemoryDatabase()
        _is_in_memory = True

    return _db

def get_db():
    global _db
    if _db is None:
        return init_db()
    return _db

def is_using_memory_store() -> bool:
    global _is_in_memory
    return _is_in_memory

# --- Helper Methods for Collections ---

def get_cached_aqi(cache_key: str) -> Optional[Dict[str, Any]]:
    try:
        db = get_db()
        doc = db.aqi_readings.find_one({"cache_key": cache_key})
        if not doc:
            return None

        # Double check TTL for both Mongo and In-Memory
        cached_at = doc.get("cached_at")
        if isinstance(cached_at, datetime):
            if cached_at.tzinfo is None:
                cached_at = cached_at.replace(tzinfo=timezone.utc)
            if (datetime.now(timezone.utc) - cached_at).total_seconds() > 600:
                return None
        return doc.get("data")
    except Exception as e:
        logger.warning(f"Error reading AQI cache: {e}")
        return None

def set_cached_aqi(cache_key: str, aqi_data: Dict[str, Any]):
    try:
        db = get_db()
        now = datetime.now(timezone.utc)
        db.aqi_readings.update_one(
            {"cache_key": cache_key},
            {"$set": {"data": aqi_data, "cached_at": now, "cache_key": cache_key}},
            upsert=True
        )
    except Exception as e:
        logger.warning(f"Error writing AQI cache: {e}")

def save_advice_entry(entry: Dict[str, Any]):
    try:
        db = get_db()
        doc = entry.copy()
        if "timestamp" not in doc:
            doc["timestamp"] = datetime.now(timezone.utc)
        db.advice_history.insert_one(doc)
    except Exception as e:
        logger.warning(f"Error saving advice history: {e}")

def get_advice_history(device_id: str, limit: int = 10) -> List[Dict[str, Any]]:
    try:
        db = get_db()
        cursor = db.advice_history.find({"device_id": device_id}).sort("timestamp", -1).limit(limit)
        results = []
        for item in cursor:
            # Format datetime to isoformat if needed
            ts = item.get("timestamp")
            if isinstance(ts, datetime):
                item["timestamp"] = ts.isoformat()
            item.pop('_id', None)
            results.append(item)
        return results
    except Exception as e:
        logger.warning(f"Error reading advice history: {e}")
        return []

def save_profile_data(device_id: str, profile_data: Dict[str, Any]):
    try:
        db = get_db()
        now = datetime.now(timezone.utc)
        data = profile_data.copy()
        data["updated_at"] = now
        data["device_id"] = device_id
        db.profiles.update_one(
            {"device_id": device_id},
            {"$set": data},
            upsert=True
        )
    except Exception as e:
        logger.warning(f"Error saving profile: {e}")

def get_profile_data(device_id: str) -> Optional[Dict[str, Any]]:
    try:
        db = get_db()
        doc = db.profiles.find_one({"device_id": device_id})
        if doc:
            doc.pop('_id', None)
            ts = doc.get("updated_at")
            if isinstance(ts, datetime):
                doc["updated_at"] = ts.isoformat()
        return doc
    except Exception as e:
        logger.warning(f"Error reading profile: {e}")
        return None
