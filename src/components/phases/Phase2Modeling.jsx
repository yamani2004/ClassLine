import React, { useState, useMemo } from "react";
import RelationshipMap from "../canvas/RelationshipMap";
import { playChime } from "../../utils/audio";

export default function Phase2Modeling({
  problem,
  entities,
  setEntities,
  relationships,
  setRelationships,
  onProceedToCode,
  onGenerateBoilerplate,
}) {
  const [activeRelIndex, setActiveRelIndex] = useState(-1);
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const [interviewerFeedback, setInterviewerFeedback] = useState("");

  // Real-time deterministic rubric validation
  const deterministicRubric = useMemo(() => {
    const names = new Set(entities.map((e) => e.name.trim().toLowerCase()));
    const requiredEntities = problem.rubric.requiredEntities || [];
    const missingEntities = requiredEntities.filter((x) => !names.has(x.toLowerCase()));

    const requiredRels = problem.rubric.requiredRelationships || [];
    const missingRels = requiredRels.filter(
      (req) =>
        !relationships.some(
          (r) =>
            r.from.trim().toLowerCase() === req.from.toLowerCase() &&
            r.to.trim().toLowerCase() === req.to.toLowerCase() &&
            (!req.type || r.type === req.type)
        )
    );

    const isReady = missingEntities.length === 0;

    return {
      requiredCount: requiredEntities.length,
      identifiedCount: requiredEntities.length - missingEntities.length,
      missingEntities,
      missingRels,
      isReady,
    };
  }, [entities, relationships, problem]);

  // Request Interviewer Approval to Code
  const requestApprovalToCode = () => {
    if (deterministicRubric.isReady) {
      setInterviewerFeedback(
        `"Excellent job! Your domain model defines all ${deterministicRubric.requiredCount} core abstractions and the UML relationships have clear ownership boundaries. You are approved to proceed to Phase 3. Please code the complete solution."`
      );
      playChime("pass");
    } else {
      setInterviewerFeedback(
        `"You've made a good start, but notice you're still missing: ${deterministicRubric.missingEntities.join(", ")}. In a real interview, I'd want to see where this responsibility lives before coding. You can proceed if you're ready, but consider adding these classes."`
      );
      playChime("fail");
    }
    setShowApprovalDialog(true);
  };

  // Entity Management
  const addEntity = () => {
    const newId = crypto.randomUUID();
    setEntities((prev) => [
      ...prev,
      {
        id: newId,
        name: "",
        type: "class",
        responsibility: "",
        attributes: [""],
        methods: [""],
        patterns: [],
      },
    ]);
  };

  const addSuggestedEntity = (sug) => {
    if (entities.some((e) => e.name.trim().toLowerCase() === sug.name.toLowerCase())) {
      return;
    }
    const newEntity = {
      id: crypto.randomUUID(),
      name: sug.name,
      type: sug.type || "class",
      responsibility: sug.responsibility || "",
      attributes: [...(sug.attributes || [""])],
      methods: [...(sug.methods || [""])],
      patterns: [],
    };
    setEntities((prev) => [...prev, newEntity]);
    playChime("phase");
  };

  const updateEntity = (id, patch) => {
    setEntities((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  };

  const removeEntity = (id) => {
    const entity = entities.find((e) => e.id === id);
    if (entity && entity.name) {
      setRelationships((prev) =>
        prev.filter((r) => r.from !== entity.name && r.to !== entity.name)
      );
    }
    setEntities((prev) => prev.filter((e) => e.id !== id));
  };

  // Attributes / Methods helpers
  const handleListChange = (id, field, index, value) => {
    setEntities((prev) =>
      prev.map((e) => {
        if (e.id !== id) return e;
        const copy = [...e[field]];
        copy[index] = value;
        return { ...e, [field]: copy };
      })
    );
  };

  const addListItem = (id, field) => {
    setEntities((prev) =>
      prev.map((e) => (e.id === id ? { ...e, [field]: [...e[field], ""] } : e))
    );
  };

  const removeListItem = (id, field, index) => {
    setEntities((prev) =>
      prev.map((e) => {
        if (e.id !== id) return e;
        const copy = e[field].filter((_, i) => i !== index);
        return { ...e, [field]: copy.length > 0 ? copy : [""] };
      })
    );
  };

  // Relationship Management
  const addRelationship = () => {
    setRelationships((prev) => [
      ...prev,
      { from: "", to: "", type: "association" },
    ]);
  };

  const updateRelationship = (index, patch) => {
    setRelationships((prev) =>
      prev.map((r, i) => (i === index ? { ...r, ...patch } : r))
    );
  };

  const removeRelationship = (index) => {
    setRelationships((prev) => prev.filter((_, i) => i !== index));
  };

  const handleConnectNodes = (from, to) => {
    if (relationships.some((r) => r.from === from && r.to === to)) return;
    setRelationships((prev) => [
      ...prev,
      { from, to, type: "association" },
    ]);
    playChime("phase");
  };

  return (
    <div className="phase2Container">
      <div className="phase2Grid">
        {/* Left Column: Entity & Class Builder */}
        <div className="entityBuilderCol">
          <section className="panel">
            <div className="panelHead">
              <div>
                <span className="sectionKicker">DOMAIN OBJECTS & CLASSES</span>
                <h2>Entities, Methods & Responsibilities</h2>
                <p>Define classes, interfaces, encapsulated attributes, and methods.</p>
              </div>
              <button className="primaryCta" onClick={addEntity}>
                + Add Class / Entity
              </button>
            </div>

            {/* Quick Suggested Entities */}
            {problem.suggestedEntities && (
              <div className="suggestionsBar">
                <span className="sugLabel">Recommended Domain Abstractions:</span>
                <div className="sugChips">
                  {problem.suggestedEntities.map((sug) => {
                    const isAdded = entities.some(
                      (e) => e.name.trim().toLowerCase() === sug.name.toLowerCase()
                    );
                    return (
                      <button
                        key={sug.name}
                        className={`sugChip ${isAdded ? "added" : ""}`}
                        onClick={() => addSuggestedEntity(sug)}
                        disabled={isAdded}
                      >
                        {isAdded ? "✓ " : "+ "}
                        {sug.name}
                        <small>({sug.type || "class"})</small>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Entity Cards List */}
            <div className="entityCardList">
              {entities.map((entity) => (
                <div className="entityCard" key={entity.id}>
                  <div className="entityCardHeader">
                    <div className="entityTitleRow">
                      <select
                        value={entity.type || "class"}
                        onChange={(e) => updateEntity(entity.id, { type: e.target.value })}
                        className="entityTypePill"
                      >
                        <option value="class">Class</option>
                        <option value="interface">Interface</option>
                        <option value="enum">Enum</option>
                        <option value="abstract_class">Abstract Class</option>
                      </select>
                      <input
                        type="text"
                        className="entityNameInput"
                        placeholder="Entity Name (e.g. ParkingSpot)"
                        value={entity.name}
                        onChange={(e) => updateEntity(entity.id, { name: e.target.value })}
                      />
                    </div>
                    <button
                      className="iconBtn delete"
                      onClick={() => removeEntity(entity.id)}
                      title="Delete entity"
                    >
                      ×
                    </button>
                  </div>

                  <input
                    type="text"
                    className="entityRespInput"
                    placeholder="Single responsibility (e.g. Tracks slot occupancy and accepts vehicle)"
                    value={entity.responsibility || ""}
                    onChange={(e) =>
                      updateEntity(entity.id, { responsibility: e.target.value })
                    }
                  />

                  {/* Attributes and Methods Grid */}
                  <div className="attrMethodGrid">
                    {/* Attributes */}
                    <div className="subListCol">
                      <div className="subListHead">
                        <label>ATTRIBUTES</label>
                        <button
                          className="ghostBtn small"
                          onClick={() => addListItem(entity.id, "attributes")}
                        >
                          + attr
                        </button>
                      </div>
                      {entity.attributes.map((attr, idx) => (
                        <div className="itemRow" key={idx}>
                          <input
                            type="text"
                            placeholder="- spotId: String"
                            value={attr}
                            onChange={(e) =>
                              handleListChange(entity.id, "attributes", idx, e.target.value)
                            }
                          />
                          {entity.attributes.length > 1 && (
                            <button
                              className="itemDelete"
                              onClick={() => removeListItem(entity.id, "attributes", idx)}
                            >
                              ×
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Methods */}
                    <div className="subListCol">
                      <div className="subListHead">
                        <label>METHODS & BEHAVIORS</label>
                        <button
                          className="ghostBtn small"
                          onClick={() => addListItem(entity.id, "methods")}
                        >
                          + method
                        </button>
                      </div>
                      {entity.methods.map((method, idx) => (
                        <div className="itemRow" key={idx}>
                          <input
                            type="text"
                            placeholder="+ park(vehicle): boolean"
                            value={method}
                            onChange={(e) =>
                              handleListChange(entity.id, "methods", idx, e.target.value)
                            }
                          />
                          {entity.methods.length > 1 && (
                            <button
                              className="itemDelete"
                              onClick={() => removeListItem(entity.id, "methods", idx)}
                            >
                              ×
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}

              {entities.length === 0 && (
                <div className="emptyStateLarge">
                  <h3>Start Domain Modeling</h3>
                  <p>Click "+ Add Class / Entity" or pick from the recommended abstractions above.</p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Column: UML Diagram Canvas & Rubric Gate */}
        <div className="canvasCol">
          {/* Interactive UML Canvas */}
          <RelationshipMap
            entities={entities}
            relationships={relationships}
            activeIndex={activeRelIndex}
            onConnect={handleConnectNodes}
          />

          {/* Relationship Builder Controls */}
          <section className="panel relControlsPanel">
            <div className="panelHead">
              <div>
                <span className="sectionKicker">UML RELATIONSHIPS</span>
                <h2>Class Connections</h2>
              </div>
              <button className="ghostBtn" onClick={addRelationship}>
                + Add Connection
              </button>
            </div>

            <div className="relList">
              {relationships.map((rel, idx) => (
                <div
                  className="relRow"
                  key={idx}
                  onMouseEnter={() => setActiveRelIndex(idx)}
                  onMouseLeave={() => setActiveRelIndex(-1)}
                >
                  <input
                    type="text"
                    placeholder="From class"
                    value={rel.from}
                    onChange={(e) => updateRelationship(idx, { from: e.target.value })}
                  />
                  <select
                    value={rel.type}
                    onChange={(e) => updateRelationship(idx, { type: e.target.value })}
                  >
                    <option value="composition">Composition (owns)</option>
                    <option value="aggregation">Aggregation (has-a)</option>
                    <option value="inheritance">Inheritance (is-a)</option>
                    <option value="association">Association (uses)</option>
                    <option value="implementation">Implements (interface)</option>
                  </select>
                  <input
                    type="text"
                    placeholder="To class"
                    value={rel.to}
                    onChange={(e) => updateRelationship(idx, { to: e.target.value })}
                  />
                  <button
                    className="iconBtn delete"
                    onClick={() => removeRelationship(idx)}
                  >
                    ×
                  </button>
                </div>
              ))}
              {relationships.length === 0 && (
                <div className="emptySmall">
                  No relationships yet. Click two entities on the canvas or click "+ Add Connection".
                </div>
              )}
            </div>
          </section>

          {/* Deterministic Rubric & SOLID Gate */}
          <section className="panel rubricGatePanel">
            <div className="rubricHead">
              <span className="sectionKicker">READINESS GATE</span>
              <h2>Design Completeness Check</h2>
              <div className="scoreBadge">
                <b>{deterministicRubric.identifiedCount}</b>
                <span>/ {deterministicRubric.requiredCount} required entities</span>
              </div>
            </div>

            {deterministicRubric.missingEntities.length > 0 ? (
              <div className="alertBox warn">
                <b>Missing Core Entities:</b> {deterministicRubric.missingEntities.join(", ")}
                <p>An interviewer will expect these core abstractions before code opens.</p>
              </div>
            ) : (
              <div className="alertBox success">
                ✓ All core domain entities identified! Design holds strong.
              </div>
            )}

            {problem.rubric.commonMistakes && (
              <div className="mistakesBox">
                <span className="mistakesTitle">💡 Common Interview Anti-Patterns:</span>
                <ul>
                  {problem.rubric.commonMistakes.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="gateActionButtons">
              <button
                className="secondaryCta"
                onClick={() => {
                  onGenerateBoilerplate();
                  playChime("pass");
                }}
                title="Generates starter code directly from your defined entities & methods"
              >
                ⚡ Sync Code Skeleton from My Design
              </button>
              <button
                className="primaryCta large"
                onClick={requestApprovalToCode}
              >
                💬 Ask Interviewer for Permission to Start Coding →
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Interviewer Approval Gate Modal */}
      {showApprovalDialog && (
        <div className="modalOverlay" onClick={() => setShowApprovalDialog(false)}>
          <div className="modalCard approvalModal" onClick={(e) => e.stopPropagation()}>
            <div className="modalHead">
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <span className="avatarLarge">{problem.interviewer.avatar}</span>
                <div>
                  <span className="eyebrow">INTERVIEWER DESIGN REVIEW</span>
                  <h2>{problem.interviewer.name} ({problem.interviewer.title})</h2>
                </div>
              </div>
              <button className="closeBtn" onClick={() => setShowApprovalDialog(false)}>
                ✕
              </button>
            </div>

            <div className="approvalBody">
              <div className="quoteCard">
                <p>{interviewerFeedback}</p>
              </div>

              <div className="approvalChecklist">
                <div className="checkRow">
                  <span>Core Entities Identified:</span>
                  <b>{deterministicRubric.identifiedCount}/{deterministicRubric.requiredCount}</b>
                </div>
                <div className="checkRow">
                  <span>Relationships Drawn:</span>
                  <b>{relationships.length} links</b>
                </div>
                <div className="checkRow">
                  <span>Full Implementation Expected:</span>
                  <b style={{ color: "#65d6a0" }}>YES (All 15 test cases)</b>
                </div>
              </div>
            </div>

            <div className="modalFooter">
              <button className="ghostBtn" onClick={() => setShowApprovalDialog(false)}>
                Refine Design More
              </button>
              <button
                className="primaryCta large"
                onClick={() => {
                  setShowApprovalDialog(false);
                  onProceedToCode();
                }}
              >
                Start Coding Solution (Phase 3) →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
