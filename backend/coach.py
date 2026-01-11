from langchain_google_genai import ChatGoogleGenerativeAI
from pydantic import BaseModel, Field
from langchain_core.prompts import ChatPromptTemplate
from typing import Optional
from datetime import datetime
import os

# --- CONFIGURATION ---
MODEL_NAME = "gemini-2.5-pro"
# Key is loaded via main.py/dotenv

# --- 1. DEFINE TOOLS ---

class AddEventTool(BaseModel):
    """
    Adds a busy block (Break, Class, Chores).
    CRITICAL: If user says "13th and 14th", call this tool TWICE (once for each date).
    """
    name: str = Field(description="Name of event (e.g. 'Busy', 'Dentist')")
    date: str = Field(description="Date in 'YYYY-MM-DD' format. Calculate based on current year 2026.")
    start_time: str = Field(description="Start time in 'HH:MM' 24-hour format.")
    duration: int = Field(description="Duration in minutes.")

class RemoveEventTool(BaseModel):
    """
    Use this if the user says "I am free now", "Cancel that meeting", or "Undo".
    This frees up the time slot for studying.
    """
    date: str = Field(description="Date of the event to remove (YYYY-MM-DD)")
    start_time: Optional[str] = Field(None, description="Start time of event to remove (optional)")

class UpdateProfileTool(BaseModel):
    """Updates general preferences (Wake time, etc)."""
    study_start: Optional[str] = Field(None)
    study_end: Optional[str] = Field(None)
    session_duration: Optional[int] = Field(None)

class StudyGuidanceTool(BaseModel):
    """Advice on specific topics."""
    topic_name: str = Field(description="Topic name")
    specific_question: str = Field(description="User question")

# Bind Tools
llm = ChatGoogleGenerativeAI(model=MODEL_NAME, temperature=0.1)
tools = [AddEventTool, RemoveEventTool, UpdateProfileTool, StudyGuidanceTool]
llm_with_tools = llm.bind_tools(tools)

# --- 2. ROUTER ---

def analyze_user_message(user_message, current_state_context):
    # We give the AI the current date so it knows what "Tomorrow" or "13th Jan" means relative to today.
    now_str = datetime.now().strftime("%A, %Y-%m-%d")
    
    system_prompt = f"""
    You are 'PrepIn', a smart Scheduling Agent.
    
    TODAY IS: {now_str}
    
    USER CONTEXT:
    {current_state_context}

    INSTRUCTIONS:
    1. **Dates:** Always convert relative dates (e.g. "13th Jan", "Tomorrow") to strict 'YYYY-MM-DD'.
    2. **Multiple Days:** If user says "13th and 14th", you MUST output TWO separate tool calls.
    3. **Removals:** If user says "I'm actually free" or "Cancel break", use 'RemoveEventTool'.
    4. **Times:** Convert to 24h format (5pm -> 17:00).
    """
    
    prompt = ChatPromptTemplate.from_messages([
        ("system", system_prompt),
        ("human", "{input}"),
    ])
    
    chain = prompt | llm_with_tools
    return chain.invoke({"input": user_message})

# (Keep generate_topic_advice same as before)
def generate_topic_advice(topic_name, topic_metadata, specific_question):
    # ... (Same as previous code) ...
    pass