from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
from datetime import datetime
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Try importing Supabase
try:
    from supabase import create_client, Client
    SUPABASE_AVAILABLE = True
except:
    SUPABASE_AVAILABLE = False

# Try importing transformers
try:
    from transformers import pipeline
    import torch
    TRANSFORMERS_AVAILABLE = True
except:
    TRANSFORMERS_AVAILABLE = False

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Supabase if available
if SUPABASE_AVAILABLE:
    SUPABASE_URL = os.getenv("SUPABASE_URL")
    SUPABASE_KEY = os.getenv("SUPABASE_KEY")
    supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# Initialize AI model if available
if TRANSFORMERS_AVAILABLE:
    sentiment_analyzer = pipeline(
        "sentiment-analysis",
        model="distilbert-base-uncased-finetuned-sst-2-english",
        device=0 if torch.cuda.is_available() else -1
    )

def analyze_sentiment(text: str) -> str:
    if TRANSFORMERS_AVAILABLE:
        result = sentiment_analyzer(text[:512])[0]
        label = result['label'].lower()
        return 'positive' if label == 'positive' else 'negative'
    return 'neutral'

def determine_priority(description: str, sentiment: str) -> str:
    urgent_keywords = ['urgent', 'asap', 'critical', 'emergency', 'immediately', 'deadline']
    high_keywords = ['important', 'priority', 'significant', 'crucial']
    desc_lower = description.lower()
    if any(keyword in desc_lower for keyword in urgent_keywords):
        return 'high'
    if sentiment == 'negative':
        return 'high'
    if any(keyword in desc_lower for keyword in high_keywords):
        return 'medium'
    return 'low'

@app.get("/")
def read_root():
    return {
        "message": "AI Task Manager API",
        "status": "running",
        "ai_enabled": TRANSFORMERS_AVAILABLE,
        "database_enabled": SUPABASE_AVAILABLE
    }

@app.get("/users")
def get_users():
    response = supabase.table("users").select("*").execute()
    return response.data

@app.get("/projects")
def get_projects():
    response = supabase.table("projects").select("*").execute()
    return response.data

@app.post("/projects")
def create_project(project: dict):
    data = {
        "name": project.get("name"),
        "description": project.get("description"),
        "created_at": datetime.utcnow().isoformat()
    }
    response = supabase.table("projects").insert(data).execute()
    return response.data[0]

@app.get("/tasks")
def get_tasks():
    response = supabase.table("tasks").select("*, projects(name), users(name)").execute()
    tasks = []
    for task in response.data:
        task_data = {
            **task,
            "project_name": task.get("projects", {}).get("name") if task.get("projects") else None,
            "assigned_name": task.get("users", {}).get("name") if task.get("users") else None
        }
        task_data.pop("projects", None)
        task_data.pop("users", None)
        tasks.append(task_data)
    return tasks

@app.post("/tasks")
def create_task(task: dict):
    sentiment = analyze_sentiment(task.get("description", ""))
    priority = determine_priority(task.get("description", ""), sentiment)
    
    data = {
        "title": task.get("title"),
        "description": task.get("description"),
        "completed": False,
        "priority": priority,
        "sentiment": sentiment,
        "project_id": task.get("project_id") if task.get("project_id") else None,
        "assigned_to": task.get("assigned_to") if task.get("assigned_to") else None,
        "created_at": datetime.utcnow().isoformat()
    }
    
    response = supabase.table("tasks").insert(data).execute()
    task_data = response.data[0]
    
    if task_data.get("project_id"):
        project = supabase.table("projects").select("name").eq("id", task_data["project_id"]).execute()
        task_data["project_name"] = project.data[0]["name"] if project.data else None
    
    if task_data.get("assigned_to"):
        user = supabase.table("users").select("name").eq("id", task_data["assigned_to"]).execute()
        task_data["assigned_name"] = user.data[0]["name"] if user.data else None
    
    return task_data

@app.patch("/tasks/{task_id}")
def update_task(task_id: str, task_update: dict):
    data = {"completed": task_update.get("completed")}
    response = supabase.table("tasks").update(data).eq("id", task_id).execute()
    if not response.data:
        raise HTTPException(status_code=404, detail="Task not found")
    return response.data[0]

@app.delete("/tasks/{task_id}")
def delete_task(task_id: str):
    response = supabase.table("tasks").delete().eq("id", task_id).execute()
    if not response.data:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted successfully"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)