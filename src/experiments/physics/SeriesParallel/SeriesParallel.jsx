import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./SeriesParallel.css";

const stages = ["Introduction", "Equipment", "Guided Experiment", "Free Experiment", "Results & Quiz"];

const questions = [
  { question: "In a series circuit, which quantity is the same through every resistor?", options: ["Voltage", "Current", "Resistance", "Power"], answer: 1 },
  { question: "In a parallel circuit, which quantity is the same across every branch?", options: ["Current", "Resistance", "Voltage", "Power"], answer: 2 },
  { question: "What is the equivalent resistance of 10 Ω and 20 Ω resistors connected in series?", options: ["6.67 Ω", "10 Ω", "20 Ω", "30 Ω"], answer: 3 },
  { question: "When another resistor is added in parallel, equivalent resistance generally:", options: ["Increases", "Decreases", "Becomes zero", "Does not change"], answer: 1 },
  { question: "Which formula gives the equivalent resistance of two parallel resistors?", options: ["R₁ + R₂", "R₁ × R₂", "(R₁ + R₂) / 2", "1/Rₑq = 1/R₁ + 1/R₂"], answer: 3 },
];

export default function SeriesParallel() {
  const navigate = useNavigate();
  const [stage, setStage] = useState(0);
  const [mode, setMode] = useState("series");
  const [voltage, setVoltage] = useState(12);
  const [resistances, setResistances] = useState([10, 20, 30]);
  const [observations, setObservations] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const result = useMemo(() => {
    const reciprocalSum = resistances.reduce((sum, r) => sum + 1 / r, 0);
    const equivalent = mode === "series"
      ? resistances.reduce((sum, r) => sum + r, 0)
      : 1 / reciprocalSum;
    const totalCurrent = voltage / equivalent;
    const branches = resistances.map((resistance) => {
      const current = mode === "series" ? totalCurrent : voltage / resistance;
      const drop = mode === "series" ? current * resistance : voltage;
      return { resistance, current, voltage: drop };
    });
    return { equivalent, totalCurrent, branches };
  }, [mode, voltage, resistances]);

  const score = questions.reduce((sum, q, i) => sum + (answers[i] === q.answer ? 1 : 0), 0);
  const fmt = (n) => Number(n.toFixed(2)).toString();

  const updateResistance = (index, value) =>
    setResistances((current) => current.map((r, i) => i === index ? Number(value) : r));

  const nextStage = () => setStage((s) => Math.min(s + 1, 4));
  const previousStage = () => setStage((s) => Math.max(s - 1, 0));

  const recordObservation = () => {
    setObservations((current) => [...current, {
      trial: current.length + 1,
      type: mode,
      voltage,
      resistances: [...resistances],
      equivalent: result.equivalent,
      current: result.totalCurrent,
    }]);
  };

  const resetSimulation = () => {
    setMode("series");
    setVoltage(12);
    setResistances([10, 20, 30]);
  };

  const renderCircuit = () => {
    const count = resistances.length;
    const positions = count === 2 ? [270, 430] : count === 3 ? [220, 350, 480] : [190, 300, 410, 520];
    return (
      <svg viewBox="0 0 700 440" className="sp-circuit-svg" role="img"
        aria-label={`${mode} circuit with ${count} resistors`}>
        <defs>
          <marker id="spCurrentArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0 0 L0 6 L7 3 Z" fill="#e58b51" />
          </marker>
        </defs>
        <rect x="1" y="1" width="698" height="438" rx="14" fill="#fffdfb" />
        {mode === "series" ? (
          <>
            <path d="M105 115 H595 M595 115 V325 H105 V115" fill="none" stroke="#d9a16f" strokeWidth="4" strokeLinecap="round" />
            <g>
              <line x1="105" y1="205" x2="105" y2="250" stroke="#7956d8" strokeWidth="5" />
              <line x1="105" y1="265" x2="105" y2="305" stroke="#7956d8" strokeWidth="2.5" />
              <text x="72" y="228" className="sp-svg-symbol">+</text>
              <text x="78" y="292" className="sp-svg-symbol">−</text>
              <text x="40" y="258" className="sp-svg-small">{voltage} V</text>
            </g>
            {resistances.map((r, i) => {
              const x = positions[i];
              return <g key={i}>
                <rect x={x - 38} y="88" width="76" height="54" rx="9" fill="#f4efff" stroke="#7956d8" strokeWidth="2.5" />
                <text x={x} y="110" textAnchor="middle" className="sp-svg-symbol">R{i + 1}</text>
                <text x={x} y="128" textAnchor="middle" className="sp-svg-small">{r} Ω</text>
                <text x={x} y="355" textAnchor="middle" className="sp-svg-current">{fmt(result.branches[i].current)} A</text>
              </g>;
            })}
            <text x="350" y="395" textAnchor="middle" className="sp-svg-caption">One continuous path · Same current through every resistor</text>
          </>
        ) : (
          <>
            <path d="M105 105 V340 M595 105 V340" fill="none" stroke="#d9a16f" strokeWidth="4" strokeLinecap="round" />
            <path d="M105 105 H595 M105 340 H595" fill="none" stroke="#d9a16f" strokeWidth="4" />
            <line x1="105" y1="205" x2="105" y2="250" stroke="#7956d8" strokeWidth="5" />
            <line x1="105" y1="265" x2="105" y2="305" stroke="#7956d8" strokeWidth="2.5" />
            <text x="72" y="228" className="sp-svg-symbol">+</text>
            <text x="78" y="292" className="sp-svg-symbol">−</text>
            <text x="40" y="258" className="sp-svg-small">{voltage} V</text>
            {resistances.map((r, i) => {
              const y = count === 2 ? [175, 270][i] : count === 3 ? [155, 222, 289][i] : [140, 195, 250, 305][i];
              return <g key={i}>
                <path d={`M105 ${y} H${positions[i] - 38} M${positions[i] + 38} ${y} H595`} stroke="#d9a16f" strokeWidth="3" fill="none" />
                <rect x={positions[i] - 38} y={y - 27} width="76" height="54" rx="9" fill="#f4efff" stroke="#7956d8" strokeWidth="2.5" />
                <text x={positions[i]} y={y - 5} textAnchor="middle" className="sp-svg-symbol">R{i + 1}</text>
                <text x={positions[i]} y={y + 13} textAnchor="middle" className="sp-svg-small">{r} Ω</text>
                <text x="625" y={y + 4} className="sp-svg-current">{fmt(result.branches[i].current)} A</text>
              </g>;
            })}
            <text x="350" y="395" textAnchor="middle" className="sp-svg-caption">Multiple paths · Same voltage across every branch</text>
          </>
        )}
      </svg>
    );
  };

  return (
    <div className="sp-page">
      <nav className="sp-nav">
        <div className="sp-breadcrumb">VIRTUAL LABS <span>/</span> PHYSICS <span>/</span> SERIES &amp; PARALLEL</div>
        <button className="sp-back-link" onClick={() => navigate("/physics")}>← Back to Experiments</button>
      </nav>

      <main className="sp-main">
        <header className="sp-heading">
          <span className="sp-eyebrow">PHYSICS LABORATORY · EXPERIMENT 06</span>
          <h1>Series &amp; <span>Parallel Circuits</span></h1>
          <p>Investigate how resistors behave when connected in series and in parallel.</p>
        </header>

        <div className="sp-stages">
          {stages.map((name, index) => (
            <button key={name}
              className={`sp-stage ${stage === index ? "active" : ""} ${stage > index ? "completed" : ""}`}
              onClick={() => setStage(index)}>
              <span className="sp-stage-number">{stage > index ? "✓" : `0${index + 1}`}</span>
              <span className="sp-stage-name">{name}</span>
            </button>
          ))}
        </div>

        {stage === 0 && (
          <section className="sp-intro-card">
            <div className="sp-intro-art">
              <div className="sp-art-circuit"><span>＋</span><i></i><b>R₁</b><i></i><b>R₂</b><i></i><span>−</span></div>
              <span className="sp-art-spark sp-spark-a">✦</span><span className="sp-art-spark sp-spark-b">✧</span>
            </div>
            <div className="sp-intro-text">
              <span className="sp-eyebrow">THE SCIENCE OF ELECTRICITY</span>
              <h2>How are circuits connected?</h2>
              <p>A series circuit has a single path for current, while a parallel circuit has two or more paths. This difference changes the equivalent resistance and the way current and voltage are shared.</p>
              <h3>Equivalent Resistance</h3>
              <p>The total resistance depends on whether the resistors are connected in series or in parallel.</p>
              <div className="sp-formula-pair">
                <div><span>Series</span><strong>Rₑq = R₁ + R₂ + …</strong></div>
                <div><span>Parallel</span><strong>1/Rₑq = 1/R₁ + 1/R₂ + …</strong></div>
              </div>
              <div className="sp-definitions">
                <div><strong>R</strong><span>Resistance (Ω)</span></div>
                <div><strong>V</strong><span>Voltage (V)</span></div>
                <div><strong>I</strong><span>Current (A)</span></div>
              </div>
              <button className="sp-primary" onClick={nextStage}>Explore Equipment →</button>
            </div>
          </section>
        )}

        {stage === 1 && (
          <section className="sp-section">
            <div className="sp-section-heading"><span className="sp-eyebrow">BEFORE YOU BEGIN</span><h2>Equipment Required</h2><p>These are the common items used to investigate series and parallel circuits.</p></div>
            <div className="sp-equipment-grid">
              {[
                ["🔋", "Battery / DC supply", "Provides the potential difference needed to drive current."],
                ["〰️", "Resistors", "Limit current and create voltage drops in the circuit."],
                ["🔌", "Connecting wires", "Connect the components and form the circuit paths."],
                ["📟", "Ammeter & voltmeter", "Measure current through a path and voltage across a component."],
              ].map(([icon, name, description]) => (
                <article className="sp-equipment-card" key={name}><span>{icon}</span><h3>{name}</h3><p>{description}</p></article>
              ))}
            </div>
            <div className="sp-note"><strong>Remember</strong><p>Switch off the supply before changing connections. Never connect the battery terminals directly together.</p></div>
            <button className="sp-primary" onClick={nextStage}>Start Guided Experiment →</button>
          </section>
        )}

        {stage === 2 && (
          <section className="sp-section">
            <div className="sp-section-heading"><span className="sp-eyebrow">STEP-BY-STEP LEARNING</span><h2>Guided Experiment</h2><p>Follow the procedure to compare the two types of resistor connections.</p></div>
            <div className="sp-guided-steps">
              {[
                ["Prepare the components", "Keep a DC supply, three resistors, connecting wires, an ammeter and a voltmeter ready."],
                ["Connect in series", "Connect the resistors end-to-end so that there is only one path for current."],
                ["Measure the readings", "Measure the current through the circuit and the voltage drop across each resistor."],
                ["Connect in parallel", "Reconnect each resistor across the same two supply terminals to form separate branches."],
                ["Compare the results", "Measure the branch currents and voltage across each branch. Compare the equivalent resistance."],
              ].map(([title, description], index) => (
                <div className="sp-guided-step" key={title}><span>{String(index + 1).padStart(2, "0")}</span><div><h3>{title}</h3><p>{description}</p></div></div>
              ))}
            </div>
            <div className="sp-observation"><span>💡</span><div><strong>What should you observe?</strong><p>In series, current remains the same through each resistor. In parallel, voltage is the same across every branch and current divides between branches.</p></div></div>
            <button className="sp-primary" onClick={nextStage}>Enter Virtual Lab →</button>
          </section>
        )}

        {stage === 3 && (
          <section className="sp-section">
            <div className="sp-section-heading"><span className="sp-eyebrow">INTERACTIVE SIMULATION</span><h2>Virtual Circuit Lab</h2><p>Change the connection type, supply voltage and resistor values to observe how the readings change.</p></div>
            <div className="sp-simulation">
              <div className="sp-controls">
                <h3>Experiment Controls</h3>
                <p>Select a circuit arrangement and adjust the component values.</p>
                <div className="sp-mode-switch">
                  <button className={mode === "series" ? "selected" : ""} onClick={() => setMode("series")}>Series</button>
                  <button className={mode === "parallel" ? "selected" : ""} onClick={() => setMode("parallel")}>Parallel</button>
                </div>
                <div className="sp-control-group">
                  <label htmlFor="sp-voltage">Battery voltage <strong>{voltage} V</strong></label>
                  <input id="sp-voltage" type="range" min="3" max="24" value={voltage} onChange={(e) => setVoltage(Number(e.target.value))}/>
                  <div className="sp-range-labels"><span>3 V</span><span>24 V</span></div>
                </div>
                <div className="sp-resistor-title"><h4>Resistor values</h4><button disabled={resistances.length >= 4} onClick={() => setResistances((r) => [...r, 15])}>+ Add resistor</button></div>
                {resistances.map((r, i) => (
                  <div className="sp-resistor-control" key={i}>
                    <label htmlFor={`sp-r-${i}`}>R{i + 1}<strong>{r} Ω</strong></label>
                    <div className="sp-resistor-input"><input id={`sp-r-${i}`} type="range" min="1" max="100" value={r} onChange={(e) => updateResistance(i, e.target.value)}/>{resistances.length > 2 && <button aria-label={`Remove resistor ${i + 1}`} onClick={() => setResistances((current) => current.filter((_, index) => index !== i))}>×</button>}</div>
                  </div>
                ))}
                <button className="sp-secondary" onClick={resetSimulation}>↻ Reset Simulation</button>
              </div>

              <div className="sp-visual">
                <div className="sp-visual-heading"><h3>{mode === "series" ? "Series Connection" : "Parallel Connection"}</h3><span>IDEAL DC CIRCUIT</span></div>
                {renderCircuit()}
                <div className="sp-readings">
                  <div><span>Equivalent resistance</span><strong>{fmt(result.equivalent)} Ω</strong></div>
                  <div><span>Supply voltage</span><strong>{voltage} V</strong></div>
                  <div><span>Total current</span><strong>{fmt(result.totalCurrent)} A</strong></div>
                </div>
                <div className="sp-table-wrap">
                  <h3>Component Readings</h3>
                  <table className="sp-table"><thead><tr><th>Component</th><th>Voltage</th><th>Current</th></tr></thead>
                    <tbody>{result.branches.map((item, i) => <tr key={i}><td>R{i + 1} · {item.resistance} Ω</td><td>{fmt(item.voltage)} V</td><td>{fmt(item.current)} A</td></tr>)}</tbody>
                  </table>
                </div>
                <div className="sp-law-note">{mode === "series" ? "Series: Rₑq = R₁ + R₂ + …  ·  I = V / Rₑq" : "Parallel: 1/Rₑq = 1/R₁ + 1/R₂ + …  ·  Iₜ = I₁ + I₂ + …"}</div>
              </div>
            </div>
            <div className="sp-observation-controls"><div><h3>Record Your Observation</h3><p>Save the current circuit settings and calculated readings.</p></div><button className="sp-primary" onClick={recordObservation}>+ Record Observation</button></div>
          </section>
        )}

        {stage === 4 && (
          <section className="sp-section">
            <div className="sp-section-heading"><span className="sp-eyebrow">EXPERIMENT SUMMARY</span><h2>Results &amp; Quiz</h2><p>Review your recorded readings and test your understanding.</p></div>
            <div className="sp-results-card">
              <h3>Observation Table</h3>
              <div className="sp-table-wrap"><table className="sp-table"><thead><tr><th>Trial</th><th>Connection</th><th>Voltage</th><th>Resistors</th><th>Rₑq</th><th>Total Current</th></tr></thead>
                <tbody>{observations.length ? observations.map((item) => <tr key={item.trial}><td>{item.trial}</td><td>{item.type}</td><td>{item.voltage} V</td><td>{item.resistances.join(", ")} Ω</td><td>{fmt(item.equivalent)} Ω</td><td>{fmt(item.current)} A</td></tr>) : <tr><td colSpan="6" className="sp-empty">No observations recorded yet. Return to the Virtual Lab and record a trial.</td></tr>}</tbody>
              </table></div>
              <div className="sp-conclusion"><strong>Conclusion</strong><p>In a series circuit, equivalent resistance is the sum of the resistances, current is the same through every component, and the supply voltage is divided. In a parallel circuit, the reciprocal of equivalent resistance is the sum of the reciprocals, voltage is the same across each branch, and current divides between branches.</p></div>
            </div>
            <div className="sp-quiz-card">
              <div className="sp-quiz-heading"><span className="sp-eyebrow">KNOWLEDGE CHECK</span><h3>Test Your Understanding</h3><p>Answer all five questions.</p></div>
              {questions.map((q, i) => (
                <div className="sp-question" key={q.question}>
                  <h4>{i + 1}. {q.question}</h4>
                  <div className="sp-options">{q.options.map((option, j) => (
                    <button key={option} disabled={submitted}
                      className={`sp-option ${answers[i] === j ? "selected" : ""} ${submitted && j === q.answer ? "correct" : ""}`}
                      onClick={() => setAnswers((current) => ({ ...current, [i]: j }))}>
                      <span>{String.fromCharCode(65 + j)}</span>{option}
                    </button>
                  ))}</div>
                </div>
              ))}
              {!submitted ? <button className="sp-primary" disabled={Object.keys(answers).length !== questions.length} onClick={() => setSubmitted(true)}>Submit Answers</button> : (
                <div className="sp-quiz-result"><span>🏆</span><h3>Quiz Completed!</h3><strong>{score} / {questions.length}</strong><p>{score === questions.length ? "Excellent work! You understand series and parallel circuits." : "Good attempt! Review the experiment and try again."}</p><button className="sp-secondary" onClick={() => { setAnswers({}); setSubmitted(false); }}>Try Again</button></div>
              )}
            </div>
          </section>
        )}

        <div className="sp-bottom-navigation">
          <button onClick={previousStage} disabled={stage === 0}>← Previous</button>
          <span>STAGE {stage + 1} OF {stages.length}</span>
          <button onClick={nextStage} disabled={stage === 4}>Next →</button>
        </div>
        <div className="sp-builder-link-wrap"><button onClick={() => navigate("/circuit-lab")}>Open the Circuit Builder ↗</button></div>
      </main>
    </div>
  );
}
