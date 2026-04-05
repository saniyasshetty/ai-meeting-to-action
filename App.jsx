import React from "react";
import LiveRecorder from "./components/LiveRecorder";
import "./styles.css";

function App() {
  return (
    <div className="netflix-app">
      <aside className="sidebar">
        <div className="logo-block">
          <h1 className="logo-text">MEET2TASK</h1>
          <p className="logo-subtext">Meeting Intelligence</p>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-item active">Dashboard</div>
          <div className="nav-item">Live Meeting</div>
          <div className="nav-item">Tasks</div>
          <div className="nav-item">Summary</div>
        </nav>
      </aside>

      <main className="main-content">
        <section className="hero-section">
          <div className="hero-overlay"></div>
          <div className="hero-content">
            <p className="hero-tag">AI WORKFLOW AUTOMATION</p>
            <h2 className="hero-title">Turn live meetings into actionable engineering work</h2>
            <p className="hero-description">
              Capture voice, extract tasks, assign priority, and push work into GitHub automatically.
            </p>
          </div>
        </section>

        <LiveRecorder />
      </main>
    </div>
  );
}

export default App;