from typing import Literal, Optional
from pydantic import BaseModel, EmailStr

UserRole = Literal["donor", "admin", "recipient"]
DonorCategory = Literal[
    "Restaurant",
    "Hotel",
    "Wedding / Function Hall",
    "Event Organizer",
]
RecipientCategory = Literal["Individual", "NGO", "Charitable Organization"]


class UserBase(BaseModel):
    name: str
    email: EmailStr
    role: UserRole
    organization_type: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None


class UserCreate(UserBase):
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(UserBase):
    id: str
    status: Literal["active", "suspended"] = "active"
    created_at: str


class UserStatusUpdate(BaseModel):
    status: Literal["active", "suspended"]
