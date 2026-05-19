from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pymongo import MongoClient
from bson import ObjectId
from bson.errors import InvalidId

from Auth.auth import router as auth_router

# MongoDB connection
client = MongoClient("mongodb://localhost:27017")
collection = client["password_manager"]["passwords"]

app = FastAPI(title="Password Manager API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/auth", tags=["auth"])


class Password(BaseModel):
    site: str
    username: str
    password: str


def get_object_id(id: str):
    try:
        return ObjectId(id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid id")


@app.get("/passwords")
def get_passwords():
    passwords = []
    for item in collection.find():
        passwords.append({
            "id": str(item["_id"]),
            "site": item.get("site", ""),
            "username": item.get("username", ""),
            "password": item.get("password", ""),
        })
    return passwords


@app.post("/passwords")
def add_password(data: Password):
    result = collection.insert_one(data.model_dump())
    return {"id": str(result.inserted_id)}


@app.put("/passwords/{id}")
def update_password(id: str, data: Password):
    result = collection.update_one(
        {"_id": get_object_id(id)},
        {"$set": data.model_dump()},
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"message": "Updated"}


@app.delete("/passwords/{id}")
def delete_password(id: str):
    result = collection.delete_one({"_id": get_object_id(id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"message": "Deleted"}
