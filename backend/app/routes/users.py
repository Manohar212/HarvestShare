from fastapi import APIRouter, HTTPException
from app.schemas import UserOut, UserStatusUpdate
from app.services.store import store

router = APIRouter()


@router.get("/", response_model=list[UserOut])
def list_users():
    return [{k: v for k, v in u.items() if k != "password"} for u in store.users]


@router.patch("/{user_id}/status", response_model=UserOut)
def update_user_status(user_id: str, payload: UserStatusUpdate):
    user = next((u for u in store.users if u["id"] == user_id), None)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user["status"] = payload.status
    return {k: v for k, v in user.items() if k != "password"}
