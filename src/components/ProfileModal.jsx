import React, { useState } from "react";

export default function ProfileModal({
  userProfile,
  onSaveProfile,
  onClose,
  pastReports = [],
  onViewReport,
}) {
  const [name, setName] = useState(userProfile.name || "Candidate");
  const [level, setLevel] = useState(userProfile.level || "SDE-2");
  const [preferredLang, setPreferredLang] = useState(userProfile.preferredLang || "java");
  const [targetCompany, setTargetCompany] = useState(userProfile.targetCompany || "Google / Uber");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveProfile({
      ...userProfile,
      name: name.trim() || "Candidate",
      level,
      preferredLang,
      targetCompany,
    });
    onClose();
  };

  const avgScore =
    pastReports.length > 0
      ? Math.round(
          pastReports.reduce((sum, r) => sum + (r.totalScore || 0), 0) /
            pastReports.length
        )
      : null;

  return (
    <div className="modalOverlay" onClick={onClose}>
      <div className="modalCard profileModal" onClick={(e) => e.stopPropagation()}>
        <div className="modalHead">
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div className="avatarLarge">👨‍💻</div>
            <div>
              <span className="eyebrow">CANDIDATE ID & STATS</span>
              <h2>{userProfile.name || "Candidate Profile"}</h2>
            </div>
          </div>
          <button className="closeBtn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="profileContent">
          {/* Quick Stats */}
          <div className="statsRow">
            <div className="statBox">
              <span className="statLabel">ROUNDS COMPLETED</span>
              <span className="statVal">{pastReports.length}</span>
            </div>
            <div className="statBox">
              <span className="statLabel">AVERAGE SCORE</span>
              <span className="statVal" style={{ color: "#65d6a0" }}>
                {avgScore !== null ? `${avgScore}/100` : "—"}
              </span>
            </div>
            <div className="statBox">
              <span className="statLabel">TARGET LEVEL</span>
              <span className="statVal" style={{ color: "#77b8d2" }}>
                {userProfile.level || "SDE-2"}
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="profileForm">
            <div className="formGroup">
              <label>Candidate Name / Handle</label>
              <input
                type="text"
                placeholder="e.g. Alex Chen"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="formGrid">
              <div className="formGroup">
                <label>Target Interview Level</label>
                <select value={level} onChange={(e) => setLevel(e.target.value)}>
                  <option value="SDE-1">SDE-1 (Junior / New Grad)</option>
                  <option value="SDE-2">SDE-2 (Mid-Level LLD)</option>
                  <option value="SDE-3 / Staff">SDE-3 / Staff Engineer</option>
                  <option value="Tech Lead">Tech Lead / Architect</option>
                </select>
              </div>

              <div className="formGroup">
                <label>Preferred Language</label>
                <select
                  value={preferredLang}
                  onChange={(e) => setPreferredLang(e.target.value)}
                >
                  <option value="java">Java (Standard for LLD)</option>
                  <option value="python">Python</option>
                  <option value="cpp">C++</option>
                  <option value="typescript">TypeScript</option>
                </select>
              </div>
            </div>

            <div className="formGroup">
              <label>Target Companies</label>
              <input
                type="text"
                placeholder="e.g. Google, Uber, Amazon, Stripe"
                value={targetCompany}
                onChange={(e) => setTargetCompany(e.target.value)}
              />
            </div>

            <div className="modalActions">
              <button type="button" className="ghostBtn" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="primaryCta">
                Save Profile
              </button>
            </div>
          </form>

          {/* Past Interview History */}
          <div className="historySection">
            <h3>Recent Mock Interview Reports ({pastReports.length})</h3>
            {pastReports.length === 0 ? (
              <div className="emptySmall">
                No completed mock interviews yet. Start your first 45-minute round!
              </div>
            ) : (
              <div className="historyList">
                {pastReports.map((report, idx) => (
                  <div
                    className="historyItem"
                    key={report.id || idx}
                    onClick={() => onViewReport && onViewReport(report)}
                  >
                    <div>
                      <b>{report.problemTitle || "LLD Interview"}</b>
                      <span className="historyDate">
                        {new Date(report.timestamp).toLocaleDateString()} ·{" "}
                        {report.targetRole || "SDE-2"}
                      </span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <span
                        className="verdictPill"
                        style={{
                          borderColor: report.verdictColor,
                          color: report.verdictColor,
                        }}
                      >
                        {report.verdictLabel}
                      </span>
                      <span className="historyScore">{report.totalScore}/100</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
