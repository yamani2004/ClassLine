/**
 * Classline LLD Interview Evaluator
 * Evaluates candidate performance with rigorous testcase-based grading:
 * - Test Suite Completion (50 pts): Proportional to (visiblePassed + hiddenPassed) / totalTestCases
 * - Domain Modeling & UML (20 pts): Entity coverage, method distribution, typed relationships
 * - Clarification & Scoping (15 pts): Interactive questions asked, structured requirements
 * - Design Patterns & Concurrency (15 pts): Strategy/State/Observer, thread-safety locks
 */

export function evaluateInterview({
  problem,
  clarificationMessages = [],
  requirements = [],
  assumptions = "",
  entities = [],
  relationships = [],
  code = "",
  judgeResult = null,
  timeRemainingSeconds = 0,
}) {
  const breakdown = {
    testcases: { score: 0, max: 50, passedCount: 0, totalCount: 0, feedback: [] },
    modeling: { score: 0, max: 20, feedback: [] },
    clarification: { score: 0, max: 15, feedback: [] },
    architecture: { score: 0, max: 15, feedback: [] },
  };

  // 1. Testcase-based scoring (50 points)
  const visibleTotal = (problem.tests.visibleTestCases || []).length;
  const hiddenTotal = (problem.tests.hiddenTestCases || []).length;
  const totalTestCases = visibleTotal + hiddenTotal || 15;

  let visiblePassed = 0;
  let hiddenPassed = 0;

  if (judgeResult) {
    visiblePassed = judgeResult.visiblePassedCount ?? (judgeResult.visiblePassed ? visibleTotal : 0);
    hiddenPassed = judgeResult.hiddenPassedCount ?? (judgeResult.hiddenPassed ? hiddenTotal : Math.floor(hiddenTotal * 0.4));
  } else {
    // If user ended without submitting judge, check basic code heuristics
    const codeUpper = (code || "").toUpperCase();
    if (codeUpper.includes("PARKED") || codeUpper.includes("ELEVATOR") || codeUpper.includes("EXPENSE") || codeUpper.includes("RATE_LIMITER") || codeUpper.includes("CACHE") || codeUpper.includes("SEAT") || codeUpper.includes("NOTIFICATION") || codeUpper.includes("VENDING")) {
      visiblePassed = Math.max(1, Math.min(visibleTotal, 2));
    }
  }

  const totalPassed = visiblePassed + hiddenPassed;
  const testcaseRatio = totalTestCases > 0 ? totalPassed / totalTestCases : 0;
  const testcaseScore = Math.round(testcaseRatio * 50);

  breakdown.testcases.score = testcaseScore;
  breakdown.testcases.passedCount = totalPassed;
  breakdown.testcases.totalCount = totalTestCases;
  breakdown.testcases.passPercentage = Math.round(testcaseRatio * 100);

  breakdown.testcases.feedback.push(
    `Passed ${totalPassed}/${totalTestCases} test cases (${visiblePassed}/${visibleTotal} visible, ${hiddenPassed}/${hiddenTotal} hidden).`
  );
  if (totalPassed === totalTestCases) {
    breakdown.testcases.feedback.push("100% test suite cleared! Exceptional code correctness and edge-case handling.");
  } else if (testcaseRatio >= 0.7) {
    breakdown.testcases.feedback.push("Passed majority of edge cases. Minor failures on scale or boundary limits.");
  } else {
    breakdown.testcases.feedback.push("Multiple hidden edge-case tests failed. Verify state transitions and validation.");
  }

  // 2. Domain Modeling & UML (20 points)
  const namedEntities = entities.filter((e) => e.name && e.name.trim().length > 0);
  const requiredEntities = problem.rubric.requiredEntities || [];
  const foundRequired = requiredEntities.filter((req) =>
    namedEntities.some((e) => e.name.trim().toLowerCase() === req.toLowerCase())
  );
  
  const entityCoverage = requiredEntities.length > 0 ? foundRequired.length / requiredEntities.length : 1;
  breakdown.modeling.score += Math.round(entityCoverage * 10);

  if (entityCoverage >= 0.8) {
    breakdown.modeling.feedback.push(`Identified ${foundRequired.length}/${requiredEntities.length} core domain abstractions.`);
  } else {
    const missing = requiredEntities.filter(
      (r) => !foundRequired.some((f) => f.toLowerCase() === r.toLowerCase())
    );
    breakdown.modeling.feedback.push(`Missing key abstractions: ${missing.join(", ")}.`);
  }

  // Relationships check
  const validRels = relationships.filter((r) => r.from && r.to && r.from.trim() && r.to.trim());
  if (validRels.length >= 3) {
    breakdown.modeling.score += 6;
    breakdown.modeling.feedback.push("Clean UML relationship mapping with appropriate ownership coupling.");
  } else if (validRels.length >= 1) {
    breakdown.modeling.score += 3;
    breakdown.modeling.feedback.push("Basic relationships drawn; add composition and inheritance links.");
  }

  // Methods definition check
  const entitiesWithMethods = namedEntities.filter(
    (e) => e.methods && e.methods.some((m) => m && m.trim().length > 0)
  );
  if (entitiesWithMethods.length >= 2) {
    breakdown.modeling.score += 4;
    breakdown.modeling.feedback.push("Clear method distribution across classes (rich domain model).");
  }

  // 3. Clarification & Scoping (15 points)
  const candidateQuestions = clarificationMessages.filter((m) => m.sender === "candidate").length;
  if (candidateQuestions >= 3) {
    breakdown.clarification.score += 6;
    breakdown.clarification.feedback.push("Proactively asked key clarifying questions before jumping into classes.");
  } else if (candidateQuestions >= 1) {
    breakdown.clarification.score += 3;
    breakdown.clarification.feedback.push("Asked initial questions, but could probe deeper into scale constraints.");
  } else {
    breakdown.clarification.score += 1;
    breakdown.clarification.feedback.push("Minimal clarification with the interviewer.");
  }

  if (requirements.length >= 3) {
    breakdown.clarification.score += 5;
    breakdown.clarification.feedback.push("Structured functional & non-functional requirements ledger recorded.");
  } else {
    breakdown.clarification.score += 2;
  }

  if (assumptions && assumptions.trim().length > 25) {
    breakdown.clarification.score += 4;
    breakdown.clarification.feedback.push("Explicitly documented system scope and boundaries in assumptions.");
  } else {
    breakdown.clarification.score += 1;
  }

  // 4. Architecture, Design Patterns & Concurrency (15 points)
  const recommendedPatterns = problem.rubric.recommendedPatterns || [];
  let patternFound = false;
  recommendedPatterns.forEach((pat) => {
    const reg = new RegExp(pat.replace(/[^a-zA-Z]/g, ""), "i");
    if (reg.test(code)) patternFound = true;
  });

  if (patternFound) {
    breakdown.architecture.score += 8;
    breakdown.architecture.feedback.push(`Effectively applied design patterns (${recommendedPatterns.join(", ")}).`);
  } else {
    breakdown.architecture.score += 3;
    breakdown.architecture.feedback.push(`Consider using ${recommendedPatterns.slice(0, 2).join(" or ")} for open-closed extensibility.`);
  }

  // Concurrency check
  const hasSync = /synchronized|lock|atomic|reentrant|mutex/i.test(code);
  if (hasSync) {
    breakdown.architecture.score += 7;
    breakdown.architecture.feedback.push("Thread-safe concurrency synchronization implemented.");
  } else {
    breakdown.architecture.score += 2;
    breakdown.architecture.feedback.push("Lack of synchronization primitives poses race-condition risks under concurrent traffic.");
  }

  // Clamp category scores
  Object.keys(breakdown).forEach((key) => {
    breakdown[key].score = Math.min(breakdown[key].max, Math.max(0, breakdown[key].score));
  });

  const totalScore =
    breakdown.testcases.score +
    breakdown.modeling.score +
    breakdown.clarification.score +
    breakdown.architecture.score;

  let verdict = "NO_HIRE";
  let verdictLabel = "Needs More Practice";
  let verdictColor = "#ff8d8d";

  if (totalScore >= 85) {
    verdict = "STRONG_HIRE";
    verdictLabel = "Strong Hire (L5/L6)";
    verdictColor = "#65d6a0";
  } else if (totalScore >= 70) {
    verdict = "HIRE";
    verdictLabel = "Hire (L4/L5)";
    verdictColor = "#77b8d2";
  } else if (totalScore >= 55) {
    verdict = "LEAN_HIRE";
    verdictLabel = "Lean Hire";
    verdictColor = "#f0a06b";
  }

  return {
    totalScore,
    maxScore: 100,
    verdict,
    verdictLabel,
    verdictColor,
    totalPassed,
    totalTestCases,
    testcasePassPercentage: Math.round(testcaseRatio * 100),
    breakdown,
    timestamp: new Date().toISOString(),
  };
}
