import time
from typing import Any
import uuid


class InspectCache:
    def __init__(self, ttl_sec: int = 1800, max_items: int = 200) -> None:
        self.ttl_sec = ttl_sec
        self.max_items = max_items
        self._items: dict[str, tuple[float, dict[str, Any]]] = {}

    def put(self, payload: dict[str, Any]) -> str:
        now = time.monotonic()
        self._prune(now)
        while len(self._items) >= self.max_items:
            oldest_key = next(iter(self._items))
            self._items.pop(oldest_key, None)
        eid = uuid.uuid4().hex
        self._items[eid] = (now + self.ttl_sec, payload)
        return eid

    def get(self, eid: str) -> dict[str, Any] | None:
        now = time.monotonic()
        self._prune(now)
        item = self._items.get(eid)
        return item[1] if item else None

    def _prune(self, now: float) -> None:
        expired = [k for k, (exp, _) in self._items.items() if exp <= now]
        for k in expired:
            self._items.pop(k, None)
