from typing import Optional
from fastapi import APIRouter, HTTPException
from app.schemas import (
    CollectionRequestCreate,
    CollectionRequestOut,
    CollectionRequestStatusUpdate,
)
from app.services.store import generate_id, store, utc_now_iso

router = APIRouter()


@router.get("/", response_model=list[CollectionRequestOut])
def list_requests(
    recipient_id: Optional[str] = None,
    donor_id: Optional[str] = None,
    donation_id: Optional[str] = None,
):
    results = store.requests
    if recipient_id:
        results = [r for r in results if r["recipient_id"] == recipient_id]
    if donor_id:
        results = [r for r in results if r["donor_id"] == donor_id]
    if donation_id:
        results = [r for r in results if r["donation_id"] == donation_id]
    return results


@router.post("/", response_model=CollectionRequestOut, status_code=201)
def create_request(payload: CollectionRequestCreate):
    donation = next(
        (d for d in store.donations if d["id"] == payload.donation_id), None
    )
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")
    if donation["status"] != "approved":
        raise HTTPException(
            status_code=400, detail="Only approved donations can be requested"
        )

    recipient = next(
        (u for u in store.users if u["id"] == payload.recipient_id), None
    )
    if not recipient:
        raise HTTPException(status_code=404, detail="Recipient not found")

    duplicate = next(
        (
            r
            for r in store.requests
            if r["donation_id"] == donation["id"]
            and r["recipient_id"] == recipient["id"]
            and r["status"] in ("requested", "scheduled")
        ),
        None,
    )
    if duplicate:
        raise HTTPException(
            status_code=400,
            detail="Duplicate active collection request from this recipient",
        )

    available = donation.get("available_quantity", donation.get("quantity_value", 1))
    requested_qty = payload.requested_quantity or available
    if requested_qty > available or available <= 0:
        raise HTTPException(
            status_code=400,
            detail="Requested quantity exceeds available donation quantity",
        )

    now = utc_now_iso()
    record = {
        "id": generate_id("req"),
        "donation_id": donation["id"],
        "recipient_id": recipient["id"],
        "recipient_name": recipient["name"],
        "recipient_type": recipient.get("organization_type") or "Recipient",
        "donor_id": donation["donor_id"],
        "requested_quantity": requested_qty,
        "status": "requested",
        "pickup_note": payload.pickup_note,
        "created_at": now,
        "updated_at": now,
    }
    store.requests.insert(0, record)
    return record


@router.patch("/{request_id}", response_model=CollectionRequestOut)
def update_request_status(request_id: str, payload: CollectionRequestStatusUpdate):
    req = next((r for r in store.requests if r["id"] == request_id), None)
    if not req:
        raise HTTPException(status_code=404, detail="Collection request not found")

    req["status"] = payload.status
    req["updated_at"] = utc_now_iso()

    if payload.status == "collected":
        donation = next(
            (d for d in store.donations if d["id"] == req["donation_id"]), None
        )
        if donation:
            current_avail = donation.get("available_quantity", 1)
            remaining = max(0, current_avail - req["requested_quantity"])
            donation["available_quantity"] = remaining
            if remaining == 0:
                donation["status"] = "collected"

    return req
