from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from task_parser_llm import extract_tasks_llm
from github_service import create_issue, build_code_link, build_issues_link

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TextInput(BaseModel):
    text: str
    repo: str

@app.post("/process-text")
def process_text(data: TextInput):
    parsed = extract_tasks_llm(data.text)

    enriched_tasks = []

    for task in parsed["commands"]:
        issue_url = None
        code_url = build_code_link(data.repo, task["title"])

        if task["action"] == "create":
            issue_response = create_issue(data.repo, task)
            issue_url = issue_response.get("html_url")

        enriched_tasks.append({
            **task,
            "repo_url": data.repo,
            "issues_page_url": build_issues_link(data.repo),
            "issue_url": issue_url,
            "code_url": code_url
        })

    return {
        "summary": parsed["summary"],
        "commands": enriched_tasks,
        "issues_page_url": build_issues_link(data.repo)
    }