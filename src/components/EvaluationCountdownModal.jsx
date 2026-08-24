import React, { useEffect, useState } from "react";
import { playChime } from "../utils/audio";

const EVALUATION_STEPS = [
  { sec: 28, message: "Compiling source code and validating class hierarchies..." },
  { sec: 23, message: "Executing visible functional test assertions..." },
  { sec: 17, message: "Running 10–13 hidden stress & scale test suites..." },
  { sec: 11, message: "Analyzing thread-safety, race conditions, and concurrency locks..." },
  { sec: 5, message: "Checking SOLID principles and design pattern abstractions..." },
  { sec: 1, message: "Compiling hiring committee feedback & final scorecard..." },
];

export default function EvaluationCountdownModal({
  onComplete,
  totalTestCases = 15,
}) {
  const [secondsRemaining, setSecondsRemaining] = useState(30);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [simulatedPassedCount, setSimulatedPassedCount] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          playChime("phase");
          onComplete();
          return 0;
        }

        const next = prev - 1;
        // Step progression
        const stepIdx = EVALUATION_STEPS.findIndex((s) => next >= s.sec);
        if (stepIdx !== -1) {
          setCurrentStepIndex(stepIdx);
        }

        // Simulate testcase pass counter ticking
        const progress = (30 - next) / 30;
        setSimulatedPassedCount(Math.min(totalTestCases, Math.floor(progress * totalTestCases)));

        if (next % 6 === 0) {
          playChime("timer-warning");
        }

        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onComplete, totalTestCases]);

  const progressPercent = Math.round(((30 - secondsRemaining) / 30) * 100);
  const currentStep = EVALUATION_STEPS[currentStepIndex] || EVALUATION_STEPS[0];

  return (
    <div className="modalOverlay evaluationOverlay">
      <div className="modalCard evaluationCard">
        <div className="evalHeader">
          <div className="evalSpinner">⚙️</div>
          <div>
            <span className="eyebrow">HIRING COMMITTEE IN SESSION</span>
            <h2>Evaluating Interview Performance...</h2>
            <p>Please wait while your design and code undergo rigorous stress testing.</p>
          </div>
          <div className="evalTimerBadge">
            <span className="evalSeconds">{secondsRemaining}s</span>
          </div>
        </div>

        <div className="evalProgressBarWrap">
          <div className="evalProgressBar">
            <div
              className="evalProgressFill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="evalPercentLabel">{progressPercent}% complete</span>
        </div>

        <div className="evalStepCard">
          <div className="evalStepIcon">🔍</div>
          <div className="evalStepText">
            <span className="evalStepKicker">CURRENT ASSESSMENT STAGE:</span>
            <b>{currentStep.message}</b>
          </div>
        </div>

        <div className="evalLiveLogs">
          <div className="logRow">
            <span>[SUITE] Running test cases:</span>
            <b>
              {simulatedPassedCount} / {totalTestCases} Tests Executed
            </b>
          </div>
          <div className="logRow">
            <span>[SYSTEM] Concurrency lock analyzer:</span>
            <b style={{ color: "#65d6a0" }}>ACTIVE</b>
          </div>
          <div className="logRow">
            <span>[JUDGE] Rubric readiness gate:</span>
            <b style={{ color: "#77b8d2" }}>VALIDATED</b>
          </div>
        </div>

        <div className="evalFootnote">
          <span>💡 In a real interview, committee scoring takes into account your entire workflow: clarification, class structures, test coverage, and code extensibility.</span>
        </div>
      </div>
    </div>
  );
}
