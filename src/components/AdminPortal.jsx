import React, { useState } from "react";
import Editor from "@monaco-editor/react";
import { saveCustomProblem, deleteCustomProblem, getAllProblems } from "../data/problems";

const BLANK_PROBLEM = {
  id: "",
  title: "",
  category: "Object-Oriented Design",
  difficulty: "Medium",
  targetRole: "SDE-2 / Senior LLD",
  timeMinutes: 45,
  interviewer: {
    name: "Alex Vance",
    title: "Senior Staff Engineer",
    company: "TechScale Systems",
    avatar: "👨‍💻",
    openingMessage:
      "Hello! Welcome to your Low-Level Design round. Please walk me through how you understand the requirements before designing classes.",
  },
  brief: "",
  clarificationQA: [
    { q: "What are the core requirements and scale?", a: "Support standard production throughput and clean OOP decoupling." },
    { q: "Do we need thread-safety and concurrency handling?", a: "Yes, multiple concurrent requests must be synchronized safely." },
  ],
  defaultRequirements: {
    functional: ["Core state operations", "Dynamic policies"],
    nonFunctional: ["Thread safety", "Open-Closed Principle"],
  },
  rubric: {
    requiredEntities: ["CoreController", "EntityModel", "StrategyPolicy"],
    optionalEntities: ["HelperFactory", "ObserverListener"],
    requiredRelationships: [
      { from: "CoreController", to: "EntityModel", type: "composition" },
      { from: "CoreController", to: "StrategyPolicy", type: "association" },
    ],
    recommendedPatterns: ["Strategy", "Factory", "Singleton"],
    commonMistakes: ["Tight coupling without strategy interface", "Missing thread safety synchronization"],
  },
  suggestedEntities: [
    {
      name: "CoreController",
      type: "class",
      responsibility: "Main orchestrator handling operations and delegating to policies.",
      attributes: ["- id: String", "- isReady: boolean"],
      methods: ["+ execute(): boolean"],
    },
    {
      name: "EntityModel",
      type: "class",
      responsibility: "Represents the core domain entity.",
      attributes: ["- entityId: String"],
      methods: ["+ getId(): String"],
    },
  ],
  starters: {
    java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("SYSTEM_READY");\n    }\n}`,
    python: `print("SYSTEM_READY")`,
  },
  tests: {
    visibleTestCases: [
      { id: "vis_1", description: "Initialize system and verify baseline status", input: "INIT", expectedOutput: "SYSTEM_READY", category: "basic" },
      { id: "vis_2", description: "Execute primary operation", input: "EXECUTE_OP", expectedOutput: "OP_SUCCESS", category: "execution" },
      { id: "vis_3", description: "Query status", input: "GET_STATUS", expectedOutput: "STATUS_OK", category: "query" },
    ],
    hiddenTestCases: [
      { id: "hid_1", description: "Capacity overflow limit rejection", input: "FULL_CAPACITY", expectedOutput: "CAPACITY_EXCEEDED", category: "capacity" },
      { id: "hid_2", description: "Concurrent multi-threaded execution synchronization", input: "CONCURRENT_100_CALLS", expectedOutput: "THREAD_SAFE_RESULT", category: "concurrency" },
      { id: "hid_3", description: "Zero / null input validation check", input: "NULL_INPUT", expectedOutput: "INVALID_ARGUMENT_ERROR", category: "validation" },
      { id: "hid_4", description: "Boundary negative value check", input: "NEGATIVE_VALUE", expectedOutput: "OUT_OF_BOUNDS_ERROR", category: "boundary" },
      { id: "hid_5", description: "Strategy swap policy test", input: "SWAP_STRATEGY", expectedOutput: "NEW_POLICY_APPLIED", category: "strategy" },
      { id: "hid_6", description: "Lifecycle cleanup and memory release", input: "TEARDOWN", expectedOutput: "CLEANUP_SUCCESS", category: "lifecycle" },
      { id: "hid_7", description: "Duplicate operation idempotency check", input: "EXECUTE_TWICE", expectedOutput: "IDEMPOTENT_SUCCESS", category: "idempotency" },
      { id: "hid_8", description: "High volume throughput stress test", input: "BENCHMARK_STRESS", expectedOutput: "HIGH_THROUGHPUT_VERIFIED", category: "performance" },
      { id: "hid_9", description: "State illegal transition exception check", input: "ILLEGAL_STATE_TRANSITION", expectedOutput: "ILLEGAL_STATE_ERROR", category: "state" },
      { id: "hid_10", description: "Observer notification trigger verify", input: "TRIGGER_EVENT", expectedOutput: "OBSERVERS_NOTIFIED", category: "observer" },
      { id: "hid_11", description: "Timeout expiry release check", input: "EXPIRE_SESSION", expectedOutput: "SESSION_EXPIRED", category: "timeout" },
      { id: "hid_12", description: "Subtype polymorphism injection check", input: "INJECT_SUBTYPE", expectedOutput: "POLYMORPHIC_SUCCESS", category: "polymorphism" },
    ],
    edgeCases: [
      { category: "concurrency", hint: "Ensure thread-safety across concurrent updates." },
      { category: "boundary", hint: "Validate inputs against negative/null values." },
    ],
  },
  referenceSolution: {
    patternsExplanation: "Strategy Pattern decouples policy variations from domain controller.",
    fullCode: "// Reference implementation",
  },
};

export default function AdminPortal({
  customProblems,
  onRefreshProblems,
  onStartProblem,
  onClose,
}) {
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [activeTab, setActiveTab] = useState("info"); // "info" | "clarify" | "rubric" | "testcases" | "code"
  const [formData, setFormData] = useState(BLANK_PROBLEM);
  const [isEditing, setIsEditing] = useState(false);
  const [notification, setNotification] = useState("");

  const allProblems = getAllProblems(customProblems);

  const startCreateNew = () => {
    const newId = `custom-problem-${Date.now()}`;
    setFormData({
      ...BLANK_PROBLEM,
      id: newId,
      title: "New Custom LLD Problem",
    });
    setIsEditing(true);
    setSelectedProblem(null);
    setActiveTab("info");
  };

  const handleEditProblem = (prob) => {
    setFormData(JSON.parse(JSON.stringify(prob)));
    setIsEditing(true);
    setSelectedProblem(prob.id);
    setActiveTab("info");
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      alert("Please provide a problem title.");
      return;
    }
    const problemId = formData.id.trim() || `custom-problem-${Date.now()}`;
    const cleanProblem = {
      ...formData,
      id: problemId,
    };
    saveCustomProblem(cleanProblem);
    onRefreshProblems();
    setNotification("✓ Problem saved successfully!");
    setTimeout(() => setNotification(""), 3000);
    setIsEditing(false);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this custom problem?")) {
      deleteCustomProblem(id);
      onRefreshProblems();
      setIsEditing(false);
      setNotification("Problem deleted.");
      setTimeout(() => setNotification(""), 3000);
    }
  };

  // Testcase Helpers
  const addVisibleTest = () => {
    setFormData((prev) => ({
      ...prev,
      tests: {
        ...prev.tests,
        visibleTestCases: [
          ...(prev.tests.visibleTestCases || []),
          {
            id: `vis_${(prev.tests.visibleTestCases?.length || 0) + 1}`,
            description: "New Visible Test Case",
            input: "INPUT_COMMAND",
            expectedOutput: "EXPECTED_RESULT",
            category: "basic",
          },
        ],
      },
    }));
  };

  const addHiddenTest = () => {
    setFormData((prev) => ({
      ...prev,
      tests: {
        ...prev.tests,
        hiddenTestCases: [
          ...(prev.tests.hiddenTestCases || []),
          {
            id: `hid_${(prev.tests.hiddenTestCases?.length || 0) + 1}`,
            description: "New Hidden Stress Test Case",
            input: "STRESS_INPUT",
            expectedOutput: "STRESS_OUTPUT",
            category: "edge-case",
          },
        ],
      },
    }));
  };

  const updateTestcase = (type, index, field, value) => {
    setFormData((prev) => {
      const list = [...(prev.tests[type] || [])];
      list[index] = { ...list[index], [field]: value };
      return {
        ...prev,
        tests: { ...prev.tests, [type]: list },
      };
    });
  };

  const removeTestcase = (type, index) => {
    setFormData((prev) => {
      const list = prev.tests[type].filter((_, i) => i !== index);
      return {
        ...prev,
        tests: { ...prev.tests, [type]: list },
      };
    });
  };

  // JSON Export / Import
  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(customProblems, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "classline_custom_problems.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportJSON = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const imported = JSON.parse(evt.target.result);
        if (Array.isArray(imported)) {
          imported.forEach((p) => saveCustomProblem(p));
          onRefreshProblems();
          alert(`Successfully imported ${imported.length} problem(s)!`);
        } else {
          alert("Invalid file format. Expected a JSON array of problems.");
        }
      } catch (err) {
        alert("Error parsing JSON file: " + err.message);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="modalOverlay adminOverlay">
      <div className="modalCard adminModal">
        <div className="modalHead">
          <div>
            <span className="eyebrow">ADMINISTRATION PORTAL</span>
            <h2>LLD Problem Creation & Management Studio</h2>
            <p>Create custom LLD challenges with rubrics, 2–3 visible tests, and 10–13 hidden stress test cases.</p>
          </div>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <button className="secondaryCta small" onClick={handleExportJSON} title="Export all custom problems to JSON">
              📥 Export JSON
            </button>
            <label className="secondaryCta small" style={{ cursor: "pointer" }} title="Import problems from JSON file">
              📤 Import JSON
              <input type="file" accept=".json" onChange={handleImportJSON} style={{ display: "none" }} />
            </label>
            <button className="closeBtn" onClick={onClose}>
              ✕
            </button>
          </div>
        </div>

        {notification && <div className="adminNotification">{notification}</div>}

        <div className="adminLayout">
          {/* Left Sidebar: Problem List */}
          <div className="adminSidebar">
            <div className="adminSidebarHead">
              <b>Problem Library ({allProblems.length})</b>
              <button className="primaryCta small" onClick={startCreateNew}>
                + New Problem
              </button>
            </div>

            <div className="adminProblemList">
              {allProblems.map((prob) => {
                const isCustom = customProblems.some((cp) => cp.id === prob.id);
                return (
                  <div
                    key={prob.id}
                    className={`adminProblemItem ${selectedProblem === prob.id ? "active" : ""}`}
                    onClick={() => handleEditProblem(prob)}
                  >
                    <div className="adminItemTop">
                      <span className="adminItemTitle">{prob.title}</span>
                      {isCustom ? (
                        <span className="badge good">Custom</span>
                      ) : (
                        <span className="badge">Built-in</span>
                      )}
                    </div>
                    <span className="adminItemSub">
                      {prob.category} · {prob.difficulty}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Editor Area */}
          <div className="adminEditorArea">
            {isEditing ? (
              <form onSubmit={handleSave} className="adminForm">
                {/* Editor Tabs */}
                <div className="adminTabs">
                  <button
                    type="button"
                    className={`adminTab ${activeTab === "info" ? "active" : ""}`}
                    onClick={() => setActiveTab("info")}
                  >
                    1. Metadata & Interviewer
                  </button>
                  <button
                    type="button"
                    className={`adminTab ${activeTab === "clarify" ? "active" : ""}`}
                    onClick={() => setActiveTab("clarify")}
                  >
                    2. Clarifications & Scope
                  </button>
                  <button
                    type="button"
                    className={`adminTab ${activeTab === "rubric" ? "active" : ""}`}
                    onClick={() => setActiveTab("rubric")}
                  >
                    3. LLD Rubric
                  </button>
                  <button
                    type="button"
                    className={`adminTab ${activeTab === "testcases" ? "active" : ""}`}
                    onClick={() => setActiveTab("testcases")}
                  >
                    4. Test Cases ({formData.tests?.visibleTestCases?.length || 0} Vis / {formData.tests?.hiddenTestCases?.length || 0} Hid)
                  </button>
                  <button
                    type="button"
                    className={`adminTab ${activeTab === "code" ? "active" : ""}`}
                    onClick={() => setActiveTab("code")}
                  >
                    5. Starters & Reference
                  </button>
                </div>

                <div className="adminTabContent">
                  {/* TAB 1: METADATA */}
                  {activeTab === "info" && (
                    <div className="adminTabSection">
                      <div className="formGrid">
                        <div className="formGroup">
                          <label>Problem Unique ID</label>
                          <input
                            type="text"
                            value={formData.id}
                            onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                            placeholder="e.g. distributed-file-system"
                            required
                          />
                        </div>
                        <div className="formGroup">
                          <label>Problem Title</label>
                          <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            placeholder="e.g. Design an In-Memory File System"
                            required
                          />
                        </div>
                      </div>

                      <div className="formGrid">
                        <div className="formGroup">
                          <label>Category</label>
                          <select
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                          >
                            <option value="Object-Oriented Design & State">Object-Oriented Design & State</option>
                            <option value="Concurrency & Distributed Locks">Concurrency & Distributed Locks</option>
                            <option value="State Machine & Algorithms">State Machine & Algorithms</option>
                            <option value="Observer & Event Routing">Observer & Event Routing</option>
                            <option value="Data Structures & Algorithms">Data Structures & Algorithms</option>
                          </select>
                        </div>
                        <div className="formGroup">
                          <label>Difficulty</label>
                          <select
                            value={formData.difficulty}
                            onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                          >
                            <option value="Easy-Medium">Easy-Medium</option>
                            <option value="Medium">Medium</option>
                            <option value="Hard">Hard</option>
                          </select>
                        </div>
                      </div>

                      <div className="formGroup">
                        <label>Ambiguous Interviewer Problem Statement / Brief</label>
                        <textarea
                          rows={4}
                          value={formData.brief}
                          onChange={(e) => setFormData({ ...formData, brief: e.target.value })}
                          placeholder="State the high-level system requirements as presented in a real interview..."
                          required
                        />
                      </div>

                      <h4 style={{ margin: "16px 0 8px", color: "#65d6a0" }}>Interviewer Persona</h4>
                      <div className="formGrid">
                        <div className="formGroup">
                          <label>Interviewer Avatar & Name</label>
                          <div style={{ display: "flex", gap: "8px" }}>
                            <input
                              type="text"
                              style={{ width: "60px", textAlign: "center" }}
                              value={formData.interviewer?.avatar || "👨‍💻"}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  interviewer: { ...formData.interviewer, avatar: e.target.value },
                                })
                              }
                            />
                            <input
                              type="text"
                              value={formData.interviewer?.name || ""}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  interviewer: { ...formData.interviewer, name: e.target.value },
                                })
                              }
                              placeholder="e.g. Sarah Connor"
                            />
                          </div>
                        </div>
                        <div className="formGroup">
                          <label>Company & Title</label>
                          <input
                            type="text"
                            value={formData.interviewer?.company || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                interviewer: { ...formData.interviewer, company: e.target.value },
                              })
                            }
                            placeholder="e.g. Staff Engineer @ CloudCore"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: CLARIFICATION Q&A */}
                  {activeTab === "clarify" && (
                    <div className="adminTabSection">
                      <div className="sectionHeadWithBtn">
                        <label>Interviewer Clarification Q&A Knowledge Base</label>
                        <button
                          type="button"
                          className="primaryCta small"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              clarificationQA: [
                                ...(formData.clarificationQA || []),
                                { q: "New Question?", a: "Interviewer Answer..." },
                              ],
                            })
                          }
                        >
                          + Add Q&A
                        </button>
                      </div>

                      {(formData.clarificationQA || []).map((qa, i) => (
                        <div className="adminItemCard" key={i}>
                          <input
                            type="text"
                            value={qa.q}
                            placeholder="Candidate question (e.g. What scale?)"
                            onChange={(e) => {
                              const copy = [...formData.clarificationQA];
                              copy[i].q = e.target.value;
                              setFormData({ ...formData, clarificationQA: copy });
                            }}
                          />
                          <textarea
                            rows={2}
                            value={qa.a}
                            placeholder="Interviewer clarification response"
                            onChange={(e) => {
                              const copy = [...formData.clarificationQA];
                              copy[i].a = e.target.value;
                              setFormData({ ...formData, clarificationQA: copy });
                            }}
                          />
                          <button
                            type="button"
                            className="iconBtn delete"
                            onClick={() => {
                              const copy = formData.clarificationQA.filter((_, idx) => idx !== i);
                              setFormData({ ...formData, clarificationQA: copy });
                            }}
                          >
                            × Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* TAB 3: RUBRIC */}
                  {activeTab === "rubric" && (
                    <div className="adminTabSection">
                      <div className="formGroup">
                        <label>Required Entities (Comma-separated)</label>
                        <input
                          type="text"
                          value={(formData.rubric?.requiredEntities || []).join(", ")}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              rubric: {
                                ...formData.rubric,
                                requiredEntities: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                              },
                            })
                          }
                          placeholder="e.g. FileSystem, File, Directory, Permission"
                        />
                      </div>

                      <div className="formGroup">
                        <label>Recommended Design Patterns (Comma-separated)</label>
                        <input
                          type="text"
                          value={(formData.rubric?.recommendedPatterns || []).join(", ")}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              rubric: {
                                ...formData.rubric,
                                recommendedPatterns: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                              },
                            })
                          }
                          placeholder="e.g. Composite, Strategy, Factory"
                        />
                      </div>
                    </div>
                  )}

                  {/* TAB 4: TEST CASES (2-3 VISIBLE + 10-13 HIDDEN) */}
                  {activeTab === "testcases" && (
                    <div className="adminTabSection">
                      {/* Visible Tests */}
                      <div className="sectionHeadWithBtn">
                        <label>Visible Test Cases (2–3 Cases)</label>
                        <button type="button" className="primaryCta small" onClick={addVisibleTest}>
                          + Add Visible Test
                        </button>
                      </div>

                      {(formData.tests?.visibleTestCases || []).map((tc, idx) => (
                        <div className="adminTestCard" key={idx}>
                          <div className="adminTestHeader">
                            <b>Visible Test {idx + 1}</b>
                            <button type="button" className="iconBtn" onClick={() => removeTestcase("visibleTestCases", idx)}>
                              ×
                            </button>
                          </div>
                          <input
                            type="text"
                            value={tc.description}
                            placeholder="Description"
                            onChange={(e) => updateTestcase("visibleTestCases", idx, "description", e.target.value)}
                          />
                          <div className="formGrid">
                            <input
                              type="text"
                              value={tc.input}
                              placeholder="Input parameter"
                              onChange={(e) => updateTestcase("visibleTestCases", idx, "input", e.target.value)}
                            />
                            <input
                              type="text"
                              value={tc.expectedOutput}
                              placeholder="Expected output"
                              onChange={(e) => updateTestcase("visibleTestCases", idx, "expectedOutput", e.target.value)}
                            />
                          </div>
                        </div>
                      ))}

                      {/* Hidden Tests */}
                      <div className="sectionHeadWithBtn" style={{ marginTop: "24px" }}>
                        <label>Hidden Stress Test Cases (10–13 Cases)</label>
                        <button type="button" className="primaryCta small" onClick={addHiddenTest}>
                          + Add Hidden Test
                        </button>
                      </div>

                      {(formData.tests?.hiddenTestCases || []).map((tc, idx) => (
                        <div className="adminTestCard hidden" key={idx}>
                          <div className="adminTestHeader">
                            <b>Hidden Test {idx + 1} [{tc.category || "edge"}]</b>
                            <button type="button" className="iconBtn" onClick={() => removeTestcase("hiddenTestCases", idx)}>
                              ×
                            </button>
                          </div>
                          <input
                            type="text"
                            value={tc.description}
                            placeholder="Stress / edge scenario description"
                            onChange={(e) => updateTestcase("hiddenTestCases", idx, "description", e.target.value)}
                          />
                          <div className="formGrid">
                            <input
                              type="text"
                              value={tc.input}
                              placeholder="Stress input"
                              onChange={(e) => updateTestcase("hiddenTestCases", idx, "input", e.target.value)}
                            />
                            <input
                              type="text"
                              value={tc.expectedOutput}
                              placeholder="Expected stress output"
                              onChange={(e) => updateTestcase("hiddenTestCases", idx, "expectedOutput", e.target.value)}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* TAB 5: STARTER CODE */}
                  {activeTab === "code" && (
                    <div className="adminTabSection">
                      <label>Java Starter Skeleton</label>
                      <div className="monacoWrapper" style={{ height: "300px", marginBottom: "16px" }}>
                        <Editor
                          height="300px"
                          theme="vs-dark"
                          language="java"
                          value={formData.starters?.java || ""}
                          onChange={(val) =>
                            setFormData({
                              ...formData,
                              starters: { ...formData.starters, java: val || "" },
                            })
                          }
                          options={{ fontSize: 12.5, minimap: { enabled: false } }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="adminFormFooter">
                  {selectedProblem && (
                    <button
                      type="button"
                      className="primaryCta"
                      style={{ background: "#2563eb", color: "#fff" }}
                      onClick={() => onStartProblem(formData.id)}
                    >
                      🚀 Test This Problem in 45-Min Round
                    </button>
                  )}
                  {customProblems.some((p) => p.id === formData.id) && (
                    <button
                      type="button"
                      className="ghostBtn"
                      style={{ color: "#ff8d8d" }}
                      onClick={() => handleDelete(formData.id)}
                    >
                      Delete Problem
                    </button>
                  )}
                  <button type="submit" className="primaryCta large">
                    💾 Save Problem & Update Bank
                  </button>
                </div>
              </form>
            ) : (
              <div className="emptyStateLarge">
                <h3>Select a problem from the left or create a new one</h3>
                <p>Add custom LLD questions, rubrics, 2–3 visible test cases, and 10–13 hidden stress tests.</p>
                <button className="primaryCta" style={{ marginTop: "16px" }} onClick={startCreateNew}>
                  + Create New LLD Problem
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
