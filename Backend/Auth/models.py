from fastapi import APIRouter, HTTPException
from pymongo import MongoClient

router = APIRouter()

client = MongoClient("mongodb://localhost:27017")
users = client["password_manager"]["users"]

