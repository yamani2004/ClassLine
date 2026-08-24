import React, { useState } from "react";
import { playChime } from "../../utils/audio";

export default function Phase1Clarification({
  problem,
  chatMessages,
  setChatMessages,
  requirements,
  setRequirements,
  assumptions,
  setAssumptions,
  onProceed,
}) {
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [newReqText, setNewReqText] = useState("");
  const [newReqType, setNewReqType] = useState("functional");

  // Handle asking a clarification question
  const askQuestion = (questionText, answerText = null) => {
    if (!questionText.trim()) return;

    // Add candidate message
    const candidateMsg = {
      id: crypto.randomUUID(),
      sender: "candidate",
      text: questionText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setChatMessages((prev) => [...prev, candidateMsg]);
    setInputText("");
    setIsTyping(true);

    // If predefined answer exists, use it, else generate smart contextual answer
    let reply = answerText;
    if (!reply) {
      const match = problem.clarificationQA.find(
        (qa) =>
          qa.q.toLowerCase().includes(questionText.toLowerCase()) ||
          questionText.toLowerCase().includes(qa.q.toLowerCase())
      );
      if (match) {
        reply = match.a;
      } else {
        reply = `That's a very good question to clarify. For this round, let's keep it scoped such that ${problem.title} supports standard production scale, thread safety, and clean separation of concerns. You can document that as an assumption.`;
      }
    }

    setTimeout(() => {
      setIsTyping(false);
      setChatMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          sender: "interviewer",
          text: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
      playChime("phase");
    }, 600);
  };

  const addRequirement = () => {
    if (!newReqText.trim()) return;
    setRequirements((prev) => [
      ...prev,
      { id: crypto.randomUUID(), text: newReqText.trim(), type: newReqType },
    ]);
    setNewReqText("");
  };

  const removeRequirement = (id) => {
    setRequirements((prev) => prev.filter((r) => r.id !== id));
  };

  const candidateQuestionsCount = chatMessages.filter(
    (m) => m.sender === "candidate"
  ).length;

  return (
    <div className="phase1Container">
      {/* Top Interview Brief Banner */}
      <section className="interviewerBanner panel">
        <div className="interviewerInfo">
          <div className="interviewerAvatar">{problem.interviewer.avatar}</div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <b>{problem.interviewer.name}</b>
              <span className="badge">{problem.interviewer.title} · {problem.interviewer.company}</span>
            </div>
            <p className="interviewerQuote">"{problem.interviewer.openingMessage}"</p>
          </div>
        </div>
      </section>

      {/* Main Grid: Problem Brief & Chat on Left, Requirements & Assumptions on Right */}
      <div className="phase1Grid">
        {/* Left Column: Problem Brief & Clarification Chat */}
        <div className="chatCol">
          <section className="panel briefPanel">
            <span className="sectionKicker">PROBLEM STATEMENT</span>
            <h2>{problem.title}</h2>
            <p className="briefText">{problem.brief}</p>
          </section>

          <section className="panel chatPanel">
            <div className="panelHead">
              <div>
                <span className="sectionKicker">INTERACTIVE DIALOGUE</span>
                <h2>Clarify Requirements with Interviewer</h2>
                <p>Ask clarifying questions to uncover scale, boundaries, and edge constraints.</p>
              </div>
              <span className="clarifyCounter">
                {candidateQuestionsCount} question{candidateQuestionsCount === 1 ? "" : "s"} asked
              </span>
            </div>

            {/* Quick Suggestion Prompts */}
            <div className="suggestedPrompts">
              <span className="promptLabel">Suggested clarifications:</span>
              <div className="promptChips">
                {problem.clarificationQA.map((qa, idx) => {
                  const alreadyAsked = chatMessages.some((m) => m.text === qa.q);
                  return (
                    <button
                      key={idx}
                      className={`promptChip ${alreadyAsked ? "asked" : ""}`}
                      onClick={() => !alreadyAsked && askQuestion(qa.q, qa.a)}
                      disabled={alreadyAsked}
                    >
                      {alreadyAsked ? "✓ " : "+ "}
                      {qa.q}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chat Transcript Window */}
            <div className="chatStream">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`chatBubble ${msg.sender === "candidate" ? "candidate" : "interviewer"}`}
                >
                  <div className="bubbleHead">
                    <b>{msg.sender === "candidate" ? "You (Candidate)" : problem.interviewer.name}</b>
                    <span className="bubbleTime">{msg.timestamp}</span>
                  </div>
                  <div className="bubbleText">{msg.text}</div>
                </div>
              ))}
              {isTyping && (
                <div className="chatBubble interviewer typing">
                  <span>{problem.interviewer.name} is typing...</span>
                </div>
              )}
            </div>

            {/* Chat Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                askQuestion(inputText);
              }}
              className="chatInputBar"
            >
              <input
                type="text"
                placeholder="Ask the interviewer a custom question (e.g. concurrency, throughput, scope)..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
              <button type="submit" className="primaryCta" disabled={!inputText.trim()}>
                Ask →
              </button>
            </form>
          </section>
        </div>

        {/* Right Column: Requirements Ledger & Assumptions */}
        <div className="ledgerCol">
          <section className="panel reqPanel">
            <div className="panelHead">
              <div>
                <span className="sectionKicker">REQUIREMENTS LEDGER</span>
                <h2>System Scope & Contracts</h2>
                <p>Pin down functional & non-functional requirements.</p>
              </div>
            </div>

            <div className="reqInputRow">
              <select
                value={newReqType}
                onChange={(e) => setNewReqType(e.target.value)}
                className="reqTypeSelect"
              >
                <option value="functional">Functional</option>
                <option value="nonFunctional">Non-Functional</option>
              </select>
              <input
                type="text"
                placeholder="Add a requirement (e.g. Thread-safe spot allocation)..."
                value={newReqText}
                onChange={(e) => setNewReqText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addRequirement())}
              />
              <button className="primaryCta small" onClick={addRequirement}>
                + Add
              </button>
            </div>

            <div className="reqList">
              {requirements.map((req) => (
                <div key={req.id} className="reqItem">
                  <span className={`badge ${req.type === "functional" ? "good" : "warn"}`}>
                    {req.type === "functional" ? "Functional" : "Non-Functional"}
                  </span>
                  <span className="reqContent">{req.text}</span>
                  <button
                    className="iconBtn"
                    onClick={() => removeRequirement(req.id)}
                    title="Remove requirement"
                  >
                    ×
                  </button>
                </div>
              ))}
              {requirements.length === 0 && (
                <div className="emptySmall">
                  No requirements captured yet. Add key functional and non-functional requirements.
                </div>
              )}
            </div>
          </section>

          <section className="panel assumptionsPanel">
            <span className="sectionKicker">SCOPE BOUNDARIES</span>
            <h2>Assumptions & Constraints</h2>
            <p>Document assumptions made during the discussion to avoid scope explosion.</p>
            <textarea
              rows={4}
              value={assumptions}
              onChange={(e) => setAssumptions(e.target.value)}
              placeholder="e.g., We assume payment processing is done via a 3rd party interface. Single-node in-memory concurrency first..."
            />
          </section>

          <section className="panel nextStepPanel">
            <div className="nextStepCard">
              <div>
                <h3>Ready to design classes?</h3>
                <p>
                  {candidateQuestionsCount < 2
                    ? "Tip: Top interviewers expect you to clarify at least 2-3 scope questions before modeling."
                    : "Great job clarifying scope! Now let's map out the entities, attributes, methods, and relationships."}
                </p>
              </div>
              <button className="primaryCta large" onClick={onProceed}>
                Proceed to Domain Modeling (Phase 2) →
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
