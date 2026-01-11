from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import PromptTemplate
from pydantic import BaseModel, Field
from typing import List
import PyPDF2
import os
import json
import re

# --- CONFIGURATION ---
# Use 1.5 Pro for better reasoning on "difficulty" and "time estimation"
MODEL_NAME = "gemini-2.5-pro" 

# Ensure API Key is loaded
if "GOOGLE_API_KEY" not in os.environ:
    # Fallback for local testing if env var isn't set
    os.environ["GOOGLE_API_KEY"] = "AIzaSyAPeXOKp90d0r30QbpBmhRLyr3HyYE-BE0"

# --- 1. DEFINE THE OUTPUT STRUCTURE ---
# This is the "Agentic" part. We define exactly what we want, 
# and the AI fills in the blanks based on its reasoning.
class SyllabusTask(BaseModel):
    topic: str = Field(description="The specific atomic sub-topic (e.g. 'Eigenvalues')")
    subject: str = Field(description="The broader subject this belongs to (e.g. 'Linear Algebra')")
    difficulty: str = Field(description="Easy, Medium, or Hard based on academic complexity")
    estimated_minutes: int = Field(description="Time required to study this topic based on complexity (30 to 120 mins)")
    rationale: str = Field(description="Brief reason for the time/difficulty assignment")

# Initialize the Brain
llm = ChatGoogleGenerativeAI(model=MODEL_NAME, temperature=0.1)

def clean_extracted_text(text):
    """
    Cleans PDF noise. 
    PDFs often have line breaks in the middle of sentences or headers/footers.
    """
    # Remove multiple newlines
    text = re.sub(r'\n+', '\n', text)
    # Remove page numbers (simple heuristic)
    text = re.sub(r'Page \d+', '', text)
    return text

def extract_text_from_pdf(pdf_path):
    """
    Extracts and sanitizes text.
    """
    try:
        with open(pdf_path, "rb") as file:
            reader = PyPDF2.PdfReader(file)
            text = ""
            for page in reader.pages:
                extracted = page.extract_text()
                if extracted:
                    text += extracted + "\n"
        
        return clean_extracted_text(text)
    except Exception as e:
        print(f"❌ Error reading PDF: {e}")
        return ""

def parse_syllabus(file_path):
    """
    Reads syllabus -> Explodes subtopics -> Estimates Time & Difficulty.
    """
    raw_text = extract_text_from_pdf(file_path)
    
    if not raw_text:
        return []

    print(f"📄 PDF Loaded. Text length: {len(raw_text)} chars. Analyzing complexity...")

    # --- THE AGENTIC PROMPT ---
    # We ask the AI to perform "Chain of Thought" reasoning regarding time and difficulty.
    template = """
    You are an expert Academic Curriculum Designer and Time Management Coach.
    
    YOUR TASK:
    1. Analyze the provided Syllabus Text.
    2. Identify specific subjects and their sub-topics.
    3. **BIFURCATE** (Split) lists separated by commas, semicolons, or bullets into ATOMIC tasks.
       - BAD: "Matrices, Determinants, and Eigenvalues" (Too big)
       - GOOD: 
         1. "Matrices" 
         2. "Determinants"
         3. "Eigenvalues"
    
    4. **ESTIMATE STUDY TIME (CRITICAL):**
       - Look at the complexity of the topic.
       - Simple definitions/intros = 30-45 mins.
       - Conceptual/Theory heavy = 60 mins.
       - Calculation/Deep Logic (e.g., Calculus, Thermodynamics) = 90-120 mins.
    
    5. **ASSIGN DIFFICULTY:**
       - Based on general academic consensus (Easy/Medium/Hard).

    RAW SYLLABUS TEXT:
    {text}
    
    OUTPUT FORMAT:
    Return a strictly valid JSON list of objects matching this structure:
    [
      {{
        "topic": "Atomic Topic Name",
        "subject": "Parent Subject",
        "difficulty": "Medium",
        "estimated_minutes": 60,
        "rationale": "Concepts like entropy require deep focus."
      }},
      ...
    ]
    
    Do not output markdown code blocks. Just the raw JSON string.
    """
    
    prompt = PromptTemplate.from_template(template)
    
    # We use a larger context window here
    chain = prompt | llm
    
    try:
        # Limit text to ~20k chars to prevent token limits (standard Gemini limit is high, but good practice)
        response = chain.invoke({"text": raw_text[:20000]}) 
        
        # Robust Cleaning of AI Response (Sometimes they wrap in ```json ... ```)
        clean_json = response.content.replace("```json", "").replace("```", "").strip()
        
        # Parse JSON
        parsed_data = json.loads(clean_json)
        
        # Validate/Sanitize Data (Ensure fields exist)
        final_topics = []
        for item in parsed_data:
            final_topics.append({
                "topic": item.get("topic", "Unknown Topic"),
                "subject": item.get("subject", "General"),
                "difficulty": item.get("difficulty", "Medium"),
                "estimated_minutes": int(item.get("estimated_minutes", 60)), # Ensure Integer
                "rationale": item.get("rationale", "")
            })
            
        print(f"✅ AI Identified {len(final_topics)} atomic study tasks.")
        
        # Debug: Show the first item to verify intelligence
        if final_topics:
            print(f"   Sample: {final_topics[0]['topic']} ({final_topics[0]['estimated_minutes']}m) - {final_topics[0]['difficulty']}")

        return final_topics
        
    except json.JSONDecodeError as e:
        print(f"❌ JSON Parse Error: The AI returned invalid JSON. \nResponse start: {response.content[:100]}...")
        return []
    except Exception as e:
        print(f"❌ General Error during parsing: {e}")
        return []

# --- TEST BLOCK (Optional: Run this file directly to test) ---
if __name__ == "__main__":
    # Create a dummy PDF for testing if one doesn't exist
    test_pdf = "syllabus.pdf" 
    if os.path.exists(test_pdf):
        topics = parse_syllabus(test_pdf)
        print(json.dumps(topics[:2], indent=2))
    else:
        print("ℹ️ No 'syllabus.pdf' found for testing.")