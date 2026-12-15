from typing import Optional
from fastapi import APIRouter, File, HTTPException, UploadFile
from app.schemas import (
    DonationCreate,
    DonationImageMeta,
    DonationOut,
    DonationReview,
    DonationUpdate,
)
from app.services import donation_service
from app.services.store import generate_id, store, utc_now_iso

router = APIRouter()

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/jpg", "image/png", "image/webp"}
MAX_IMAGE_BYTES = 5 * 1024 * 1024
MAX_IMAGES_PER_DONATION = 5


@router.get("/", response_model=list[DonationOut])
def get_donations(status: Optional[str] = None, donor_id: Optional[str] = None):
    return donation_service.list_donations(status=status, donor_id=donor_id)


@router.post("/", response_model=DonationOut, status_code=201)
def create_donation(payload: DonationCreate):
    return donation_service.create_donation(payload.model_dump())


@router.patch("/{donation_id}", response_model=DonationOut)
def update_donation(donation_id: str, payload: DonationUpdate):
    donation = next((d for d in store.donations if d["id"] == donation_id), None)
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")
    updates = payload.model_dump(exclude_unset=True)
    donation.update(updates)
    if "quantity_value" in updates and updates["quantity_value"] is not None:
        donation["available_quantity"] = updates["quantity_value"]
    return donation


@router.patch("/{donation_id}/review", response_model=DonationOut)
def review_donation(donation_id: str, payload: DonationReview):
    return donation_service.review_donation(
        donation_id=donation_id,
        status=payload.status,
        rejection_reason=payload.rejection_reason,
        location_verified=payload.location_verified,
    )


@router.post("/{donation_id}/images", response_model=list[DonationImageMeta], status_code=201)
async def upload_donation_images(
    donation_id: str,
    files: list[UploadFile] = File(...),
):
    donation = next((d for d in store.donations if d["id"] == donation_id), None)
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")

    existing_ids = donation.setdefault("image_ids", [])
    if len(existing_ids) + len(files) > MAX_IMAGES_PER_DONATION:
        raise HTTPException(
            status_code=400,
            detail=f"Maximum of {MAX_IMAGES_PER_DONATION} images allowed per donation",
        )

    uploaded = []
    for upload in files:
        content_type = (upload.content_type or "").lower()
        if content_type not in ALLOWED_IMAGE_TYPES:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported image type: {upload.content_type}",
            )
        raw_bytes = await upload.read()
        if len(raw_bytes) > MAX_IMAGE_BYTES:
            raise HTTPException(
                status_code=400,
                detail=f"Image {upload.filename} exceeds 5 MB limit",
            )
        image_id = generate_id("img")
        meta = {
            "id": image_id,
            "donation_id": donation_id,
            "filename": upload.filename or "upload.jpg",
            "content_type": content_type,
            "size_bytes": len(raw_bytes),
            "created_at": utc_now_iso(),
        }
        store.donation_images[image_id] = {**meta, "data": raw_bytes}
        existing_ids.append(image_id)
        uploaded.append(meta)

    return uploaded


@router.get("/{donation_id}/images", response_model=list[DonationImageMeta])
def list_donation_images(donation_id: str):
    donation = next((d for d in store.donations if d["id"] == donation_id), None)
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")

    results = []
    for image_id in donation.get("image_ids", []):
        entry = store.donation_images.get(image_id)
        if entry:
            results.append({k: v for k, v in entry.items() if k != "data"})
    return results


@router.delete("/{donation_id}")
def delete_donation(donation_id: str):
    index = next(
        (i for i, d in enumerate(store.donations) if d["id"] == donation_id),
        None,
    )
    if index is None:
        raise HTTPException(status_code=404, detail="Donation not found")
    removed = store.donations.pop(index)
    for image_id in removed.get("image_ids", []):
        store.donation_images.pop(image_id, None)
    return {"deleted": True, "id": donation_id}
