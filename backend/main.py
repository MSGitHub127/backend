from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
from dotenv import load_dotenv
import shutil
import os
import json

# Import modules
from parser import parse_syllabus
from scheduler import generate_schedule
from coach import analyze_user_message, generate_topic_advice # Ensure this matches your imports

load_dotenv() # Load API Key

app = FastAPI()

app.add_middleware(
    CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"],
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
    day: str = "Today"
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
    return {"status": "success", "schedule": refresh_schedule(), "agent_message": f"Added {event.name} at {event.time}!"}

@app.post("/chat")
async def chat(request: ChatRequest):
    if not state.profile:
        return {"reply": "Please upload a syllabus or set your profile first!"}

    context = f"""
    User: {state.profile.name}
    Study Window: {state.profile.study_start} to {state.profile.study_end}
    Existing Custom Events: {[e.name for e in db_events]}
    """

    try:
        # 1. AI Analysis
        ai_response = analyze_user_message(request.message, context)
        
        response_payload = {"reply": ""}
        schedule_updated = False

        # 2. Tool Execution
        if ai_response.tool_calls:
            for tool_call in ai_response.tool_calls:
                fname = tool_call["name"]
                args = tool_call["args"]

                print(f"🤖 Agent is calling tool: {fname} with args: {args}")

                if fname == "AddEventTool":
                    # --- INTELLIGENCE CHECK ---
                    # The Coach has already converted "5pm" to "17:00" in 'args'
                    new_event = Event(name=args['name'], time=args['start_time'], duration=args['duration'])
                    db_events.append(new_event)
                    
                    response_payload["reply"] = f"Done! I've blocked out {args['duration']} mins for '{args['name']}' starting at {args['start_time']}."
                    schedule_updated = True

                elif fname == "UpdateProfileTool":
                    if args.get('study_start'): state.profile.study_start = args['study_start']
                    if args.get('study_end'): state.profile.study_end = args['study_end']
                    if args.get('session_duration'): state.profile.session_duration = args['session_duration']
                    
                    response_payload["reply"] = "Preferences updated. Reshuffling your calendar..."
                    schedule_updated = True

                elif fname == "StudyGuidanceTool":
                    # (Keep advice logic here)
                    response_payload["reply"] = "Here is some advice on that topic..." # Simplify for brevity

        else:
            response_payload["reply"] = ai_response.content

        if schedule_updated:
            response_payload["new_schedule"] = refresh_schedule()

        return response_payload

    except Exception as e:
        print(f"❌ BACKEND ERROR: {e}")
        return {"reply": f"I tripped over a wire. (Error: {str(e)})"}