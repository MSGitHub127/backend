from langchain_google_genai import ChatGoogleGenerativeAI
from pydantic import BaseModel, Field
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.utils.function_calling import convert_to_openai_function
from typing import Optional
from datetime import datetime

# --- CONFIGURATION ---
MODEL_NAME = "gemini-2.5-pro" 
# Key is loaded from main.py or env

# --- 1. DEFINE THE TOOLS ---

class AddEventTool(BaseModel):
    """
    Call this when the user wants to add a break, party, chore, or fixed event.
    """
    name: str = Field(description="Name of the event (e.g. 'Break', 'Gym', 'Dinner')")
    start_time: str = Field(description="Start time in strictly 'HH:MM' 24-hour format (e.g. '17:00' for 5pm).")
    duration: int = Field(description="Duration in minutes. (e.g. 60 for 1 hour)")

class UpdateProfileTool(BaseModel):
    """Updates user study preferences."""
    study_start: Optional[str] = Field(None, description="New start time HH:MM")
    study_end: Optional[str] = Field(None, description="New end time HH:MM")
    session_duration: Optional[int] = Field(None, description="Length of one study block in minutes")

class StudyGuidanceTool(BaseModel):
    """For advice on HOW to study a topic."""
    topic_name: str = Field(description="The topic name")
    specific_question: str = Field(description="The user's question")

# Initialize LLM
llm = ChatGoogleGenerativeAI(model=MODEL_NAME, temperature=0.1)
tools = [AddEventTool, UpdateProfileTool, StudyGuidanceTool]
llm_with_tools = llm.bind_tools(tools)

# --- 2. THE SMART ROUTER ---

def analyze_user_message(user_message, current_state_context):
    """
    Analyzes intent and ensures strict time formatting.
    """
    # Get current time for the AI to understand "now" or "in 1 hour"
    now = datetime.now().strftime("%H:%M")
    
    system_prompt = f"""
    You are 'PrepIn', an autonomous Scheduling Agent.
    
    CURRENT TIME: {now}
    USER CONTEXT:
    {current_state_context}

    YOUR GOAL:
    Translate natural language user requests into specific TOOL CALLS.

    RULES FOR TIME:
    1. Convert ALL times to **24-Hour Format** (HH:MM).
       - "5pm" -> "17:00"
       - "8 in the morning" -> "08:00"
       - "After 5pm" -> "17:00" (Assume the start is the mentioned time).
    2. If duration is vague ("a bit", "short break"), assume 15 minutes.
    3. If duration is "an hour", use 60.

    EXAMPLES:
    - User: "I want a 1 hour break after 5pm"
      -> Call AddEventTool(name="Break", start_time="17:00", duration=60)
    
    - User: "I'm tired, give me 30 mins off now"
      -> (If current time is 14:00) -> Call AddEventTool(name="Rest", start_time="14:00", duration=30)

    If no tool is needed, just reply as a helpful coach.
    """
    
    prompt = ChatPromptTemplate.from_messages([
        ("system", system_prompt),
        ("human", "{input}"),
    ])
    
    chain = prompt | llm_with_tools
    return chain.invoke({"input": user_message})

# --- 3. ADVISOR (Unchanged) ---
from langchain_core.output_parsers import StrOutputParser

def generate_topic_advice(topic_name, topic_metadata, specific_question):
    advisor_llm = ChatGoogleGenerativeAI(model=MODEL_NAME, temperature=0.4)
    # ... (Keep previous logic for advice) ...
    return "Advice logic here" # Placeholder to keep file short, use previous version's logic