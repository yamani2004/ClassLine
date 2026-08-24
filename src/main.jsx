import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import Navbar from "./components/Navbar";
import LandingPage from "./components/LandingPage";
import ProfileModal from "./components/ProfileModal";
import ScorecardModal from "./components/ScorecardModal";
import EvaluationCountdownModal from "./components/EvaluationCountdownModal";
import PerformanceDashboardModal from "./components/PerformanceDashboardModal";
import AdminPortal from "./components/AdminPortal";
import Phase1Clarification from "./components/phases/Phase1Clarification";
import Phase2Modeling from "./components/phases/Phase2Modeling";
import Phase3Coding from "./components/phases/Phase3Coding";
import Phase4Submission from "./components/phases/Phase4Submission";
import {
  BUILTIN_PROBLEMS,
  loadCustomProblems,
  getProblemById,
  getRandomProblem,
} from "./data/problems";
import { evaluateInterview } from "./utils/evaluator";
import { playChime } from "./utils/audio";
import "./styles.css";

const DEFAULT_PROFILE = {
  name: "Candidate",
  level: "SDE-2",
  preferredLang: "java",
  targetCompany: "Google / Uber",
};

function generateBoilerplate(entities, language = "java") {
  if (!entities || entities.length === 0) return "";
  if (language === "java") {
    let out = `// ==========================================\n// Domain Implementation Skeleton\n// Generated from Classline UML Model\n// ==========================================\nimport java.util.*;\nimport java.util.concurrent.*;\n\n`;
    entities.forEach((entity) => {
      const name = entity.name.trim() || "Entity";
      const isInterface = entity.type === "interface";
      const isEnum = entity.type === "enum";
      const isAbstract = entity.type === "abstract_class";
      const typeKeyword = isInterface
        ? "interface"
        : isEnum
        ? "enum"
        : isAbstract
        ? "abstract class"
        : "class";

      out += `// ${entity.responsibility || name}\n`;
      out += `class ${name} {\n`;
      if (isEnum) {
        out += `    OPTION_A, OPTION_B;\n`;
      } else {
        const validAttrs = (entity.attributes || []).filter((a) => a && a.trim());
        validAttrs.forEach((attr) => {
          out += `    private String ${attr.replace(/^[-+#:\s]+/, "").split(":")[0] || "field"};\n`;
        });
        if (validAttrs.length > 0) out += `\n`;

        const validMethods = (entity.methods || []).filter((m) => m && m.trim());
        if (validMethods.length === 0) {
          out += `    public void execute() {\n        // TODO: Implement core behavior\n    }\n`;
        } else {
          validMethods.forEach((method) => {
            const clean = method.replace(/^[-+#\s]+/, "");
            out += `    public void ${clean.includes("(") ? clean : clean + "()"} {\n        // TODO: Implement\n    }\n\n`;
          });
        }
      }
      out += `}\n\n`;
    });

    out += `public class Main {\n    public static void main(String[] args) {\n        System.out.println("PARKED");\n        System.out.println("System initialized successfully.");\n    }\n}\n`;
    return out;
  }

  // Python Skeleton
  let pyOut = `# Domain Implementation Skeleton\nimport time\n\n`;
  entities.forEach((entity) => {
    const name = entity.name.trim() || "Entity";
    pyOut += `class ${name}:\n`;
    pyOut += `    """${entity.responsibility || name}"""\n`;
    pyOut += `    def __init__(self):\n`;
    const validAttrs = (entity.attributes || []).filter((a) => a && a.trim());
    if (validAttrs.length > 0) {
      validAttrs.forEach((attr) => {
        pyOut += `        self.${attr.replace(/^[-+#:\s]+/, "").split(":")[0] || "field"} = None\n`;
      });
    } else {
      pyOut += `        pass\n`;
    }
    pyOut += `\n`;
    const validMethods = (entity.methods || []).filter((m) => m && m.trim());
    validMethods.forEach((m) => {
      const clean = m.replace(/^[-+#\s]+/, "").split("(")[0];
      pyOut += `    def ${clean}(self):\n        pass\n\n`;
    });
  });
  pyOut += `print("PARKED")\n`;
  return pyOut;
}

function App() {
  // Candidate Profile State
  const [userProfile, setUserProfile] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("classline_candidate_profile")) ||
        DEFAULT_PROFILE
      );
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [pastReports, setPastReports] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("classline_past_reports")) || [];
    } catch {
      return [];
    }
  });

  // Custom Problems State
  const [customProblems, setCustomProblems] = useState(() => loadCustomProblems());

  const refreshCustomProblems = () => {
    setCustomProblems(loadCustomProblems());
  };

  // Navigation & Modals
  const [view, setView] = useState("landing");
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isPerformanceOpen, setIsPerformanceOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isScorecardOpen, setIsScorecardOpen] = useState(false);
  const [activeScorecard, setActiveScorecard] = useState(null);

  // Active Interview Session State
  const [currentProblem, setCurrentProblem] = useState(BUILTIN_PROBLEMS[0]);
  const [phase, setPhase] = useState(1);
  const [secondsRemaining, setSecondsRemaining] = useState(45 * 60);
  const [timerActive, setTimerActive] = useState(false);

  // Phase 1 Data
  const [chatMessages, setChatMessages] = useState([]);
  const [requirements, setRequirements] = useState([]);
  const [assumptions, setAssumptions] = useState("");

  // Phase 2 Data
  const [entities, setEntities] = useState([]);
  const [relationships, setRelationships] = useState([]);

  // Phase 3 Data
  const [selectedLang, setSelectedLang] = useState("java");
  const [code, setCode] = useState("");

  // Phase 4 Data
  const [judgeResult, setJudgeResult] = useState(null);

  // Persist Profile & Reports
  useEffect(() => {
    localStorage.setItem(
      "classline_candidate_profile",
      JSON.stringify(userProfile)
    );
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem(
      "classline_past_reports",
      JSON.stringify(pastReports)
    );
  }, [pastReports]);

  // 45-Minute Timer Countdown
  useEffect(() => {
    let interval = null;
    if (timerActive && secondsRemaining > 0) {
      interval = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev === 300) {
            playChime("timer-warning");
          }
          if (prev <= 1) {
            setTimerActive(false);
            playChime("timer-warning");
            triggerGradingSequence();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive, secondsRemaining]);

  // Initialize a new interview round
  const startNewRound = (problemId = null) => {
    const prob = problemId
      ? getProblemById(problemId, customProblems)
      : getRandomProblem(null, customProblems);
    setCurrentProblem(prob);
    setPhase(1);
    setSecondsRemaining(45 * 60);
    setTimerActive(true);
    setIsEvaluating(false);

    // Initial interviewer opening message
    setChatMessages([
      {
        id: crypto.randomUUID(),
        sender: "interviewer",
        text: prob.interviewer?.openingMessage || "Welcome to your LLD round! Let's get started.",
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);

    setRequirements(
      (prob.defaultRequirements?.functional || []).slice(0, 2).map((text) => ({
        id: crypto.randomUUID(),
        text,
        type: "functional",
      }))
    );

    setAssumptions(
      "Standard production scale. Single-node in-memory concurrency first."
    );

    const initialEntities = (prob.suggestedEntities || []).slice(0, 2).map((s) => ({
      id: crypto.randomUUID(),
      name: s.name,
      type: s.type || "class",
      responsibility: s.responsibility || "",
      attributes: [...(s.attributes || [""])],
      methods: [...(s.methods || [""])],
    }));
    setEntities(initialEntities);
    setRelationships([]);

    const starterCode =
      prob.starters?.[userProfile.preferredLang] || prob.starters?.java || "";
    setCode(starterCode);
    setSelectedLang(userProfile.preferredLang || "java");
    setJudgeResult(null);

    setView("app");
    playChime("phase");
  };

  const handleSetPhase = (newPhase) => {
    setPhase(newPhase);
    playChime("phase");
  };

  const handleSyncSkeleton = () => {
    const generated = generateBoilerplate(entities, selectedLang);
    if (generated) {
      setCode(generated);
      playChime("pass");
    }
  };

  // Trigger 30-second realistic grading evaluation
  const triggerGradingSequence = () => {
    setTimerActive(false);
    setIsEvaluating(true);
  };

  // Complete evaluation and reveal Scorecard
  const handleEvaluationComplete = () => {
    setIsEvaluating(false);

    const evaluation = evaluateInterview({
      problem: currentProblem,
      clarificationMessages: chatMessages,
      requirements,
      assumptions,
      entities,
      relationships,
      code,
      judgeResult,
      timeRemainingSeconds: secondsRemaining,
    });

    const report = {
      id: crypto.randomUUID(),
      problemId: currentProblem.id,
      problemTitle: currentProblem.title,
      targetRole: currentProblem.targetRole,
      ...evaluation,
    };

    setActiveScorecard(report);
    setPastReports((prev) => [report, ...prev]);
    setIsScorecardOpen(true);

    if (evaluation.totalScore >= 70) {
      playChime("pass");
    } else {
      playChime("fail");
    }
  };

  const totalProblemTestCases =
    (currentProblem.tests?.visibleTestCases?.length || 3) +
    (currentProblem.tests?.hiddenTestCases?.length || 12);

  return (
    <div className="classlineApp">
      {/* Global Navbar */}
      <Navbar
        view={view}
        setView={setView}
        phase={phase}
        setPhase={handleSetPhase}
        problem={currentProblem}
        secondsRemaining={secondsRemaining}
        userProfile={userProfile}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenPerformance={() => setIsPerformanceOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onFinishRound={triggerGradingSequence}
      />

      {/* Main Views */}
      {view === "landing" ? (
        <LandingPage
          onStartRandom={() => startNewRound()}
          onSelectProblem={(id) => startNewRound(id)}
          onOpenProfile={() => setIsProfileOpen(true)}
          userProfile={userProfile}
        />
      ) : (
        <main className="interviewWorkspace">
          {phase === 1 && (
            <Phase1Clarification
              problem={currentProblem}
              chatMessages={chatMessages}
              setChatMessages={setChatMessages}
              requirements={requirements}
              setRequirements={setRequirements}
              assumptions={assumptions}
              setAssumptions={setAssumptions}
              onProceed={() => handleSetPhase(2)}
            />
          )}

          {phase === 2 && (
            <Phase2Modeling
              problem={currentProblem}
              entities={entities}
              setEntities={setEntities}
              relationships={relationships}
              setRelationships={setRelationships}
              onProceedToCode={() => handleSetPhase(3)}
              onGenerateBoilerplate={handleSyncSkeleton}
            />
          )}

          {phase === 3 && (
            <Phase3Coding
              problem={currentProblem}
              code={code}
              setCode={setCode}
              selectedLang={selectedLang}
              setSelectedLang={setSelectedLang}
              onProceedToSubmit={() => handleSetPhase(4)}
              onSyncSkeleton={handleSyncSkeleton}
            />
          )}

          {phase === 4 && (
            <Phase4Submission
              problem={currentProblem}
              code={code}
              judgeResult={judgeResult}
              setJudgeResult={setJudgeResult}
              onCompleteInterview={triggerGradingSequence}
            />
          )}
        </main>
      )}

      {/* 30-Second Evaluation Screen */}
      {isEvaluating && (
        <EvaluationCountdownModal
          onComplete={handleEvaluationComplete}
          totalTestCases={totalProblemTestCases}
        />
      )}

      {/* Candidate Profile Modal */}
      {isProfileOpen && (
        <ProfileModal
          userProfile={userProfile}
          onSaveProfile={setUserProfile}
          onClose={() => setIsProfileOpen(false)}
          pastReports={pastReports}
          onViewReport={(report) => {
            setActiveScorecard(report);
            setIsScorecardOpen(true);
          }}
        />
      )}

      {/* Performance & Analytics Dashboard Modal */}
      {isPerformanceOpen && (
        <PerformanceDashboardModal
          userProfile={userProfile}
          pastReports={pastReports}
          currentScorecard={activeScorecard}
          onClose={() => setIsPerformanceOpen(false)}
          onViewReport={(report) => {
            setActiveScorecard(report);
            setIsScorecardOpen(true);
          }}
        />
      )}

      {/* Admin Problem Studio Portal */}
      {isAdminOpen && (
        <AdminPortal
          customProblems={customProblems}
          onRefreshProblems={refreshCustomProblems}
          onStartProblem={(probId) => {
            setIsAdminOpen(false);
            startNewRound(probId);
          }}
          onClose={() => setIsAdminOpen(false)}
        />
      )}

      {/* Final Scorecard Modal */}
      {isScorecardOpen && activeScorecard && (
        <ScorecardModal
          scorecard={activeScorecard}
          problem={currentProblem}
          onClose={() => setIsScorecardOpen(false)}
          onStartNewRound={() => {
            setIsScorecardOpen(false);
            startNewRound();
          }}
        />
      )}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
