from typing import Literal, Optional

from fastapi import APIRouter, HTTPException

from app.schemas import AlertUpdate
from app.services import analysis
from app.services.rules import SEVERITY_ORDER
from app.services.store import store

router = APIRouter(prefix="/alerts", tags=["alerts"])


def _all_alerts():
    return [a for r in analysis.all_reports() for a in r["alerts"]]


@router.get("")
def list_alerts(
    student_id: Optional[str] = None,
    severity: Optional[Literal["high", "medium"]] = None,
    status: Optional[Literal["open", "acknowledged", "resolved"]] = None,
):
    alerts = _all_alerts()
    if student_id:
        alerts = [a for a in alerts if a["student_id"] == student_id]
    if severity:
        alerts = [a for a in alerts if a["severity"] == severity]
    if status:
        alerts = [a for a in alerts if a["status"] == status]
    alerts.sort(key=lambda a: (SEVERITY_ORDER[a["severity"]], a["student_name"]))
    return {"count": len(alerts), "alerts": alerts}


@router.patch("/{alert_id}")
def update_alert(alert_id: str, body: AlertUpdate):
    alert = next((a for a in _all_alerts() if a["id"] == alert_id), None)
    if alert is None:
        raise HTTPException(404, f"Alert {alert_id} not found")
    store.set_alert_status(alert_id, body.status)
    return {**alert, "status": body.status}
