from pymongo import MongoClient

client = MongoClient("mongodb://localhost:27017")

db = client["password_manager"]

password_collection = db["passwords"]
user_collection = db["users"]