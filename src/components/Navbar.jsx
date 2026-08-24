import React from "react";
import { isSoundEnabled, toggleSound, playChime } from "../utils/audio";

export default function Navbar({
  view,
  setView,
  phase,
  setPhase,
  problem,
  secondsRemaining,
  userProfile,
  onOpenProfile,
  onOpenPerformance,
  onOpenAdmin,
  onFinishRound,
}) {
  const soundActive = isSoundEnabled();

  const handleToggleSound = () => {
    const newState = toggleSound();
    if (newState) {
      playChime("phase");
    }
  };

  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const timeFormatted = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  const isTimeCritical = secondsRemaining < 300;

  return (
    <header className="mainHeader">
      <div className="headerLeft">
        <div
          className="brandWrap"
          onClick={() => {
            if (view === "app") {
              if (window.confirm("Return to home screen? Current round progress is saved in draft.")) {
                setView("landing");
              }
            } else {
              setView("landing");
            }
          }}
        >
          <div className="brand">CLASSLINE</div>
          <div className="sub">Real-Time LLD Interview Platform</div>
        </div>

        {view === "app" && problem && (
          <div className="problemBadge">
            <span className="dotActive"></span>
            <b>{problem.title}</b>
            <span className="diffTag">{problem.difficulty}</span>
          </div>
        )}
      </div>

      {view === "app" && (
        <div className="headerCenter">
          <div className="phaseTimeline">
            <button
              className={`phasePill ${phase === 1 ? "active" : phase > 1 ? "done" : ""}`}
              onClick={() => setPhase(1)}
            >
              <span>1</span> Clarify & Scope
            </button>
            <button
              className={`phasePill ${phase === 2 ? "active" : phase > 2 ? "done" : ""}`}
              onClick={() => setPhase(2)}
            >
              <span>2</span> Entities & UML
            </button>
            <button
              className={`phasePill ${phase === 3 ? "active" : phase > 3 ? "done" : ""}`}
              onClick={() => setPhase(3)}
            >
              <span>3</span> Code & Tests
            </button>
            <button
              className={`phasePill ${phase === 4 ? "active" : phase > 4 ? "done" : ""}`}
              onClick={() => setPhase(4)}
            >
              <span>4</span> Stress & Submit
            </button>
          </div>
        </div>
      )}

      <div className="headerRight">
        {view === "app" && (
          <div className={`timerWidget ${isTimeCritical ? "urgent" : ""}`} title="45-Minute Interview Countdown Clock">
            <span className="timerIcon">⏱️</span>
            <span className="timerDigits">{timeFormatted}</span>
          </div>
        )}

        <button
          className="navUtilBtn"
          onClick={onOpenPerformance}
          title="View Past & Current Performance Analytics"
        >
          📊 Analytics
        </button>

        <button
          className="navUtilBtn"
          onClick={onOpenAdmin}
          title="Open Admin Problem Studio"
        >
          🛠️ Admin Studio
        </button>

        <button
          className="soundToggleBtn"
          onClick={handleToggleSound}
          title={soundActive ? "Mute audio chimes" : "Unmute audio chimes"}
        >
          {soundActive ? "🔊" : "🔇"}
        </button>

        <button className="profileBtn" onClick={onOpenProfile}>
          <span className="candidateAvatar">👨‍💻</span>
          <div className="candidateInfo">
            <span className="candidateName">{userProfile.name || "Candidate"}</span>
            <span className="candidateLevel">{userProfile.level || "SDE-2"}</span>
          </div>
        </button>

        {view === "app" && (
          <button className="finishBtn" onClick={onFinishRound} title="End round and begin 30-second grading debrief">
            End Round ⏹️
          </button>
        )}
      </div>
    </header>
  );
}
