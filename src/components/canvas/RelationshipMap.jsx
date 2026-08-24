import React, { useEffect, useRef, useState } from "react";

const REL_SYMBOLS = {
  composition: { symbol: "♦──", label: "Composition (owns)", color: "#f0a06b" },
  aggregation: { symbol: "◇──", label: "Aggregation (has-a)", color: "#77b8d2" },
  inheritance: { symbol: "◁──", label: "Inheritance (extends)", color: "#a78bfa" },
  association: { symbol: "──>", label: "Association (uses)", color: "#65d6a0" },
  implementation: { symbol: "◁┈┈", label: "Implementation (implements)", color: "#f472b6" },
};

export default function RelationshipMap({
  entities = [],
  relationships = [],
  activeIndex = -1,
  onConnect,
  readOnly = false,
}) {
  const named = entities.filter((e) => e.name && e.name.trim());
  const canvasRef = useRef(null);
  const [selected, setSelected] = useState(null);
  const [dragging, setDragging] = useState(null);
  const [positions, setPositions] = useState({});

  // Initialize and preserve node positions on the canvas
  useEffect(() => {
    setPositions((current) =>
      named.reduce((map, entity, index) => {
        const key = entity.name.trim();
        if (current[key]) {
          return { ...map, [key]: current[key] };
        }
        // Nice grid distribution
        const cols = 2;
        const col = index % cols;
        const row = Math.floor(index / cols);
        return {
          ...map,
          [key]: {
            x: 90 + col * 200,
            y: 45 + row * 85,
          },
        };
      }, {})
    );
  }, [entities.map((e) => e.name).join(",")]);

  const completedRels = relationships.filter(
    (rel) => rel.from && rel.to && rel.from.trim() && rel.to.trim()
  );

  const chooseNode = (name) => {
    if (readOnly) return;
    if (selected && selected !== name) {
      if (onConnect) onConnect(selected, name);
      setSelected(null);
    } else {
      setSelected(name);
    }
  };

  const moveNode = (event, name) => {
    if (readOnly || !canvasRef.current) return;
    const bounds = canvasRef.current.getBoundingClientRect();
    const x = Math.max(
      60,
      Math.min(340, ((event.clientX - bounds.left) / bounds.width) * 400)
    );
    const y = Math.max(
      30,
      Math.min(230, ((event.clientY - bounds.top) / bounds.height) * 260)
    );
    setPositions((curr) => ({ ...curr, [name]: { x, y } }));
  };

  const autoLayout = () => {
    const newPos = {};
    const total = named.length;
    if (total === 0) return;
    
    // Circular / elliptical layout
    const centerX = 200;
    const centerY = 130;
    const radiusX = Math.min(130, 70 + total * 10);
    const radiusY = Math.min(85, 45 + total * 8);

    named.forEach((entity, idx) => {
      const angle = (idx / total) * 2 * Math.PI - Math.PI / 2;
      const key = entity.name.trim();
      newPos[key] = {
        x: Math.round(centerX + radiusX * Math.cos(angle)),
        y: Math.round(centerY + radiusY * Math.sin(angle)),
      };
    });
    setPositions(newPos);
  };

  return (
    <section className="mapPanel panel">
      <div className="panelHead">
        <div>
          <span className="sectionKicker">LIVE UML CANVAS</span>
          <h2>Interactive Class Diagram</h2>
          <p>
            {selected
              ? `Select target entity to connect from "${selected}".`
              : readOnly
              ? "Live visual diagram of classes & relationships."
              : "Drag nodes to organize. Click two nodes to create a relationship."}
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {!readOnly && named.length > 2 && (
            <button className="ghostBtn" onClick={autoLayout} title="Auto arrange classes">
              ⚡ Auto Layout
            </button>
          )}
          <span className="mapCount">
            {completedRels.length} link{completedRels.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      <div
        className="mapCanvas"
        ref={canvasRef}
        onPointerMove={(e) => dragging && moveNode(e, dragging)}
        onPointerUp={() => setDragging(null)}
        onPointerLeave={() => setDragging(null)}
      >
        <svg
          viewBox="0 0 400 260"
          role="img"
          aria-label="Interactive UML Class Diagram"
          style={{ width: "100%", height: "100%", minHeight: "220px" }}
        >
          <defs>
            <marker
              id="arrow-association"
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="4"
              orient="auto"
            >
              <path d="M0,1 L7,4 L0,7" fill="none" stroke="#65d6a0" strokeWidth="1.5" />
            </marker>
            <marker
              id="arrow-inheritance"
              markerWidth="10"
              markerHeight="10"
              refX="9"
              refY="5"
              orient="auto"
            >
              <polygon points="0,1 9,5 0,9" fill="#14201f" stroke="#a78bfa" strokeWidth="1.5" />
            </marker>
            <marker
              id="arrow-composition"
              markerWidth="12"
              markerHeight="8"
              refX="11"
              refY="4"
              orient="auto"
            >
              <polygon points="0,4 6,1 11,4 6,7" fill="#f0a06b" stroke="#f0a06b" strokeWidth="1" />
            </marker>
            <marker
              id="arrow-aggregation"
              markerWidth="12"
              markerHeight="8"
              refX="11"
              refY="4"
              orient="auto"
            >
              <polygon points="0,4 6,1 11,4 6,7" fill="#14201f" stroke="#77b8d2" strokeWidth="1.5" />
            </marker>
          </defs>

          {/* Render relationships */}
          {completedRels.map((rel, index) => {
            const start = positions[rel.from.trim()];
            const end = positions[rel.to.trim()];
            if (!start || !end) return null;

            const isComposite = rel.type === "composition";
            const isInheritance = rel.type === "inheritance";
            const isAggregation = rel.type === "aggregation";
            
            let marker = "url(#arrow-association)";
            let strokeColor = "#65d6a0";
            if (isComposite) {
              marker = "url(#arrow-composition)";
              strokeColor = "#f0a06b";
            } else if (isInheritance) {
              marker = "url(#arrow-inheritance)";
              strokeColor = "#a78bfa";
            } else if (isAggregation) {
              marker = "url(#arrow-aggregation)";
              strokeColor = "#77b8d2";
            }

            const midX = (start.x + end.x) / 2;
            const midY = (start.y + end.y) / 2;

            return (
              <g
                className={index === activeIndex ? "edge active" : "edge"}
                key={`${rel.from}-${rel.to}-${index}`}
              >
                <line
                  x1={start.x}
                  y1={start.y}
                  x2={end.x}
                  y2={end.y}
                  stroke={strokeColor}
                  strokeWidth={index === activeIndex ? "2.5" : "1.6"}
                  strokeDasharray={rel.type === "implementation" ? "4 3" : undefined}
                  markerEnd={marker}
                />
                <rect
                  x={midX - 26}
                  y={midY - 10}
                  width="52"
                  height="14"
                  rx="3"
                  fill="#0b1312"
                  opacity="0.85"
                />
                <text
                  x={midX}
                  y={midY}
                  fill={strokeColor}
                  textAnchor="middle"
                  fontSize="7.5"
                  fontWeight="600"
                  dominantBaseline="central"
                >
                  {rel.type ? rel.type.slice(0, 7) : "uses"}
                </text>
              </g>
            );
          })}

          {/* Render Entity Nodes */}
          {named.map((entity) => {
            const name = entity.name.trim();
            const point = positions[name];
            if (!point) return null;

            const isSelected = selected === name;
            const methodCount = (entity.methods || []).filter((m) => m && m.trim()).length;
            const attrCount = (entity.attributes || []).filter((a) => a && a.trim()).length;
            const typeLabel = entity.type === "interface" ? "«interface»" : entity.type === "enum" ? "«enum»" : "«class»";

            return (
              <g
                className={`node ${isSelected ? "selected" : ""}`}
                key={entity.id || name}
                transform={`translate(${point.x - 56},${point.y - 22})`}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  if (!readOnly) {
                    setDragging(name);
                    chooseNode(name);
                  }
                }}
                style={{ cursor: readOnly ? "default" : "grab" }}
              >
                <rect
                  width="112"
                  height="44"
                  rx="6"
                  fill={isSelected ? "#1b3d34" : "#132320"}
                  stroke={isSelected ? "#65d6a0" : "#2d4841"}
                  strokeWidth={isSelected ? "2" : "1.2"}
                />
                <text
                  x="56"
                  y="12"
                  fill="#78998e"
                  fontSize="7"
                  textAnchor="middle"
                  fontFamily="Space Grotesk, sans-serif"
                >
                  {typeLabel}
                </text>
                <text
                  x="56"
                  y="26"
                  fill="#e4efeb"
                  fontSize="10"
                  fontWeight="700"
                  textAnchor="middle"
                >
                  {name.length > 15 ? name.slice(0, 14) + "…" : name}
                </text>
                <text
                  x="56"
                  y="38"
                  fill="#94a9a1"
                  fontSize="7"
                  textAnchor="middle"
                >
                  {attrCount} attr · {methodCount} meth
                </text>
              </g>
            );
          })}

          {!named.length && (
            <text
              className="mapEmpty"
              x="200"
              y="130"
              textAnchor="middle"
              fill="#6a8279"
              fontSize="12"
            >
              Add domain entities to populate the live UML canvas
            </text>
          )}
        </svg>
      </div>

      <div className="umlLegend">
        <span style={{ color: "#f0a06b" }}>♦ Composition</span>
        <span style={{ color: "#77b8d2" }}>◇ Aggregation</span>
        <span style={{ color: "#a78bfa" }}>◁ Inheritance</span>
        <span style={{ color: "#65d6a0" }}>──→ Association</span>
      </div>
    </section>
  );
}
