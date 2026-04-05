import React, { useState } from "react";

export default function LiveRecorder() {
  const [spokenText, setSpokenText] = useState("");
  const [tasks, setTasks] = useState([]);
  const [summaryPoints, setSummaryPoints] = useState([]);
  const [repoUrl, setRepoUrl] = useState("");
  const [issuesPageUrl, setIssuesPageUrl] = useState("");
  const [isListening, setIsListening] = useState(false);

  const startListening = () => {
    if (!repoUrl) {
      alert("Please enter GitHub repository URL first.");
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListening(true);
    recognition.start();

    const stopTimer = setTimeout(() => {
      try {
        recognition.stop();
      } catch (e) {
        console.log("Recognition already stopped");
      }
    }, 10000);

    recognition.onresult = async (event) => {
      clearTimeout(stopTimer);

      const text = event.results[0][0].transcript;
      setSpokenText(text);

      try {
        const response = await fetch("http://127.0.0.1:8000/process-text", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            text,
            repo: repoUrl
          })
        });

        const data = await response.json();

        const filteredTasks = (data.commands || []).filter(
          (task) => task.action !== "delete"
        );

        setTasks((prev) => {
          const combined = [...prev, ...filteredTasks];

          const uniqueTasks = combined.filter(
            (task, index, self) =>
              index ===
              self.findIndex(
                (t) =>
                  t.title === task.title &&
                  t.description === task.description
              )
          );

          return uniqueTasks;
        });

        setSummaryPoints((prev) => {
          const combined = [...prev, ...(data.summary || [])];

          const uniqueSummary = combined.filter(
            (point, index, self) => self.indexOf(point) === index
          );

          return uniqueSummary;
        });

        setIssuesPageUrl(data.issues_page_url || "");
      } catch (error) {
        console.error(error);
        alert("Could not connect to backend.");
      } finally {
        setIsListening(false);
      }
    };

    recognition.onerror = () => {
      clearTimeout(stopTimer);
      setIsListening(false);
      alert("Mic error occurred.");
    };

    recognition.onend = () => {
      clearTimeout(stopTimer);
      setIsListening(false);
    };
  };

  const clearMeeting = () => {
    setSpokenText("");
    setTasks([]);
    setSummaryPoints([]);
    setIssuesPageUrl("");
  };

  const getPriorityClass = (priority) => {
    if (priority === "high") return "pill-high";
    if (priority === "medium") return "pill-medium";
    return "pill-low";
  };

  return (
    <div className="dashboard-sections">
      <section className="top-panels">
        <div className="glass-panel live-panel">
          <div className="panel-head">
            <div>
              <p className="panel-label">Repository Input</p>
              <h3 className="panel-title">Project GitHub Repo</h3>
            </div>

            <div className="status-wrap">
              <span
                className={`status-dot ${isListening ? "status-live" : ""}`}
              ></span>
              <span>{isListening ? "Listening" : "Ready"}</span>
            </div>
          </div>

          <input
            type="text"
            className="repo-input"
            placeholder="https://github.com/username/repository"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
          />

          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <button
              className={`record-btn ${isListening ? "recording" : ""}`}
              onClick={startListening}
            >
              {isListening ? "🎙 Listening..." : "🎤 Start Meeting"}
            </button>

            <button
              className="record-btn"
              onClick={clearMeeting}
              style={{
                background: "linear-gradient(135deg, #374151, #1f2937)"
              }}
            >
              Clear Meeting
            </button>
          </div>

          {issuesPageUrl && (
            <div className="main-link-wrap">
              <a
                href={issuesPageUrl}
                target="_blank"
                rel="noreferrer"
                className="main-issues-btn"
              >
                Open GitHub Issues
              </a>
            </div>
          )}

          <div className="transcript-card">
            <p className="small-label">Latest Recognized Speech</p>
            <p className="transcript-text">
              {spokenText || "No speech captured yet"}
            </p>
          </div>
        </div>

        <div className="glass-panel summary-panel">
          <p className="panel-label">Summary</p>
          <h3 className="panel-title">Key Points</h3>

          {summaryPoints.length === 0 ? (
            <p className="empty-text">No summary yet</p>
          ) : (
            <ul className="summary-list">
              {summaryPoints.map((point, index) => (
                <li key={index}>{point}</li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="glass-panel task-section">
        <div className="task-section-head">
          <div>
            <p className="panel-label">Detected Tasks</p>
            <h3 className="panel-title">Action Items</h3>
          </div>
          <div className="task-counter">{tasks.length} Tasks</div>
        </div>

        {tasks.length === 0 ? (
          <div className="empty-task-card">No tasks detected yet</div>
        ) : (
          <div className="task-grid">
            {tasks.map((task, index) => (
              <div className="task-card-premium" key={index}>
                <div className="task-card-top">
                  <span
                    className={`priority-pill ${getPriorityClass(
                      task.priority
                    )}`}
                  >
                    {task.priority || "normal"}
                  </span>
                  <span className="action-chip">{task.action}</span>
                </div>

                <h4 className="task-heading">{task.title}</h4>

                <div className="task-info-block">
                  <span className="small-label">Description</span>
                  <p>{task.description}</p>
                </div>

                <div className="meta-row">
                  <div className="meta-card">
                    <span className="small-label">Category</span>
                    <p>{task.category}</p>
                  </div>

                  <div className="meta-card">
                    <span className="small-label">Progress</span>
                    <p>{task.progress}</p>
                  </div>

                  <div className="meta-card">
                    <span className="small-label">Assignee</span>
                    <p>{task.assignee || "Unassigned"}</p>
                  </div>
                </div>

                <div className="task-links">
                  {task.issue_url && (
                    <a href={task.issue_url} target="_blank" rel="noreferrer">
                      Open Issue
                    </a>
                  )}

                  {task.code_url && (
                    <a href={task.code_url} target="_blank" rel="noreferrer">
                      Open Code
                    </a>
                  )}
                </div>

                <div className="progress-bar">
                  <div
                    className={`progress-fill ${getPriorityClass(
                      task.priority
                    )}`}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}