📘 PrepIn: The Autonomous Academic Architect
![alt text](https://img.shields.io/badge/Status-Active_Development-success)

![alt text](https://img.shields.io/badge/Stack-MERN_%2B_FastAPI-blue)

![alt text](https://img.shields.io/badge/AI-Agentic_Workflow-purple)

![alt text](https://img.shields.io/badge/License-MIT-orange)

Stop Planning. Start Studying.

PrepIn is an Agentic AI ecosystem that bridges the gap between chaotic academic requirements and human biological constraints. Unlike standard calendars that are static and rigid, PrepIn is dynamic—it "negotiates" with your life, handles syllabus ingestion via LLMs, and uses deterministic algorithms to ensure you never have a 25-hour day.

🚀 Key Features
⚛️ Atomic Decomposition: Ingests dense PDF syllabi and breaks them down into "digestible" atomic study tasks (45-120 mins) based on academic difficulty.
🧬 Biologically-Aware Scheduling: The only scheduler that prioritizes your circadian rhythm—respecting sleep, meal times, and energy peaks before assigning work.
🤖 Conversational Negotiation: A natural language "Coach" that allows you to reschedule events, undo actions, or ask for pedagogical advice (e.g., "I'm free on Sunday," or "Undo that break").
💎 Cyber-Glassmorphism UI: A premium, dark-themed dashboard designed for deep work focus, featuring visual cues for different event types (Study, Meals, Social).

🏗️ System Architecture
PrepIn follows a Hybrid Intelligence model. We leverage Generative AI for unstructured data reasoning and Deterministic Logic for structured constraints.
code
Mermaid
graph TD
    User[User / Client] <-->|HTTP / JSON| Frontend[React + Tailwind UI]
    Frontend <-->|REST API| Backend[FastAPI Server]
    
    subgraph "The Brain (Backend)"
        Backend --> Router[Agent Router (LangChain)]
        Router -->|Tool Call| Scheduler[Deterministic Scheduler Algo]
        Router -->|Tool Call| Parser[Syllabus Parser (PDF)]
        Router -->|Tool Call| Advisor[Academic Advisor]
        
        Scheduler --> Database[(In-Memory State)]
        Parser --> Database
    end
    
    subgraph "External Intelligence"
        Router <-->|API| LLM[Google Gemini 1.5 Pro]
    end


Core Design Principles
Tool-Use Pattern: The AI does not hallucinate schedules. It calls strict Python functions (AddEventTool, RemoveEventTool) to modify state, while a deterministic algorithm rebuilds the calendar.
Gap-Filling Algorithm: The scheduler identifies "Open Intervals" in a user's day (gaps between sleep and meals) and injects study blocks based on priority.

🛠️ Tech Stack
Backend (The Core)
Dependency	Purpose
FastAPI	High-performance, asynchronous Python web framework.
LangChain	Framework for developing applications powered by language models.
Gemini 2.5 Pro	LLM with 2M context window for deep syllabus analysis and reasoning.
Pydantic	Strict data validation and settings management.
PyPDF2	Library for extracting raw text from academic PDF syllabi.


Frontend (The Interface)
Dependency	Purpose
React (Vite)	Component-based UI library for speed and modularity.
Tailwind CSS	Utility-first framework for custom "Cyber" styling.
FullCalendar	Robust JavaScript calendar engine (Customized CSS).
Lucide React	Modern, consistent icon set.
Axios	Promise-based HTTP client for API communication.


🏃 Execution Guide
1. Prerequisites
Python 3.10+
Node.js 18+
Google Gemini API Key
2. Backend Setup
Navigate to the backend directory and initialize your environment.
code
Bash
cd backend

# Create Virtual Environment
python -m venv venv

# Activate (Windows)
.\venv\Scripts\activate 
# Activate (Mac/Linux)
source venv/bin/activate

# Install Dependencies
pip install -r requirements.txt
Configuration:
Create a .env file in the backend/ directory:
code
Env
GOOGLE_API_KEY=your_gemini_api_key_here
Run Server:
code
Bash
uvicorn main:app --reload --port 8000

3. Frontend Setup
Open a new terminal.
code
Bash
cd prepln-frontend

# Install Dependencies
npm install

# Run Development Server
npm run dev


🧠 Services & Logic Breakdown

📄 Parser Utility (parser.py)
Solves the problem of "What do I study?"
Logic: Extracts raw strings from PDF pages. Gemini performs semantic analysis to explode complex units into comma-separated subtopics.
Time Estimation:
Low Complexity: ~45 mins
Medium Complexity: ~90 mins
High Complexity: ~120 mins

📅 Scheduler Utility (scheduler.py)
The logic engine that ensures no two events collide.
Walls: First, creates "Walls" for Sleep, Breakfast, Lunch, and Dinner.
Custom Events: Overlays user-defined events (e.g., "Dentist at 4 PM").
Injection: Iterates through the remaining free time slots and fits study topics from the queue until the daily target hours are met.

🗣️ Coach Utility (coach.py)
The "Translator" between human speech and machine actions.
Time Translation: Converts "After 5pm" → 17:00.
Date Awareness: Converts "Next Monday" → YYYY-MM-DD.
Tool Calling: If a user says "I'm free on Sunday," the coach calls RemoveEventTool(date="Sunday"), triggering a schedule refresh.

🛣️ API Routes
Agentic Chat Routes
POST /chat: The main interaction point. Processes natural language, executes tools (Add/Remove Event), and returns the updated schedule.
POST /upload-syllabus: Accepts binary PDF data. Triggers the ParserService.
POST /update-profile: Calibrates the user's biological constraints (Sleep/Wake/Meals).

Calendar Data
POST /add-event: Quick endpoint for adding events via UI buttons.

📂 Project Structure
code
Text
PrepIn/
├── backend/
│   ├── venv/               # Virtual Environment
│   ├── main.py             # FastAPI Entry Point & Routes
│   ├── coach.py            # AI Agent & Prompt Logic
│   ├── parser.py           # PDF Processing Service
│   ├── scheduler.py        # Deterministic Scheduling Algo
│   ├── .env                # Secrets
│   └── requirements.txt    # Python Dependencies
└── prepln-frontend/
    ├── src/
    │   ├── components/     
    │   │   ├── Dashboard.jsx   # Main Workspace
    │   │   ├── Setup.jsx       # Onboarding
    │   │   └── LandingPage.jsx # Hero
    │   ├── App.jsx         # Routing
    │   └── index.css       # Tailwind & Calendar Overrides
    ├── package.json
    └── vite.config.js

🤝 Contributing
Fork the Project
Create your Feature Branch (git checkout -b feature/AmazingFeature)
Commit your Changes (git commit -m 'Add some AmazingFeature')
Push to the Branch (git push origin feature/AmazingFeature)
Open a Pull Request

📄 License
Distributed under the MIT License. See LICENSE for more information.