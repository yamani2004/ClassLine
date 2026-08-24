import React, { useState } from "react";
import RelationshipMap from "./canvas/RelationshipMap";
import { PROBLEMS } from "../data/problems";

const DEMO_FRAMES = [
  {
    entities: [{ id: "v", name: "Vehicle", type: "class" }],
    rels: [],
  },
  {
    entities: [
      { id: "v", name: "Vehicle", type: "class" },
      { id: "s", name: "ParkingSpot", type: "class" },
    ],
    rels: [],
  },
  {
    entities: [
      { id: "v", name: "Vehicle", type: "class" },
      { id: "s", name: "ParkingSpot", type: "class" },
    ],
    rels: [{ from: "ParkingSpot", to: "Vehicle", type: "association" }],
  },
  {
    entities: [
      { id: "v", name: "Vehicle", type: "class" },
      { id: "s", name: "ParkingSpot", type: "class" },
      { id: "t", name: "Ticket", type: "class" },
    ],
    rels: [
      { from: "ParkingSpot", to: "Vehicle", type: "association" },
      { from: "Ticket", to: "Vehicle", type: "association" },
    ],
  },
  {
    entities: [
      { id: "v", name: "Vehicle", type: "class" },
      { id: "s", name: "ParkingSpot", type: "class" },
      { id: "t", name: "Ticket", type: "class" },
      { id: "f", name: "ParkingFloor", type: "class" },
    ],
    rels: [
      { from: "ParkingSpot", to: "Vehicle", type: "association" },
      { from: "Ticket", to: "Vehicle", type: "association" },
      { from: "ParkingFloor", to: "ParkingSpot", type: "composition" },
    ],
  },
];

function LiveDemo() {
  const [frame, setFrame] = useState(0);
  const [seconds, setSeconds] = useState(45 * 60);

  React.useEffect(() => {
    const id = setInterval(
      () => setFrame((f) => (f + 1) % DEMO_FRAMES.length),
      2800
    );
    return () => clearInterval(id);
  }, []);

  React.useEffect(() => {
    const id = setInterval(
      () => setSeconds((s) => (s <= 2698 ? 45 * 60 : s - 1)),
      500
    );
    return () => clearInterval(id);
  }, []);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  const data = DEMO_FRAMES[frame];

  return (
    <div className="liveDemo">
      <div className="liveDemoHead">
        <span className="recDot" />
        <span>LIVE MOCK ROUND · PARKING LOT</span>
        <span className="liveClock">
          ⏱️ {mm}:{ss}
        </span>
      </div>
      <RelationshipMap
        entities={data.entities}
        relationships={data.rels}
        activeIndex={data.rels.length - 1}
        readOnly={true}
      />
      <div className="liveDemoFoot">
        <span>👨‍💻 Candidate: Alex (SDE-2)</span>
        <span>Rubric Gate: 4/5 Met</span>
      </div>
    </div>
  );
}

export default function LandingPage({
  onStartRandom,
  onSelectProblem,
  onOpenProfile,
  userProfile,
}) {
  const [selectedCategory, setSelectedCategory] = useState("all");

  const categories = [
    { id: "all", label: "All Problems" },
    { id: "concurrency", label: "Concurrency & Locks" },
    { id: "state", label: "State Machines" },
    { id: "domain", label: "Domain & Strategy" },
  ];

  const filteredProblems =
    selectedCategory === "all"
      ? PROBLEMS
      : PROBLEMS.filter((p) =>
          selectedCategory === "concurrency"
            ? p.category.toLowerCase().includes("concurrency") || p.category.toLowerCase().includes("rate")
            : selectedCategory === "state"
            ? p.category.toLowerCase().includes("state")
            : !p.category.toLowerCase().includes("concurrency") && !p.category.toLowerCase().includes("state")
        );

  return (
    <div className="landing">
      {/* Hero Section */}
      <section className="landingHero">
        <div className="heroCopy">
          <span className="eyebrow">45-MINUTE REAL-TIME LLD INTERVIEW SIMULATOR</span>
          <h1>
            Clarify out loud.<br />
            Model classes on UML.<br />
            Code against hidden stress tests.
          </h1>
          <p>
            Experience realistic Low-Level Design interviews with a Senior Staff AI interviewer.
            Clarify requirements, draft entities and relationships on an interactive canvas, and write
            clean, thread-safe code evaluated against hidden test suites.
          </p>

          <div className="heroActions">
            <button className="primaryCta large" onClick={onStartRandom}>
              ⚡ Start Random 45-Min Mock Round →
            </button>
            <a href="#problems" className="secondaryCta">
              Browse Problem Library ({PROBLEMS.length})
            </a>
          </div>

          <div className="candidatePillMini" onClick={onOpenProfile}>
            <span>👤 Active Candidate ID: <b>{userProfile.name || "Candidate"}</b> ({userProfile.level || "SDE-2"})</span>
            <small>Click to edit profile & view past scorecards</small>
          </div>
        </div>

        <LiveDemo />
      </section>

      {/* 45-Minute Interview Workflow Steps */}
      <section className="howItWorks" id="how">
        <span className="sectionKicker">THE 45-MINUTE INTERVIEW BREAKDOWN</span>
        <h2>How a Real Low-Level Design Round Unfolds</h2>

        <div className="howGrid">
          <div className="howStep">
            <div className="stepNum">01</div>
            <span className="stepTime">⏱️ 00:00 - 07:00</span>
            <h3>Clarification & Scoping</h3>
            <p>
              Chat with your AI interviewer, ask sharp clarifying questions, and establish functional,
              non-functional, and boundary assumptions.
            </p>
          </div>

          <div className="howStep">
            <div className="stepNum">02</div>
            <span className="stepTime">⏱️ 07:00 - 20:00</span>
            <h3>Entities, Methods & UML</h3>
            <p>
              Define classes, encapsulated attributes, and behaviors. Connect ownership and inheritance on the
              live UML canvas to clear the deterministic rubric gate.
            </p>
          </div>

          <div className="howStep">
            <div className="stepNum">03</div>
            <span className="stepTime">⏱️ 20:00 - 40:00</span>
            <h3>Code Implementation</h3>
            <p>
              Auto-generate boilerplate from your UML design and write clean, modular Java/Python code in
              Monaco editor against baseline visible tests.
            </p>
          </div>

          <div className="howStep">
            <div className="stepNum">04</div>
            <span className="stepTime">⏱️ 40:00 - 45:00</span>
            <h3>Hidden Stress Judge</h3>
            <p>
              Submit against hidden capacity loads, concurrency race conditions, and defend your architectural
              decisions during interviewer pushbacks.
            </p>
          </div>
        </div>
      </section>

      {/* Problem Library */}
      <section className="problemsSection" id="problems">
        <div className="problemsHead">
          <div>
            <span className="sectionKicker">CURATED PROBLEM BANK</span>
            <h2>Systems You Will Be Asked to Design</h2>
            <p>Each challenge includes realistic interviewer dialogue, deterministic rubrics, and reference solutions.</p>
          </div>
        </div>

        <div className="problemCardsGrid">
          {filteredProblems.map((prob) => (
            <div className="problemCard" key={prob.id}>
              <div className="probCardTop">
                <span className="categoryBadge">{prob.category}</span>
                <span className={`diffBadge ${prob.difficulty.toLowerCase()}`}>
                  {prob.difficulty}
                </span>
              </div>

              <h3>{prob.title}</h3>
              <p className="probBrief">{prob.brief.slice(0, 130)}...</p>

              <div className="probInterviewer">
                <span className="interviewerAvatarSmall">{prob.interviewer.avatar}</span>
                <span>Interviewer: {prob.interviewer.name} ({prob.interviewer.company})</span>
              </div>

              <div className="probCardFooter">
                <span className="probTime">⏱️ {prob.timeMinutes} mins</span>
                <button
                  className="primaryCta small"
                  onClick={() => onSelectProblem(prob.id)}
                >
                  Start Round →
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Band */}
      <section className="ctaBand">
        <div>
          <h2>Ready to test yourself under real interview conditions?</h2>
          <p>45 minutes. Strict domain modeling gate. Hidden stress cases.</p>
        </div>
        <button className="primaryCta large" onClick={onStartRandom}>
          Start Your Mock Round Now →
        </button>
      </section>

      {/* Footer */}
      <footer className="landingFooter">
        <div className="brand small">CLASSLINE</div>
        <span>The realistic Low-Level Design interview simulator for senior software engineers.</span>
      </footer>
    </div>
  );
}
