import React from "react";

export default function PerformanceDashboardModal({
  userProfile,
  pastReports = [],
  currentScorecard = null,
  onClose,
  onViewReport,
}) {
  const totalRounds = pastReports.length;
  const avgScore =
    totalRounds > 0
      ? Math.round(
          pastReports.reduce((sum, r) => sum + (r.totalScore || 0), 0) /
            totalRounds
        )
      : 0;

  const highestScore =
    totalRounds > 0
      ? Math.max(...pastReports.map((r) => r.totalScore || 0))
      : 0;

  const avgTestcasePassRate =
    totalRounds > 0
      ? Math.round(
          pastReports.reduce(
            (sum, r) => sum + (r.testcasePassPercentage || (r.totalScore > 70 ? 80 : 40)),
            0
          ) / totalRounds
        )
      : 0;

  // Level Readiness
  let readinessLabel = "Developing (SDE-1 Ready)";
  let readinessPercent = 40;
  if (avgScore >= 85) {
    readinessLabel = "Senior / Staff Engineer (L5/L6 Ready)";
    readinessPercent = 95;
  } else if (avgScore >= 70) {
    readinessLabel = "Mid-Level Software Engineer (SDE-2 Ready)";
    readinessPercent = 80;
  } else if (avgScore >= 55) {
    readinessLabel = "Associate Software Engineer (SDE-1 / SDE-2 Borderline)";
    readinessPercent = 60;
  }

  return (
    <div className="modalOverlay" onClick={onClose}>
      <div className="modalCard perfModal" onClick={(e) => e.stopPropagation()}>
        <div className="modalHead">
          <div>
            <span className="eyebrow">CANDIDATE ANALYTICS</span>
            <h2>Performance & Interview Readiness Dashboard</h2>
            <p>
              Tracking progress for <b>{userProfile.name || "Candidate"}</b> · Target Level:{" "}
              <b style={{ color: "#65d6a0" }}>{userProfile.level || "SDE-2"}</b>
            </p>
          </div>
          <button className="closeBtn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="perfBody">
          {/* Top Key Performance Metrics */}
          <div className="perfStatsGrid">
            <div className="perfStatCard">
              <span className="perfStatLabel">ROUNDS ATTEMPTED</span>
              <span className="perfStatVal">{totalRounds}</span>
              <span className="perfStatSub">45-min mock sessions</span>
            </div>
            <div className="perfStatCard">
              <span className="perfStatLabel">AVERAGE OVERALL SCORE</span>
              <span className="perfStatVal" style={{ color: "#65d6a0" }}>
                {totalRounds > 0 ? `${avgScore}/100` : "—"}
              </span>
              <span className="perfStatSub">Across all 4 dimensions</span>
            </div>
            <div className="perfStatCard">
              <span className="perfStatLabel">AVG TESTCASE PASS RATE</span>
              <span className="perfStatVal" style={{ color: "#77b8d2" }}>
                {totalRounds > 0 ? `${avgTestcasePassRate}%` : "—"}
              </span>
              <span className="perfStatSub">Visible + hidden test suites</span>
            </div>
            <div className="perfStatCard">
              <span className="perfStatLabel">PEAK HIGH SCORE</span>
              <span className="perfStatVal" style={{ color: "#f0a06b" }}>
                {totalRounds > 0 ? `${highestScore}/100` : "—"}
              </span>
              <span className="perfStatSub">Personal best performance</span>
            </div>
          </div>

          {/* Level Readiness Index */}
          <div className="readinessCard">
            <div className="readinessHead">
              <div>
                <span className="sectionKicker">HIRE READINESS INDEX</span>
                <h3>{readinessLabel}</h3>
              </div>
              <span className="readinessPercent">{readinessPercent}%</span>
            </div>
            <div className="progressBar">
              <div
                className="progressFill"
                style={{ width: `${readinessPercent}%` }}
              />
            </div>
            <p className="readinessDesc">
              {avgScore >= 75
                ? "Your design habits (clarification, UML composition, concurrency safety, and high testcase pass rates) consistently clear the bar at top-tier tech companies."
                : totalRounds === 0
                ? "Complete your first 45-minute timed mock interview to generate your personalized readiness index."
                : "Focus on passing 100% of hidden edge-case tests and explicitly declaring class responsibility boundaries."}
            </p>
          </div>

          {/* Current / Latest Round Metrics if available */}
          {currentScorecard && (
            <div className="currentRoundCard">
              <div className="currentHead">
                <span className="sectionKicker">LATEST ROUND DEBRIEF</span>
                <b>{currentScorecard.problemTitle || "Recent Interview"}</b>
              </div>
              <div className="currentPillars">
                <div className="pillItem">
                  <span>Test Cases</span>
                  <b>{currentScorecard.breakdown?.testcases?.score || 0}/50</b>
                </div>
                <div className="pillItem">
                  <span>Domain Modeling</span>
                  <b>{currentScorecard.breakdown?.modeling?.score || 0}/20</b>
                </div>
                <div className="pillItem">
                  <span>Clarification</span>
                  <b>{currentScorecard.breakdown?.clarification?.score || 0}/15</b>
                </div>
                <div className="pillItem">
                  <span>Architecture</span>
                  <b>{currentScorecard.breakdown?.architecture?.score || 0}/15</b>
                </div>
              </div>
            </div>
          )}

          {/* Historical Round Reports */}
          <div className="historySection">
            <span className="sectionKicker">INTERVIEW HISTORY</span>
            <h3>Past Mock Interview Reports ({pastReports.length})</h3>

            {pastReports.length === 0 ? (
              <div className="emptySmall">
                No completed mock interview history yet. Start a 45-minute round to see detailed marks and feedback!
              </div>
            ) : (
              <div className="historyList">
                {pastReports.map((report, idx) => (
                  <div
                    className="historyItem"
                    key={report.id || idx}
                    onClick={() => onViewReport && onViewReport(report)}
                  >
                    <div className="historyLeft">
                      <b>{report.problemTitle || "LLD Interview"}</b>
                      <span className="historyDate">
                        {new Date(report.timestamp).toLocaleDateString()} at{" "}
                        {new Date(report.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        · {report.targetRole || "SDE-2"}
                      </span>
                    </div>

                    <div className="historyRight">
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
                      <span className="viewArrow">→</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="modalFooter">
          <button className="primaryCta" onClick={onClose}>
            Close Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
