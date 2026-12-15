from datetime import datetime, timezone
from uuid import uuid4


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def generate_id(prefix: str) -> str:
    return f"{prefix}_{uuid4().hex[:8]}"


class InMemoryStore:
    def __init__(self) -> None:
        self.users = [
            {
                "id": "usr_donor_1",
                "name": "Green Olive Bistro",
                "email": "donor@demo.com",
                "password": "donor123",
                "role": "donor",
                "organization_type": "Restaurant",
                "phone": "+1 (555) 234-8910",
                "address": "412 Oakwood Avenue, Downtown",
                "status": "active",
                "created_at": "2026-12-01T09:00:00+00:00",
            },
            {
                "id": "usr_admin_1",
                "name": "Platform Moderator",
                "email": "admin@demo.com",
                "password": "admin123",
                "role": "admin",
                "organization_type": "Operations Team",
                "phone": "+1 (555) 100-2000",
                "address": "100 Civic Plaza, Suite 400",
                "status": "active",
                "created_at": "2026-11-15T08:00:00+00:00",
            },
            {
                "id": "usr_recipient_1",
                "name": "Hope Kitchen Foundation",
                "email": "recipient@demo.com",
                "password": "recipient123",
                "role": "recipient",
                "organization_type": "NGO",
                "phone": "+1 (555) 842-3319",
                "address": "89 Maple Street, Eastside",
                "status": "active",
                "created_at": "2026-12-02T10:30:00+00:00",
            },
        ]
        self.donations = []
        self.donation_images = {}
        self.requests = []
        self.activities = []


store = InMemoryStore()
