from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient
from bson import ObjectId

# MongoDB connection
client = MongoClient("mongodb://localhost:27017")
db = client["password_manager"]
collection = db["passwords"]

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "MongoDB connected"}

@app.post("/passwords")
def add_password(site: str, username: str, password: str):
    data = {
        "site": site,
        "username": username,
        "password": password
    }
    result = collection.insert_one(data)
    return {"id": str(result.inserted_id)}

@app.get("/passwords")
def get_passwords():
    return [
        {
            "id": str(item["_id"]),
            "site": item["site"],
            "username": item["username"],
            "password": item["password"]
        }
        for item in collection.find()
    ]

@app.delete("/passwords/{id}")
def delete_password(id: str):
    collection.delete_one({"_id": ObjectId(id)})
    return {"message": "Deleted"}