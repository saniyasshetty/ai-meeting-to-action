import os
import json
import requests
from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "").strip()
GROQ_URL = os.getenv("GROQ_API_URL", "").strip()
MODEL_NAME = "llama-3.3-70b-versatile"


def extract_tasks_llm(text: str):
    if not GROQ_API_KEY:
        raise ValueError("GROQ_API_KEY is missing. Add it in your .env file.")

    if not GROQ_URL:
        raise ValueError("GROQ_API_URL is missing. Add it in your .env file.")

    prompt = f"""
You are an engineering meeting assistant.

Read the meeting text and return ONLY valid JSON in this exact format:

{{
  "summary": [
    "short key point 1",
    "short key point 2"
  ],
  "commands": [
    {{
      "action": "create",
      "title": "short task title",
      "description": "clear task description",
      "priority": "high",
      "category": "frontend",
      "assignee": "Rahul",
      "progress": "In Progress"
    }}
  ]
}}

Rules:
1. Return ONLY JSON.
2. Summary must contain only short important key points.
3. Extract tasks even if the speech is natural or indirect.
4. Infer priority from meaning, not just keywords.
5. Category must be one of: frontend, backend, general.
6. If assignee is not clear, use "Unassigned".
7. action must be "create" or "delete".
8. progress must be "In Progress" for create and "Pending" for delete.

Meeting text:
{text}
"""

    response = requests.post(
        GROQ_URL,
        headers={
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json"
        },
        json={
            "model": MODEL_NAME,
            "messages": [
                {"role": "system", "content": "Return only valid JSON."},
                {"role": "user", "content": prompt}
            ],
            "temperature": 0
        },
        timeout=120
    )

    response.raise_for_status()
    data = response.json()
    content = data["choices"][0]["message"]["content"]

    return json.loads(content)