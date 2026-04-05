import os
import requests
import urllib.parse
from dotenv import load_dotenv

load_dotenv()

GITHUB_TOKEN = os.getenv("GITHUB_TOKEN", "").strip()


def create_issue(repo, task):
    owner, repo_name = repo.replace(
        "https://github.com/",
        ""
    ).split("/")

    url = f"https://api.github.com/repos/{owner}/{repo_name}/issues"

    data = {
        "title": task["title"],
        "body": f"""
Description: {task['description']}
Priority: {task['priority']}
Category: {task['category']}
Assignee: {task['assignee']}
Progress: {task['progress']}
"""
    }

    headers = {
        "Authorization": f"Bearer {GITHUB_TOKEN}",
        "Accept": "application/vnd.github+json"
    }

    if not GITHUB_TOKEN:
        raise ValueError("GITHUB_TOKEN is missing. Add it in your .env file.")

    print("Token prefix:", GITHUB_TOKEN[:12])
    response = requests.post(url, json=data, headers=headers)

    print("GitHub Status:", response.status_code)
    print(response.text)

    return response.json()


def build_code_link(repo, task_title):
    # Always open repository source code
    return f"{repo}/tree/main"


def build_issues_link(repo):
    return f"{repo}/issues"