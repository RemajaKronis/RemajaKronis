from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Enums for task fields
class TaskStatus(str, Enum):
    TODO = "To Do"
    IN_PROGRESS = "In Progress"
    DONE = "Done"

class TaskPriority(str, Enum):
    HIGH = "High"
    MEDIUM = "Medium" 
    LOW = "Low"

class TaskCategory(str, Enum):
    WORK = "Work"
    PERSONAL = "Personal"
    HEALTH = "Health"

# Define Models
class Task(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: Optional[str] = ""
    status: TaskStatus = TaskStatus.TODO
    priority: TaskPriority = TaskPriority.MEDIUM
    category: TaskCategory = TaskCategory.PERSONAL
    due_date: Optional[datetime] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    status: TaskStatus = TaskStatus.TODO
    priority: TaskPriority = TaskPriority.MEDIUM
    category: TaskCategory = TaskCategory.PERSONAL
    due_date: Optional[datetime] = None

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[TaskStatus] = None
    priority: Optional[TaskPriority] = None
    category: Optional[TaskCategory] = None
    due_date: Optional[datetime] = None

# Legacy status check models
class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# Task endpoints
@api_router.post("/tasks", response_model=Task)
async def create_task(task_data: TaskCreate):
    # Validate title is not empty
    if not task_data.title or not task_data.title.strip():
        raise HTTPException(status_code=422, detail="Task title cannot be empty")
    
    task_dict = task_data.dict()
    task_obj = Task(**task_dict)
    
    # Convert datetime to ISO string for MongoDB
    task_dict_for_db = task_obj.dict()
    if task_dict_for_db['due_date']:
        task_dict_for_db['due_date'] = task_dict_for_db['due_date'].isoformat()
    task_dict_for_db['created_at'] = task_dict_for_db['created_at'].isoformat()
    task_dict_for_db['updated_at'] = task_dict_for_db['updated_at'].isoformat()
    
    await db.tasks.insert_one(task_dict_for_db)
    return task_obj

@api_router.get("/tasks", response_model=List[Task])
async def get_tasks(status: Optional[TaskStatus] = None, category: Optional[TaskCategory] = None, priority: Optional[TaskPriority] = None):
    query = {}
    if status:
        query["status"] = status.value
    if category:
        query["category"] = category.value
    if priority:
        query["priority"] = priority.value
        
    tasks = await db.tasks.find(query).to_list(1000)
    
    # Convert ISO strings back to datetime objects
    for task in tasks:
        if task.get('due_date'):
            task['due_date'] = datetime.fromisoformat(task['due_date'])
        task['created_at'] = datetime.fromisoformat(task['created_at'])
        task['updated_at'] = datetime.fromisoformat(task['updated_at'])
    
    return [Task(**task) for task in tasks]

@api_router.get("/tasks/{task_id}", response_model=Task)
async def get_task(task_id: str):
    task = await db.tasks.find_one({"id": task_id})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    # Convert ISO strings back to datetime objects
    if task.get('due_date'):
        task['due_date'] = datetime.fromisoformat(task['due_date'])
    task['created_at'] = datetime.fromisoformat(task['created_at'])
    task['updated_at'] = datetime.fromisoformat(task['updated_at'])
    
    return Task(**task)

@api_router.put("/tasks/{task_id}", response_model=Task)
async def update_task(task_id: str, task_update: TaskUpdate):
    # Check if task exists
    existing_task = await db.tasks.find_one({"id": task_id})
    if not existing_task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    # Validate title if being updated
    if task_update.title is not None and (not task_update.title or not task_update.title.strip()):
        raise HTTPException(status_code=422, detail="Task title cannot be empty")
    
    # Prepare update data
    update_data = {k: v for k, v in task_update.dict().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    # Convert datetime to ISO string for MongoDB
    if 'due_date' in update_data and update_data['due_date']:
        update_data['due_date'] = update_data['due_date'].isoformat()
    
    await db.tasks.update_one({"id": task_id}, {"$set": update_data})
    
    # Return updated task
    updated_task = await db.tasks.find_one({"id": task_id})
    
    # Convert ISO strings back to datetime objects
    if updated_task.get('due_date'):
        updated_task['due_date'] = datetime.fromisoformat(updated_task['due_date'])
    updated_task['created_at'] = datetime.fromisoformat(updated_task['created_at'])
    updated_task['updated_at'] = datetime.fromisoformat(updated_task['updated_at'])
    
    return Task(**updated_task)

@api_router.delete("/tasks/{task_id}")
async def delete_task(task_id: str):
    result = await db.tasks.delete_one({"id": task_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted successfully"}

# Legacy endpoints
@api_router.get("/")
async def root():
    return {"message": "Task Manager API"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    status_dict_for_db = status_obj.dict()
    status_dict_for_db['timestamp'] = status_dict_for_db['timestamp'].isoformat()
    await db.status_checks.insert_one(status_dict_for_db)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    for status_check in status_checks:
        status_check['timestamp'] = datetime.fromisoformat(status_check['timestamp'])
    return [StatusCheck(**status_check) for status_check in status_checks]

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()