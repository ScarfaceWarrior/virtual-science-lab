import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Refraction.css";

const stages = [
  "Introduction",
  "Equipment",
  "Guided Experiment",
  "Free Experiment",
  "Results & Quiz",
];

const media = {
  Air: { n: 1.00, description: "Air has a refractive index close to 1.00." },
  Water: { n: 1.33, description: "Water slows light more than air." },
  Glass: { n: 1.50, description: "Glass has a higher refractive index than air and water." },
  Diamond: { n: 2.42, description: "Diamond has a very high refractive index." },
};

const questions = [
  {
    question: "What happens when light enters a medium with a higher refractive index?",
    options: ["It bends towards the normal", "It bends away from the normal", "It always reflects back", "It stops travelling"],
    answer: 0,
  },
  {
    question: "Which equation represents Snell's Law?",
    options: ["V = IR", "n₁ sin θ₁ = n₂ sin θ₂", "F = ma", "P = VI"],
    answer: 1,
  },
  {
    question: "The angle of refraction is measured between the refracted ray and the:",
    options: ["Surface", "Incident ray", "Normal", "Light source"],
    answer: 2,
  },
  {
    question: "When can total internal reflection occur?",
    options: ["Light travels from lower to higher refractive index", "At every boundary", "Only in air", "Light travels from higher to lower refractive index above the critical angle"],
    answer: 3,
  },
  {
    question: "If light enters glass from air, its speed generally:",
    options: ["Increases", "Decreases", "Remains the same", "Becomes zero"],
    answer: 1,
  },
];

export default function Refraction() {
  const navigate = useNavigate();
  const [stage, setStage] = useState(0);
  const [angle, setAngle] = useState(40);
  const [incidentMedium, setIncidentMedium] = useState("Air");
  const [refractedMedium, setRefractedMedium] = useState("Glass");
  const [observations, setObservations] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const n1 = media[incidentMedium].n;
  const n2 = media[refractedMedium].n;
  const sinR = (n1 / n2) * Math.sin((angle * Math.PI) / 180);
  const totalInternalReflection = Math.abs(sinR) > 1;
  const refractedAngle = totalInternalReflection
    ? null
    : (Math.asin(Math.max(-1, Math.min(1, sinR))) * 180) / Math.PI;

  const score = questions.reduce(
    (total, question, index) => total + (answers[index] === question.answer ? 1 : 0),
    0
  );

  const centerX = 350;
  const centerY = 245;
  const rayLength = 190;
  const incidentRadians = (angle * Math.PI) / 180;
  const refractedRadians = ((refractedAngle ?? 0) * Math.PI) / 180;

  const incidentPoint = {
    x: centerX - rayLength * Math.sin(incidentRadians),
    y: centerY - rayLength * Math.cos(incidentRadians),
  };
  const refractedPoint = totalInternalReflection
    ? { x: centerX + rayLength * Math.sin(incidentRadians), y: centerY - rayLength * Math.cos(incidentRadians) }
    : { x: centerX + rayLength * Math.sin(refractedRadians), y: centerY + rayLength * Math.cos(refractedRadians) };

  const criticalAngle = useMemo(() => {
    if (n1 <= n2) return null;
    return (Math.asin(n2 / n1) * 180) / Math.PI;
  }, [n1, n2]);

  const addObservation = () => {
    setObservations((current) => [
      ...current,
      {
        trial: current.length + 1,
        angle,
        refracted: totalInternalReflection ? "TIR" : `${refractedAngle.toFixed(1)}°`,
        n1,
        n2,
      },
    ]);
  };

  const resetSimulation = () => {
    setAngle(40);
    setIncidentMedium("Air");
    setRefractedMedium("Glass");
  };

  const nextStage = () => setStage((current) => Math.min(current + 1, 4));
  const previousStage = () => setStage((current) => Math.max(current - 1, 0));

  return (
    <div className="refraction-page">
      <nav className="refraction-nav">
        <div className="refraction-breadcrumb">
          VIRTUAL LABS <span>/</span> PHYSICS <span>/</span> REFRACTION
        </div>
        <button className="refraction-back" onClick={() => navigate("/physics")}>
          ← Back to Experiments
        </button>
      </nav>

      <main className="refraction-main">
        <header className="refraction-heading">
          <span className="refraction-eyebrow">PHYSICS LABORATORY · EXPERIMENT 03</span>
          <h1>Laws of <span>Refraction</span></h1>
          <p>Investigate how light changes direction when it travels from one transparent medium into another.</p>
        </header>

        <div className="refraction-stages">
          {stages.map((name, index) => (
            <button
              key={name}
              className={`refraction-stage ${stage === index ? "active" : ""} ${stage > index ? "completed" : ""}`}
              onClick={() => setStage(index)}
            >
              <span className="refraction-stage-number">{stage > index ? "✓" : `0${index + 1}`}</span>
              <span className="refraction-stage-name">{name}</span>
            </button>
          ))}
        </div>

        {stage === 0 && (
          <section className="refraction-intro-card">
            <div className="refraction-intro-art">
              <div className="refraction-art-icon">💎</div>
              <span className="refraction-art-spark spark-a">✦</span>
              <span className="refraction-art-spark spark-b">✧</span>
            </div>
            <div className="refraction-intro-text">
              <span className="refraction-eyebrow">THE SCIENCE OF LIGHT</span>
              <h2>What is Refraction?</h2>
              <p>Refraction is the change in direction of light when it passes from one transparent medium into another because its speed changes.</p>
              <h3>Snell's Law</h3>
              <p>The relationship between the angles and refractive indices of the two media is described by Snell's Law.</p>
              <div className="refraction-formula">n₁ sin θ₁ = n₂ sin θ₂</div>
              <div className="refraction-definitions">
                <div><strong>n₁</strong><span>Incident medium index</span></div>
                <div><strong>θ₁</strong><span>Angle of incidence</span></div>
                <div><strong>θ₂</strong><span>Angle of refraction</span></div>
              </div>
              <button className="refraction-primary" onClick={nextStage}>Explore Equipment →</button>
            </div>
          </section>
        )}

        {stage === 1 && (
          <section className="refraction-section">
            <div className="refraction-section-heading">
              <span className="refraction-eyebrow">BEFORE YOU BEGIN</span>
              <h2>Equipment Required</h2>
              <p>These are the common items used to study refraction.</p>
            </div>
            <div className="refraction-equipment-grid">
              {[
                ["🔦", "Ray box / Light source", "Produces a narrow beam of light."],
                ["🧊", "Glass block", "Provides a transparent medium for the light ray."],
                ["📐", "Protractor", "Measures the angles with respect to the normal."],
                ["📄", "White paper", "Helps trace the incident and refracted rays."],
              ].map(([icon, name, description]) => (
                <div className="refraction-equipment-card" key={name}>
                  <span>{icon}</span><h3>{name}</h3><p>{description}</p>
                </div>
              ))}
            </div>
            <div className="refraction-note">
              <strong>Remember</strong>
              <p>Measure both angles from the normal, not from the boundary between the media.</p>
            </div>
            <button className="refraction-primary" onClick={nextStage}>Start Guided Experiment →</button>
          </section>
        )}

        {stage === 2 && (
          <section className="refraction-section">
            <div className="refraction-section-heading">
              <span className="refraction-eyebrow">STEP-BY-STEP LEARNING</span>
              <h2>Guided Experiment</h2>
              <p>Follow the procedure to observe the bending of light.</p>
            </div>
            <div className="refraction-guided-steps">
              {[
                ["Prepare the setup", "Place a rectangular glass block on a sheet of white paper and trace its outline."],
                ["Draw the normal", "Choose a point on the boundary and draw a line perpendicular to the surface at that point."],
                ["Direct the light ray", "Send a narrow light ray towards the boundary at a chosen angle of incidence."],
                ["Trace the refracted ray", "Observe the ray as it enters the second medium and changes direction."],
                ["Measure and record", "Measure the angle of incidence and angle of refraction from the normal, then compare the results."],
              ].map(([title, description], index) => (
                <div className="refraction-guided-step" key={title}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div><h3>{title}</h3><p>{description}</p></div>
                </div>
              ))}
            </div>
            <div className="refraction-observation">
              <span>💡</span>
              <div><strong>What should you observe?</strong><p>When light enters a medium with a higher refractive index, it bends towards the normal. When it enters a lower-index medium, it bends away from the normal.</p></div>
            </div>
            <button className="refraction-primary" onClick={nextStage}>Enter Virtual Lab →</button>
          </section>
        )}

        {stage === 3 && (
          <section className="refraction-section">
            <div className="refraction-section-heading">
              <span className="refraction-eyebrow">INTERACTIVE SIMULATION</span>
              <h2>Virtual Refraction Lab</h2>
              <p>Change the incident angle and the materials to see how the ray behaves at the boundary.</p>
            </div>

            <div className="refraction-simulation">
              <div className="refraction-controls">
                <h3>Experiment Controls</h3>
                <p>Select the two media and adjust the angle of incidence.</p>

                <div className="refraction-select-group">
                  <label htmlFor="incident-medium">Incident medium</label>
                  <select id="incident-medium" value={incidentMedium} onChange={(event) => setIncidentMedium(event.target.value)}>
                    {Object.keys(media).map((name) => <option key={name}>{name}</option>)}
                  </select>
                  <small>Refractive index: {n1.toFixed(2)}</small>
                </div>

                <div className="refraction-select-group">
                  <label htmlFor="refracted-medium">Second medium</label>
                  <select id="refracted-medium" value={refractedMedium} onChange={(event) => setRefractedMedium(event.target.value)}>
                    {Object.keys(media).map((name) => <option key={name}>{name}</option>)}
                  </select>
                  <small>Refractive index: {n2.toFixed(2)}</small>
                </div>

                <div className="refraction-control-group">
                  <label htmlFor="incident-angle">Angle of incidence <strong>{angle}°</strong></label>
                  <input id="incident-angle" type="range" min="0" max="89" value={angle} onChange={(event) => setAngle(Number(event.target.value))} />
                  <div className="refraction-range-labels"><span>0°</span><span>45°</span><span>89°</span></div>
                </div>

                <div className="refraction-reading">
                  <span>Angle of incidence</span><strong>{angle}°</strong>
                  <span>Angle of refraction</span><strong>{totalInternalReflection ? "—" : `${refractedAngle.toFixed(1)}°`}</strong>
                  <span>Snell's Law</span><strong className="refraction-equation-small">{n1.toFixed(2)} × sin {angle}° = {n2.toFixed(2)} × sin {totalInternalReflection ? "—" : `${refractedAngle.toFixed(1)}°`}</strong>
                  <div className={`refraction-law-status ${totalInternalReflection ? "tir" : ""}`}>
                    {totalInternalReflection ? "Total internal reflection" : "✓ Refraction observed"}
                  </div>
                </div>

                <button className="refraction-secondary" onClick={resetSimulation}>↻ Reset Simulation</button>
              </div>

              <div className="refraction-visual">
                <div className="refraction-medium-labels">
                  <span>{incidentMedium.toUpperCase()} · n = {n1.toFixed(2)}</span>
                  <span>{refractedMedium.toUpperCase()} · n = {n2.toFixed(2)}</span>
                </div>
                <svg viewBox="0 0 700 500" className="refraction-svg" role="img" aria-label="Interactive ray diagram showing refraction at a boundary">
                  <defs>
                    <marker id="refractionIncidentArrow" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 Z" fill="#ed914f" /></marker>
                    <marker id="refractionTransmittedArrow" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 Z" fill="#7956d8" /></marker>
                    <marker id="refractionReflectedArrow" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 Z" fill="#45a56d" /></marker>
                  </defs>
                  <rect x="0" y="0" width="700" height="245" rx="8" fill="#fff8ef" />
                  <rect x="0" y="245" width="700" height="255" rx="8" fill="#f0eaff" />
                  <line x1="35" y1="245" x2="665" y2="245" stroke="#68758a" strokeWidth="4" />
                  <line x1={centerX} y1="35" x2={centerX} y2="465" stroke="#aaa3b3" strokeWidth="2" strokeDasharray="8 8" />
                  <text x="365" y="48" className="refraction-svg-label">NORMAL</text>
                  <text x="350" y="225" textAnchor="middle" className="refraction-svg-label">BOUNDARY</text>
                  <line x1={incidentPoint.x} y1={incidentPoint.y} x2={centerX} y2={centerY} stroke="#ed914f" strokeWidth="4" markerEnd="url(#refractionIncidentArrow)" />
                  {!totalInternalReflection && (
                    <line x1={centerX} y1={centerY} x2={refractedPoint.x} y2={refractedPoint.y} stroke="#7956d8" strokeWidth="4" markerEnd="url(#refractionTransmittedArrow)" />
                  )}
                  {totalInternalReflection && (
                    <line x1={centerX} y1={centerY} x2={refractedPoint.x} y2={refractedPoint.y} stroke="#45a56d" strokeWidth="4" markerEnd="url(#refractionReflectedArrow)" />
                  )}
                  <text x={Math.max(20, incidentPoint.x - 8)} y={Math.max(25, incidentPoint.y - 12)} className="refraction-svg-label">INCIDENT RAY</text>
                  {!totalInternalReflection && <text x={Math.min(520, refractedPoint.x + 8)} y={Math.min(475, refractedPoint.y + 25)} className="refraction-svg-label">REFRACTED RAY</text>}
                  {totalInternalReflection && <text x="470" y="420" className="refraction-svg-label">REFLECTED RAY</text>}
                  <path d={`M ${centerX} ${centerY - 72} A 72 72 0 0 0 ${centerX - 72 * Math.sin(incidentRadians)} ${centerY - 72 * Math.cos(incidentRadians)}`} fill="none" stroke="#ed914f" strokeWidth="3" />
                  {!totalInternalReflection && <path d={`M ${centerX} ${centerY + 72} A 72 72 0 0 1 ${centerX + 72 * Math.sin(refractedRadians)} ${centerY + 72 * Math.cos(refractedRadians)}`} fill="none" stroke="#7956d8" strokeWidth="3" />}
                  <text x="350" y="485" textAnchor="middle" className="refraction-svg-caption">{totalInternalReflection ? "Total internal reflection: no transmitted ray" : "The ray changes direction at the medium boundary"}</text>
                  <circle cx={centerX} cy={centerY} r="6" fill="#29243a" />
                </svg>
                <div className="refraction-legend">
                  <span><i className="incident-dot" /> Incident ray</span>
                  <span><i className="refracted-dot" /> Refracted ray</span>
                  <span><i className="normal-dot" /> Normal</span>
                </div>
              </div>
            </div>

            <div className="refraction-observation-controls">
              <div><h3>Record Your Observation</h3><p>Save the current media and angles in your observation table.</p></div>
              <button className="refraction-primary" onClick={addObservation}>+ Record Observation</button>
            </div>
            {criticalAngle !== null && (
              <div className="refraction-critical-note">
                Critical angle for {incidentMedium.toLowerCase()} to {refractedMedium.toLowerCase()}: <strong>{criticalAngle.toFixed(1)}°</strong>
              </div>
            )}
          </section>
        )}

        {stage === 4 && (
          <section className="refraction-section">
            <div className="refraction-section-heading">
              <span className="refraction-eyebrow">EXPERIMENT SUMMARY</span>
              <h2>Results & Quiz</h2>
              <p>Review the measurements you recorded and test your understanding.</p>
            </div>
            <div className="refraction-results-card">
              <h3>Observation Table</h3>
              <div className="refraction-table-wrapper">
                <table className="refraction-table">
                  <thead><tr><th>Trial</th><th>n₁</th><th>n₂</th><th>Incidence</th><th>Refraction</th></tr></thead>
                  <tbody>
                    {observations.length ? observations.map((item) => (
                      <tr key={item.trial}><td>{item.trial}</td><td>{item.n1.toFixed(2)}</td><td>{item.n2.toFixed(2)}</td><td>{item.angle}°</td><td>{item.refracted}</td></tr>
                    )) : <tr><td colSpan="5" className="refraction-empty">No observations recorded yet. Return to Free Experiment and record a few trials.</td></tr>}
                  </tbody>
                </table>
              </div>
              <div className="refraction-conclusion">
                <strong>Conclusion</strong>
                <p>The direction of bending depends on the refractive indices of the two media. The angles are related by Snell's Law, n₁ sin θ₁ = n₂ sin θ₂. Total internal reflection is possible when light travels from a higher-index medium to a lower-index medium at an angle greater than the critical angle.</p>
              </div>
            </div>

            <div className="refraction-quiz-card">
              <div className="refraction-quiz-heading"><span className="refraction-eyebrow">KNOWLEDGE CHECK</span><h3>Test Your Understanding</h3><p>Answer all five questions.</p></div>
              {questions.map((question, index) => (
                <div className="refraction-question" key={question.question}>
                  <h4>{index + 1}. {question.question}</h4>
                  <div className="refraction-options">
                    {question.options.map((option, optionIndex) => {
                      const selected = answers[index] === optionIndex;
                      const correct = submitted && optionIndex === question.answer;
                      return (
                        <button
                          key={option}
                          disabled={submitted}
                          className={`refraction-option ${selected ? "selected" : ""} ${correct ? "correct" : ""}`}
                          onClick={() => setAnswers((current) => ({ ...current, [index]: optionIndex }))}
                        >
                          <span>{String.fromCharCode(65 + optionIndex)}</span>{option}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              {!submitted ? (
                <button className="refraction-primary" disabled={Object.keys(answers).length !== questions.length} onClick={() => setSubmitted(true)}>Submit Answers</button>
              ) : (
                <div className="refraction-quiz-result">
                  <span>🏆</span><h3>Quiz Completed!</h3><strong>{score} / {questions.length}</strong>
                  <p>{score === 5 ? "Excellent work! You understand refraction." : "Good attempt! Review the experiment and try again."}</p>
                  <button className="refraction-secondary" onClick={() => { setAnswers({}); setSubmitted(false); }}>Try Again</button>
                </div>
              )}
            </div>
          </section>
        )}

        <div className="refraction-bottom-navigation">
          <button onClick={previousStage} disabled={stage === 0}>← Previous</button>
          <span>STAGE {stage + 1} OF {stages.length}</span>
          <button onClick={nextStage} disabled={stage === 4}>Next →</button>
        </div>
      </main>
    </div>
  );
}
