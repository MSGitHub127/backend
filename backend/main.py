from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
from dotenv import load_dotenv
import shutil
import os
import json
from datetime import datetime

# Import modules
from parser import parse_syllabus
from scheduler import generate_schedule
from coach import analyze_user_message, generate_topic_advice

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- GLOBAL STATE ---
db_topics = []
db_events = []

class GlobalState:
    profile = None

state = GlobalState()

# --- MODELS ---
class UserProfile(BaseModel):
    name: str
    wake_time: str = "07:00"
    sleep_time: str = "23:00"
    meal_times: List[str] = ["09:00", "13:00", "20:00"]
    target_hours: int = 4
    session_duration: int = 60
    study_start: str = "10:00"
    study_end: str = "18:00"

class Event(BaseModel):
    name: str
    date: str  
    time: str  
    duration: int

class ChatRequest(BaseModel):
    message: str
    history: List[dict] = []

def refresh_schedule():
    if not state.profile or not db_topics:
        return []
    return generate_schedule(db_topics, db_events, state.profile)

# --- ENDPOINTS ---

@app.post("/update-profile")
def update_profile(profile: UserProfile):
    state.profile = profile
    return {"status": "success", "schedule": refresh_schedule()}

@app.post("/upload-syllabus")
async def upload_syllabus(file: UploadFile = File(...)):
    file_path = f"temp_{file.filename}"
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    global db_topics
    db_topics = parse_syllabus(file_path)
    os.remove(file_path)
    
    if not state.profile:
        state.profile = UserProfile(name="Student")
        
    return {"topics": db_topics, "schedule": refresh_schedule()}

@app.post("/add-event")
def add_event(event: Event):
    db_events.append(event)
    return {
        "status": "success", 
        "schedule": refresh_schedule(), 
        "agent_message": f"Added {event.name} on {event.date}!"
    }

@app.post("/chat")
async def chat(request: ChatRequest):
    if not state.profile:
        return {"reply": "Please upload a syllabus or set your profile first!"}

    # --- CRITICAL FIX: FORMAT EVENTS AS TEXT, NOT JSON-LIKE DICTS ---
    # This prevents curly braces {} from breaking the PromptTemplate
    if db_events:
        events_str = "\n".join([f"- {e.name} on {e.date} at {e.time} ({e.duration} mins)" for e in db_events])
    else:
        events_str = "No custom events yet."

    today_str = datetime.now().strftime("%A, %Y-%m-%d")
    
    context = f"""
    User Name: {state.profile.name}
    Current Date: {today_str}
    Study Window: {state.profile.study_start} to {state.profile.study_end}
    Existing Custom Events:
    {events_str}
    """

    try:
        # 1. Ask the Brain
        ai_response = analyze_user_message(request.message, context)
        
        response_payload = {"reply": ""}
        schedule_updated = False
        actions_taken = []

        # 2. Execute Tools
        if ai_response.tool_calls:
            for tool_call in ai_response.tool_calls:
                fname = tool_call["name"]
                args = tool_call["args"]
                print(f"🤖 Tool: {fname} | Args: {args}")

                if fname == "AddEventTool":
                    new_event = Event(
                        name=args['name'], 
                        date=args['date'], 
                        time=args['start_time'], 
                        duration=args['duration']
                    )
                    db_events.append(new_event)
                    actions_taken.append(f"Added {args['name']} on {args['date']}")
                    schedule_updated = True

                elif fname == "RemoveEventTool":
                    target_date = args['date']
                    target_time = args.get('start_time')
                    
                    initial_count = len(db_events)
                    if target_time:
                        db_events[:] = [e for e in db_events if not (e.date == target_date and e.time == target_time)]
                    else:
                        # Remove all events on that day if no specific time given
                        db_events[:] = [e for e in db_events if e.date != target_date]
                    
                    if len(db_events) < initial_count:
                        actions_taken.append(f"Cleared busy slots on {target_date}")
                        schedule_updated = True
                    else:
                        actions_taken.append(f"No events found to remove on {target_date}")

                elif fname == "UpdateProfileTool":
                    if args.get('study_start'): state.profile.study_start = args['study_start']
                    if args.get('study_end'): state.profile.study_end = args['study_end']
                    if args.get('session_duration'): state.profile.session_duration = args['session_duration']
                    actions_taken.append("Updated preferences")
                    schedule_updated = True

            if actions_taken:
                response_payload["reply"] = "✅ " + " & ".join(actions_taken) + "."
            else:
                response_payload["reply"] = "Processed."
        
        else:
            response_payload["reply"] = ai_response.content

        if schedule_updated:
            response_payload["new_schedule"] = refresh_schedule()

        return response_payload

    except Exception as e:
        print(f"❌ ERROR: {e}")
        return {"reply": f"My internal clock glitched. ({str(e)})"}