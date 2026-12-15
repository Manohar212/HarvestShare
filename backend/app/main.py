from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes import auth, donations, requests, users

app = FastAPI(
    title="HarvestShare Food Waste Management API",
    version="1.0.0",
    description="Backend API structure prepared for FastAPI integration.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(donations.router, prefix="/api/donations", tags=["Donations"])
app.include_router(requests.router, prefix="/api/requests", tags=["Collection Requests"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "food-waste-management-api"}
