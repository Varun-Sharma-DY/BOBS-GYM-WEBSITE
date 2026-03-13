import re
import time
from collections import defaultdict
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, validator
from typing import Optional
from sheets_service import append_lead_to_sheet

router = APIRouter()

rate_limit_store = defaultdict(list)
RATE_LIMIT = 5
RATE_WINDOW = 600


def check_rate_limit(ip: str):
    now = time.time()
    rate_limit_store[ip] = [t for t in rate_limit_store[ip] if now - t < RATE_WINDOW]
    if len(rate_limit_store[ip]) >= RATE_LIMIT:
        raise HTTPException(status_code=429, detail="Too many requests. Please try again later.")
    rate_limit_store[ip].append(now)


class ContactForm(BaseModel):
    name: str
    phone: str
    email: Optional[str] = ""
    age: str
    experience: str

    @validator("name")
    def validate_name(cls, v):
        v = v.strip()
        if not v or len(v) < 2 or len(v) > 80:
            raise ValueError("Name must be between 2 and 80 characters.")
        if not re.match(r"^[A-Za-z\s\.\-']+$", v):
            raise ValueError("Name contains invalid characters.")
        return v

    @validator("phone")
    def validate_phone(cls, v):
        v = v.strip()
        if not re.match(r"^[0-9]{10}$", v):
            raise ValueError("Phone number must be exactly 10 digits.")
        return v

    @validator("email")
    def validate_email(cls, v):
        if not v:
            return v
        v = v.strip()
        if not re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", v):
            raise ValueError("Invalid email address format.")
        return v

    @validator("age")
    def validate_age(cls, v):
        try:
            age_int = int(v)
        except ValueError:
            raise ValueError("Age must be a number.")
        if age_int < 10 or age_int > 100:
            raise ValueError("Age must be between 10 and 100.")
        return str(age_int)

    @validator("experience")
    def validate_experience(cls, v):
        valid_options = [
            "Beginner (0-6 months)",
            "Intermediate (6 months - 2 years)",
            "Advanced (2+ years)",
        ]
        if v not in valid_options:
            raise ValueError("Invalid experience level selected.")
        return v


@router.post("/contact")
async def submit_contact(form: ContactForm, request: Request):
    client_ip = request.client.host
    check_rate_limit(client_ip)

    try:
        append_lead_to_sheet(
            name=form.name,
            phone=form.phone,
            email=form.email or "N/A",
            age=form.age,
            experience=form.experience,
        )
    except Exception as e:
        print(f"[ERROR] Google Sheets append failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to save inquiry. Please try again.")

    return {"success": True, "message": "Inquiry received! We'll be in touch within 24 hours."}
