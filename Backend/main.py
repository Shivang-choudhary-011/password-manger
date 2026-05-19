from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from bson import ObjectId
from bson.errors import InvalidId

from database import password_collection, user_collection
from auth import hash_password, verify_password, create_token, decode_token

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class User(BaseModel):
    username: str
    password: str


def _normalize_user(user: User) -> tuple[str, str]:
    username = user.username.strip()
    password = user.password
    if len(username) < 3:
        raise HTTPException(400, "User ID must be at least 3 characters")
    if len(username) > 64:
        raise HTTPException(400, "User ID is too long (max 64 characters)")
    if len(password) < 4:
        raise HTTPException(400, "Password must be at least 4 characters")
    return username, password


class Password(BaseModel):
    site: str
    username: str
    password: str

#  AUTH

@app.post("/register")
def register(user: User):
    username, password = _normalize_user(user)

    if user_collection.find_one({"username": username}):
        raise HTTPException(400, "That user ID is already taken — pick another")

    user_collection.insert_one({
        "username": username,
        "password": hash_password(password)
    })

    return {"message": "Registered"}

@app.post("/login")
def login(user: User):
    username, password = _normalize_user(user)
    db_user = user_collection.find_one({"username": username})

    if not db_user or not verify_password(password, db_user["password"]):
        raise HTTPException(401, "Invalid user ID or password")

    token = create_token({"username": username})
    return {"token": token}

# ---------------- PASSWORD CRUD ---------------- #

def get_user(token):
    try:
        return decode_token(token)["username"]
    except Exception:
        raise HTTPException(401, "Invalid token")

@app.get("/passwords")
def get_passwords(token: str):
    user = get_user(token)

    data = []
    for item in password_collection.find({"owner": user}):
        data.append({
            "id": str(item["_id"]),
            "site": item["site"],
            "username": item["username"],
            "password": item["password"]
        })
    return data

@app.post("/passwords")
def add_password(data: Password, token: str):
    user = get_user(token)

    password_collection.insert_one({
        **data.model_dump(),
        "owner": user,
    })
    return {"message": "Added"}


@app.put("/passwords/{id}")
def update_password(id: str, data: Password, token: str):
    user = get_user(token)
    try:
        oid = ObjectId(id)
    except InvalidId:
        raise HTTPException(400, "Invalid id")

    result = password_collection.update_one(
        {"_id": oid, "owner": user},
        {"$set": data.model_dump()},
    )
    if result.matched_count == 0:
        raise HTTPException(404, "Not found")
    return {"message": "Updated"}


@app.delete("/passwords/{id}")
def delete_password(id: str, token: str):
    user = get_user(token)
    try:
        oid = ObjectId(id)
    except InvalidId:
        raise HTTPException(400, "Invalid id")

    result = password_collection.delete_one({"_id": oid, "owner": user})
    if result.deleted_count == 0:
        raise HTTPException(404, "Not found")
    return {"message": "Deleted"}