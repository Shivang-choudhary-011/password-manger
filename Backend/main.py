from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from bson import ObjectId
from bson.errors import InvalidId

from auth import (
    hash_password,
    verify_password,
    create_token,
    decode_token,
    generate_otp
)

from email_utils import send_otp_email

from database import (
    password_collection,
    user_collection,
    otp_collection
)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------- MODELS ---------------- #

class User(BaseModel):
    username: str
    email: str
    password: str


class VerifyOTP(BaseModel):
    username: str
    email: str
    password: str
    otp: str


class LoginUser(BaseModel):
    username: str
    password: str


class Password(BaseModel):
    site: str
    username: str
    password: str


# ---------------- HOME ---------------- #

@app.get("/")
def home():
    return {"message": "Backend Running"}


# ---------------- VALIDATION ---------------- #

def _normalize_user(user):

    username = user.username.strip()
    password = user.password

    if len(username) < 3:
        raise HTTPException(
            400,
            "User ID must be at least 3 characters"
        )

    if len(username) > 64:
        raise HTTPException(
            400,
            "User ID is too long"
        )

    if len(password) < 4:
        raise HTTPException(
            400,
            "Password must be at least 4 characters"
        )

    return username, password


# ---------------- SEND OTP ---------------- #

@app.post("/send-otp")
def send_otp(user: User):

    username, password = _normalize_user(user)

    if user_collection.find_one({
        "username": username
    }):
        raise HTTPException(
            400,
            "Username already exists"
        )

    if user_collection.find_one({
        "email": user.email
    }):
        raise HTTPException(
            400,
            "Email already registered"
        )

    otp = generate_otp()

    otp_collection.update_one(
        {"email": user.email},
        {
            "$set": {
                "username": username,
                "email": user.email,
                "password": hash_password(password),
                "otp": otp
            }
        },
        upsert=True
    )

    send_otp_email(
        user.email,
        otp
    )

    return {
        "message": "OTP sent to email"
    }


# ---------------- VERIFY OTP ---------------- #

@app.post("/verify-otp")
def verify_otp(data: VerifyOTP):

    saved = otp_collection.find_one({
        "email": data.email
    })

    if not saved:
        raise HTTPException(
            404,
            "OTP not found"
        )

    if saved["otp"] != data.otp:
        raise HTTPException(
            400,
            "Invalid OTP"
        )

    user_collection.insert_one({
        "username": saved["username"],
        "email": saved["email"],
        "password": saved["password"]
    })

    otp_collection.delete_one({
        "email": data.email
    })

    token = create_token({
        "username": saved["username"]
    })

    return {
        "message": "Email verified",
        "token": token
    }


# ---------------- LOGIN ---------------- #

@app.post("/login")
def login(user: LoginUser):

    username, password = _normalize_user(user)

    db_user = user_collection.find_one({
        "username": username
    })

    if not db_user:
        raise HTTPException(
            401,
            "Invalid user ID or password"
        )

    if not verify_password(
        password,
        db_user["password"]
    ):
        raise HTTPException(
            401,
            "Invalid user ID or password"
        )

    token = create_token({
        "username": username
    })

    return {
        "token": token
    }


# ---------------- TOKEN CHECK ---------------- #

def get_user(token):

    try:
        return decode_token(token)["username"]

    except Exception:
        raise HTTPException(
            401,
            "Invalid token"
        )


# ---------------- GET PASSWORDS ---------------- #

@app.get("/passwords")
def get_passwords(token: str):

    user = get_user(token)

    data = []

    for item in password_collection.find({
        "owner": user
    }):

        data.append({
            "id": str(item["_id"]),
            "site": item["site"],
            "username": item["username"],
            "password": item["password"]
        })

    return data


# ---------------- ADD PASSWORD ---------------- #

@app.post("/passwords")
def add_password(data: Password, token: str):

    user = get_user(token)

    password_collection.insert_one({
        **data.model_dump(),
        "owner": user,
    })

    return {
        "message": "Added"
    }
