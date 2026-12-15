from fastapi import APIRouter, HTTPException
from app.schemas import UserCreate, UserLogin, UserOut
from app.services.store import generate_id, store, utc_now_iso

router = APIRouter()


def sanitize_user(user: dict) -> dict:
    return {k: v for k, v in user.items() if k != "password"}


@router.post("/login", response_model=UserOut)
def login(payload: UserLogin):
    user = next(
        (u for u in store.users if u["email"].lower() == payload.email.lower()),
        None,
    )
    if not user or user["password"] != payload.password:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if user["status"] != "active":
        raise HTTPException(status_code=403, detail="Account is suspended")
    return sanitize_user(user)


@router.post("/register", response_model=UserOut, status_code=201)
def register(payload: UserCreate):
    existing = next(
        (u for u in store.users if u["email"].lower() == payload.email.lower()),
        None,
    )
    if existing:
        raise HTTPException(status_code=400, detail="Email is already registered")

    record = {
        "id": generate_id("usr"),
        "name": payload.name,
        "email": payload.email,
        "password": payload.password,
        "role": payload.role,
        "organization_type": payload.organization_type,
        "phone": payload.phone,
        "address": payload.address,
        "status": "active",
        "created_at": utc_now_iso(),
    }
    store.users.append(record)
    return sanitize_user(record)
