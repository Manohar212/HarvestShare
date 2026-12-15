from fastapi import HTTPException
from app.services.store import generate_id, store, utc_now_iso


def list_donations(status: str | None = None, donor_id: str | None = None):
    results = store.donations
    if status:
        results = [item for item in results if item["status"] == status]
    if donor_id:
        results = [item for item in results if item["donor_id"] == donor_id]
    return results


def create_donation(payload: dict):
    donor = next((u for u in store.users if u["id"] == payload["donor_id"]), None)
    if not donor:
        raise HTTPException(status_code=404, detail="Donor not found")

    record = {
        **payload,
        "id": generate_id("don"),
        "donor_name": donor["name"],
        "donor_type": donor.get("organization_type") or "Donor",
        "available_quantity": payload.get("quantity_value") or 1,
        "status": "pending",
        "location_verified": False,
        "image_ids": [],
        "rejection_reason": None,
        "created_at": utc_now_iso(),
    }
    store.donations.insert(0, record)
    return record


def review_donation(
    donation_id: str,
    status: str,
    rejection_reason: str | None = None,
    location_verified: bool | None = None,
):
    donation = next((d for d in store.donations if d["id"] == donation_id), None)
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")
    if status == "rejected" and not rejection_reason:
        raise HTTPException(status_code=400, detail="Rejection reason is required")

    donation["status"] = status
    donation["rejection_reason"] = rejection_reason if status == "rejected" else None
    if location_verified is not None:
        donation["location_verified"] = location_verified
    elif status == "approved":
        donation["location_verified"] = True
    return donation
