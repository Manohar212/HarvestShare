from typing import Literal, Optional
from pydantic import BaseModel, Field

RequestStatus = Literal["requested", "scheduled", "collected", "cancelled"]


class CollectionRequestCreate(BaseModel):
    donation_id: str
    recipient_id: str
    requested_quantity: Optional[int] = Field(default=None, ge=1)
    pickup_note: Optional[str] = None


class CollectionRequestStatusUpdate(BaseModel):
    status: RequestStatus


class CollectionRequestOut(BaseModel):
    id: str
    donation_id: str
    recipient_id: str
    recipient_name: str
    recipient_type: str
    donor_id: str
    requested_quantity: int
    status: RequestStatus
    pickup_note: Optional[str] = None
    created_at: str
    updated_at: str
