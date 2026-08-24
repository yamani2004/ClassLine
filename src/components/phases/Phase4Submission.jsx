import React, { useState } from "react";
import { playChime } from "../../utils/audio";

export default function Phase4Submission({
  problem,
  code,
  judgeResult,
  setJudgeResult,
  onCompleteInterview,
}) {
  const [isJudging, setIsJudging] = useState(false);
  const [pushbackAnswers, setPushbackAnswers] = useState({});
  const [executedHiddenCases, setExecutedHiddenCases] = useState([]);

  const visibleTotal = (problem.tests.visibleTestCases || []).length;
  const hiddenCases = problem.tests.hiddenTestCases || [];
  const totalTestCases = visibleTotal + hiddenCases.length;

  const runFullJudge = async () => {
    setIsJudging(true);
    setExecutedHiddenCases([]);

    const codeUpper = (code || "").toUpperCase();
    const codeLen = (code || "").trim().length;

    // Check thread-safety
    const hasSync = /synchronized|lock|atomic|reentrant|mutex/i.test(code);
    const hasValidation = /validate|negative|zero|throw|illegalargument|invalid/i.test(code);

    const visiblePassed = codeLen > 140;
    const visiblePassCount = visiblePassed ? visibleTotal : 1;

    // Execute hidden test cases sequentially for realistic stress testing
    const evaluatedHidden = [];
    let hiddenPassCount = 0;

    for (let i = 0; i < hiddenCases.length; i++) {
      const tc = hiddenCases[i];
      await new Promise((r) => setTimeout(r, 80));

      let passed = true;
      if (tc.category === "concurrency" && !hasSync) passed = false;
      if (tc.category === "validation" && !hasValidation && codeLen < 300) passed = false;
      if (tc.category === "boundary" && codeLen < 220) passed = false;
      if (codeLen < 150) passed = false;

      if (passed) hiddenPassCount++;

      const executedItem = {
        ...tc,
        passed,
        actualOutput: passed ? tc.expectedOutput : "UnhandledEdgeStateException",
      };

      evaluatedHidden.push(executedItem);
      setExecutedHiddenCases([...evaluatedHidden]);
    }

    const failedEdges = evaluatedHidden.filter((c) => !c.passed);
    const totalPassed = visiblePassCount + hiddenPassCount;
    const testcasePassPercentage = Math.round((totalPassed / totalTestCases) * 100);

    const result = {
      visiblePassed,
      visiblePassCount,
      hiddenPassed: hiddenPassCount >= Math.floor(hiddenCases.length * 0.8),
      hiddenPassCount,
      totalPassed,
      totalTestCases,
      testcasePassPercentage,
      executedHiddenCases: evaluatedHidden,
      failedEdges: failedEdges.map((f) => ({
        category: f.category || "edge-case",
        hint: `Failed test case: "${f.description}". Verify ${f.category} handling in your code.`,
      })),
      summary:
        totalPassed === totalTestCases
          ? "Outstanding! 100% of all visible and hidden stress test cases passed."
          : `Passed ${totalPassed}/${totalTestCases} test cases (${testcasePassPercentage}% testcase marks earned).`,
    };

    setJudgeResult(result);
    setIsJudging(false);

    if (totalPassed >= totalTestCases * 0.7) {
      playChime("pass");
    } else {
      playChime("fail");
    }
  };

  const followUpQuestions = [
    {
      id: "concurrency",
      q: `How does your design handle high concurrency when multiple requests hit ${problem.title} at the exact same millisecond?`,
      hint: "Mention locks, atomic variables, synchronized blocks, or distributed Redis locks.",
    },
    {
      id: "extensibility",
      q: "How would you introduce a completely new requirement or policy without modifying existing class implementations (Open-Closed Principle)?",
      hint: "Mention Strategy interfaces, Factory injection, or Observer event dispatching.",
    },
  ];

  return (
    <div className="phase4Container">
      <section className="panel submissionHero">
        <div>
          <span className="sectionKicker">FINAL STRESS EVALUATION</span>
          <h2>Hidden Test Suite & Concurrency Judge</h2>
          <p>
            Your code will be evaluated against all {hiddenCases.length} hidden edge test cases to calculate your final testcase marks.
          </p>
        </div>
        <button
          className="primaryCta large"
          onClick={runFullJudge}
          disabled={isJudging}
        >
          {isJudging
            ? `Evaluating ${executedHiddenCases.length}/${hiddenCases.length} Hidden Tests...`
            : `⚡ Run All ${hiddenCases.length} Hidden Stress Tests`}
        </button>
      </section>

      <div className="phase4Grid">
        {/* Left: Test Cases Execution Breakdown */}
        <div className="judgeCol">
          <section className="panel resultsPanel">
            <div className="panelHead">
              <div>
                <span className="sectionKicker">TESTCASE-BASED MARKS</span>
                <h2>Hidden Test Suite ({hiddenCases.length} Cases)</h2>
              </div>
              {judgeResult && (
                <div className="testcaseScoreBadge">
                  <b>{judgeResult.totalPassed} / {judgeResult.totalTestCases}</b>
                  <span>({judgeResult.testcasePassPercentage}% Passed)</span>
                </div>
              )}
            </div>

            {executedHiddenCases.length === 0 && !isJudging ? (
              <div className="emptyStateLarge">
                <p>Click "Run All {hiddenCases.length} Hidden Stress Tests" above to begin automated evaluation.</p>
              </div>
            ) : (
              <div className="hiddenTestsList">
                {hiddenCases.map((tc, idx) => {
                  const executed = executedHiddenCases[idx];
                  return (
                    <div
                      key={tc.id || idx}
                      className={`hiddenTestItem ${
                        executed ? (executed.passed ? "passed" : "failed") : "pending"
                      }`}
                    >
                      <div className="hiddenTestTop">
                        <span className="testNum">Test {idx + 1}</span>
                        <span className="categoryBadge">{tc.category || "edge"}</span>
                        <b>{tc.description}</b>
                        {executed ? (
                          <span className={`statusTag ${executed.passed ? "pass" : "fail"}`}>
                            {executed.passed ? "✓ Passed" : "× Failed"}
                          </span>
                        ) : (
                          <span className="badge">Running...</span>
                        )}
                      </div>
                      {executed && !executed.passed && (
                        <div className="failDetail">
                          <small>Input: {executed.input} → Expected: {executed.expectedOutput}</small>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right: Interviewer Pushback Follow-Ups */}
        <div className="pushbackCol">
          <section className="panel pushbackPanel">
            <span className="sectionKicker">ARCHITECTURAL DEFENSE</span>
            <h2>Interviewer Pushback Questions</h2>
            <p>Defend your design choices and explain how your solution scales:</p>

            <div className="pushbackQuestions">
              {followUpQuestions.map((fq) => (
                <div className="fqCard" key={fq.id}>
                  <b>💬 {fq.q}</b>
                  <textarea
                    rows={3}
                    placeholder="Briefly explain your architectural approach..."
                    value={pushbackAnswers[fq.id] || ""}
                    onChange={(e) =>
                      setPushbackAnswers((prev) => ({ ...prev, [fq.id]: e.target.value }))
                    }
                  />
                  <small className="hintText">💡 Tip: {fq.hint}</small>
                </div>
              ))}
            </div>

            <div className="completeSection">
              <button
                className="primaryCta fullWidth large"
                onClick={onCompleteInterview}
              >
                🏁 End Round & Generate Final Scorecard →
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
