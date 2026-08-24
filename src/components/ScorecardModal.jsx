import React, { useState } from "react";
import Editor from "@monaco-editor/react";

export default function ScorecardModal({
  scorecard,
  problem,
  onClose,
  onStartNewRound,
}) {
  const [activeTab, setActiveTab] = useState("scorecard"); // "scorecard" | "reference" | "solution"

  const {
    totalScore = 0,
    maxScore = 100,
    verdictLabel = "Hire",
    verdictColor = "#65d6a0",
    breakdown = {},
  } = scorecard;

  return (
    <div className="modalOverlay" onClick={onClose}>
      <div className="modalCard scorecardModal" onClick={(e) => e.stopPropagation()}>
        <div className="modalHead">
          <div>
            <span className="eyebrow">FINAL INTERVIEW DEBRIEF</span>
            <h2>LLD Mock Interview Scorecard</h2>
            <p className="problemSubTitle">{problem.title} · {problem.targetRole}</p>
          </div>
          <button className="closeBtn" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Navigation Tabs inside Modal */}
        <div className="modalTabs">
          <button
            className={`modalTab ${activeTab === "scorecard" ? "active" : ""}`}
            onClick={() => setActiveTab("scorecard")}
          >
            📊 Detailed Scorecard & Feedback
          </button>
          <button
            className={`modalTab ${activeTab === "reference" ? "active" : ""}`}
            onClick={() => setActiveTab("reference")}
          >
            🏛️ Reference Architecture & Patterns
          </button>
          <button
            className={`modalTab ${activeTab === "solution" ? "active" : ""}`}
            onClick={() => setActiveTab("solution")}
          >
            💻 Reference Solution Code
          </button>
        </div>

        <div className="scorecardBody">
          {/* Tab 1: Detailed Scorecard */}
          {activeTab === "scorecard" && (
            <div>
              {/* Top Hero Banner with Verdict */}
              <div className="verdictBanner" style={{ borderColor: verdictColor }}>
                <div className="verdictLeft">
                  <span className="verdictKicker">HIRING COMMITTEE DECISION</span>
                  <h1 style={{ color: verdictColor }}>{verdictLabel}</h1>
                  <p>
                    {totalScore >= 85
                      ? "Exceptional performance across problem scoping, domain modeling, design patterns, and edge-case handling. Ready for top-tier tech rounds."
                      : totalScore >= 70
                      ? "Solid performance meeting the core interview bar. Minor improvements needed on edge-case concurrency or pattern abstractions."
                      : totalScore >= 55
                      ? "Demonstrated good baseline understanding, but needs tighter object relationships, method distribution, or thread-safety."
                      : "Needs more practice on class ownership, design patterns, and clarifying questions before coding."}
                  </p>
                </div>
                <div className="verdictScore">
                  <span className="bigScore" style={{ color: verdictColor }}>
                    {totalScore}
                  </span>
                  <span className="maxScore">/ {maxScore}</span>
                </div>
              </div>

              {/* 4 Pillars Breakdown */}
              <div className="pillarsGrid">
                {/* 1. Clarification & Scoping */}
                <div className="pillarCard">
                  <div className="pillarHead">
                    <b>1. Clarification & Scoping</b>
                    <span className="pillarScore">
                      {breakdown.clarification?.score || 0} / 25
                    </span>
                  </div>
                  <div className="progressBar">
                    <div
                      className="progressFill"
                      style={{
                        width: `${((breakdown.clarification?.score || 0) / 25) * 100}%`,
                      }}
                    />
                  </div>
                  <ul className="feedbackList">
                    {(breakdown.clarification?.feedback || []).map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>

                {/* 2. Domain Modeling & OOP */}
                <div className="pillarCard">
                  <div className="pillarHead">
                    <b>2. Domain Modeling & OOP</b>
                    <span className="pillarScore">
                      {breakdown.modeling?.score || 0} / 25
                    </span>
                  </div>
                  <div className="progressBar">
                    <div
                      className="progressFill"
                      style={{
                        width: `${((breakdown.modeling?.score || 0) / 25) * 100}%`,
                      }}
                    />
                  </div>
                  <ul className="feedbackList">
                    {(breakdown.modeling?.feedback || []).map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>

                {/* 3. Coding & Design Patterns */}
                <div className="pillarCard">
                  <div className="pillarHead">
                    <b>3. Coding & Design Patterns</b>
                    <span className="pillarScore">
                      {breakdown.coding?.score || 0} / 25
                    </span>
                  </div>
                  <div className="progressBar">
                    <div
                      className="progressFill"
                      style={{
                        width: `${((breakdown.coding?.score || 0) / 25) * 100}%`,
                      }}
                    />
                  </div>
                  <ul className="feedbackList">
                    {(breakdown.coding?.feedback || []).map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>

                {/* 4. Concurrency & Robustness */}
                <div className="pillarCard">
                  <div className="pillarHead">
                    <b>4. Concurrency & Robustness</b>
                    <span className="pillarScore">
                      {breakdown.robustness?.score || 0} / 25
                    </span>
                  </div>
                  <div className="progressBar">
                    <div
                      className="progressFill"
                      style={{
                        width: `${((breakdown.robustness?.score || 0) / 25) * 100}%`,
                      }}
                    />
                  </div>
                  <ul className="feedbackList">
                    {(breakdown.robustness?.feedback || []).map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Reference Architecture & Patterns */}
          {activeTab === "reference" && (
            <div className="referenceTabContent">
              <div className="panel" style={{ marginBottom: "16px" }}>
                <span className="sectionKicker">DESIGN PATTERNS APPLIED</span>
                <h2>Architectural Rationale</h2>
                <pre className="patternText">
                  {problem.referenceSolution?.patternsExplanation ||
                    "Design patterns decouple business logic from variations in policies and integrations."}
                </pre>
              </div>

              <div className="panel">
                <span className="sectionKicker">RUBRIC CHECKLIST</span>
                <h2>What Top Tech Companies Look For in This Problem</h2>
                <div className="rubricChecks">
                  <div>
                    <b>Required Abstractions:</b>
                    <div className="chips">
                      {problem.rubric.requiredEntities.map((e) => (
                        <span key={e}>{e}</span>
                      ))}
                    </div>
                  </div>
                  <div style={{ marginTop: "12px" }}>
                    <b>Key Relationships:</b>
                    <ul>
                      {problem.rubric.requiredRelationships.map((r, i) => (
                        <li key={i}>
                          <code>{r.from}</code> {r.type} <code>{r.to}</code>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Complete Reference Solution Code */}
          {activeTab === "solution" && (
            <div className="solutionTabContent">
              <div className="editorToolbar" style={{ marginBottom: "8px" }}>
                <span className="sectionKicker">CANONICAL IMPLEMENTATION (JAVA)</span>
              </div>
              <div className="monacoWrapper" style={{ border: "1px solid #203530", borderRadius: "6px" }}>
                <Editor
                  height="420px"
                  theme="vs-dark"
                  language="java"
                  value={problem.starters?.java || "// Reference implementation"}
                  options={{
                    readOnly: true,
                    fontSize: 13,
                    minimap: { enabled: false },
                    automaticLayout: true,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="scorecardFooter">
          <button className="ghostBtn" onClick={onClose}>
            Review My Solution
          </button>
          <button
            className="primaryCta large"
            onClick={() => {
              onClose();
              onStartNewRound();
            }}
          >
            Start Another 45-Min Mock Round →
          </button>
        </div>
      </div>
    </div>
  );
}
