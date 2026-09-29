from typing import Literal, Optional

from pydantic import BaseModel, Field


class CourseChange(BaseModel):
    code: str = Field(..., examples=["CSC 301"])
    assessment_scores: Optional[dict[str, Optional[float]]] = Field(
        None, description="Assessment id -> marks (null removes the submission). "
                          "Past-due items count as submitted on time; future items affect the projection only.",
        examples=[{"CSC301-T1": 8, "CSC301-A2": 4.5}])
    attendance_rate: Optional[float] = Field(None, ge=0, le=100, description="Attendance % for this course")
    recent_weekly_clicks: Optional[int] = Field(None, ge=0, description="Online activity per week for the last 2 weeks")
    forum_active: Optional[bool] = None


class WhatIfRequest(BaseModel):
    changes: list[CourseChange] = Field(..., min_length=1)


class NoteCreate(BaseModel):
    text: str = Field(..., min_length=1, max_length=2000)


class InterventionCreate(BaseModel):
    type: Literal["meeting", "tutoring_referral", "counselling_referral", "course_load_review", "other"]
    title: str = Field(..., min_length=1, max_length=200)
    details: Optional[str] = Field(None, max_length=2000)
    course_code: Optional[str] = None
    scheduled_for: Optional[str] = Field(None, description="Free-text date/time, e.g. '2025-11-04 14:00'")


class AlertUpdate(BaseModel):
    status: Literal["open", "acknowledged", "resolved"]
