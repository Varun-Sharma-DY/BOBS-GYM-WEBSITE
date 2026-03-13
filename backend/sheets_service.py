import os
from datetime import datetime
import gspread
from google.oauth2.service_account import Credentials

CREDENTIALS_PATH = os.environ.get(
    "GOOGLE_CREDENTIALS_PATH",
    os.path.join(os.path.dirname(__file__), "..", "config", "google_credentials.json")
)

SPREADSHEET_ID = os.environ.get("SPREADSHEET_ID", "YOUR_SPREADSHEET_ID_HERE")

SCOPES = [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/drive",
]

_client = None


def get_client():
    global _client
    if _client is None:
        creds = Credentials.from_service_account_file(CREDENTIALS_PATH, scopes=SCOPES)
        _client = gspread.authorize(creds)
    return _client


def get_sheet():
    client = get_client()
    spreadsheet = client.open_by_key(SPREADSHEET_ID)
    return spreadsheet.sheet1


def ensure_headers(sheet):
    existing = sheet.get_all_values()
    if not existing:
        headers = ["Timestamp", "Name", "Phone", "Email", "Age", "Experience"]
        sheet.append_row(headers, value_input_option="USER_ENTERED")


def append_lead_to_sheet(name: str, phone: str, email: str, age: str, experience: str):
    sheet = get_sheet()
    ensure_headers(sheet)
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    row = [timestamp, name, phone, email, age, experience]
    sheet.append_row(row, value_input_option="USER_ENTERED")
    print(f"[INFO] Lead saved: {name} | {phone} | {timestamp}")
