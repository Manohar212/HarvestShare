from typing import Literal, Optional
from pydantic import BaseModel, Field

DonationStatus = Literal["pending", "approved", "rejected", "collected"]


class DonationBase(BaseModel):
    title: str
    category: str
    quantity: str
    quantity_value: int = Field(default=1, ge=1)
    quantity_unit: str = "meal boxes"
    servings: int = Field(default=1, ge=1)
    prepared_at: str
    expires_at: str
    pickup_location: str
    pickup_address: Optional[str] = None
    landmark: Optional[str] = None
    city: Optional[str] = None
    pincode: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    description: str
    image_url: Optional[str] = None


class DonationCreate(DonationBase):
    donor_id: str


class DonationUpdate(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    quantity: Optional[str] = None
    quantity_value: Optional[int] = Field(default=None, ge=1)
    quantity_unit: Optional[str] = None
    servings: Optional[int] = Field(default=None, ge=1)
    prepared_at: Optional[str] = None
    expires_at: Optional[str] = None
    pickup_location: Optional[str] = None
    pickup_address: Optional[str] = None
    landmark: Optional[str] = None
    city: Optional[str] = None
    pincode: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    description: Optional[str] = None
    image_url: Optional[str] = None


class DonationReview(BaseModel):
    status: Literal["approved", "rejected"]
    rejection_reason: Optional[str] = None
    location_verified: Optional[bool] = None


class DonationImageMeta(BaseModel):
    id: str
    donation_id: str
    filename: str
    content_type: str
    size_bytes: int
    created_at: str


class DonationOut(DonationBase):
    id: str
    donor_id: str
    donor_name: str
    donor_type: str
    available_quantity: int
    status: DonationStatus
    location_verified: bool = False
    image_ids: list[str] = []
    rejection_reason: Optional[str] = None
    created_at: str
