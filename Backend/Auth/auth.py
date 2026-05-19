from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from pymongo import MongoClient

router = APIRouter()

client = MongoClient("mongodb://localhost:27017")
users = client["password_manager"]["users"]


class UserAuth(BaseModel):
    username: str
    password: str


@router.post("/register")
def register(data: UserAuth):
    existing = users.find_one({"username": data.username})

    if existing:
        raise HTTPException(status_code=400, detail="User already exists")

    users.insert_one({
        "username": data.username,
        "password": data.password,
    })

    return {"message": "User registered"}


@router.post("/login")
def login(data: UserAuth):
    user = users.find_one({"username": data.username})

    if not user or user["password"] != data.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    return {"message": "Login successful"}
