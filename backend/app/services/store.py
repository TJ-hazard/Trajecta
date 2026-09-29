"""
In-memory demo store.

Seed data (courses, students, notes) is loaded from app/data/*.json.
Anything the demo changes — notes, interventions, alert statuses — lives
in memory only and is restored by reset() or a server restart.
"""

import copy
import json
import threading
from datetime import datetime, timezone

from app.config import DATA_DIR


class Store:
    def __init__(self):
        self._lock = threading.Lock()
        self.courses = {c["code"]: c for c in json.loads((DATA_DIR / "courses.json").read_text(encoding="utf-8"))}
        self._seed = json.loads((DATA_DIR / "students.json").read_text(encoding="utf-8"))
        self.semester = self._seed["semester"]
        self.advisors = {a["id"]: a for a in self._seed["advisors"]}
        self.students = {s["id"]: s for s in self._seed["students"]}
        self.reset()

    def reset(self):
        with self._lock:
            self.notes = copy.deepcopy(self._seed["notes"])
            self.interventions = copy.deepcopy(self._seed["interventions"])
            self.alert_status = {}  # alert id -> "acknowledged" | "resolved"

    # ── notes ──
    def notes_for(self, student_id):
        return [n for n in self.notes if n["student_id"] == student_id]

    def add_note(self, student_id, author, text):
        with self._lock:
            note = {
                "id": f"NOTE-{len(self.notes) + 1:03d}",
                "student_id": student_id,
                "author": author,
                "week": self.semester["current_week"],
                "text": text,
                "created_at": _now(),
            }
            self.notes.append(note)
            return note

    # ── interventions ──
    def interventions_for(self, student_id):
        return [i for i in self.interventions if i["student_id"] == student_id]

    def add_intervention(self, student_id, data):
        with self._lock:
            item = {
                "id": f"INT-{len(self.interventions) + 1:03d}",
                "student_id": student_id,
                "week": self.semester["current_week"],
                "created_at": _now(),
                **data,
            }
            self.interventions.append(item)
            return item

    # ── alert status ──
    def set_alert_status(self, alert_id, status):
        with self._lock:
            self.alert_status[alert_id] = status


def _now():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


store = Store()
