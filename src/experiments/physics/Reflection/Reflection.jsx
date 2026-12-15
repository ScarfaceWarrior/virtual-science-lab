import { useState } from "react";
import "./Reflection.css";

const stages = [
  "Introduction",
  "Equipment",
  "Guided Experiment",
  "Free Experiment",
  "Results & Quiz",
];

const questions = [
  {
    question: "What is the angle of incidence measured from?",
    options: ["Mirror surface", "Normal line", "Reflected ray", "Light source"],
    answer: 1,
  },
  {
    question: "What is the first law of reflection?",
    options: [
      "i > r",
      "i < r",
      "Angle of incidence equals angle of reflection",
      "Both angles are always 90°",
    ],
    answer: 2,
  },
  {
    question: "What is the normal?",
    options: [
      "A line parallel to the mirror",
      "A line perpendicular to the mirror",
      "The incident ray",
      "The reflected ray",
    ],
    answer: 1,
  },
  {
    question: "If the angle of incidence is 40°, what is the angle of reflection?",
    options: ["20°", "80°", "40°", "90°"],
    answer: 2,
  },
  {
    question: "The incident ray, reflected ray and normal lie in:",
    options: [
      "Different planes",
      "The same plane",
      "Parallel planes",
      "No fixed plane",
    ],
    answer: 1,
  },
];

export default function Reflection() {
  const [stage, setStage] = useState(0);
  const [angle, setAngle] = useState(40);
  const [observations, setObservations] = useState([20, 40, 60]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const nextStage = () => setStage((prev) => Math.min(prev + 1, 4));
  const previousStage = () => setStage((prev) => Math.max(prev - 1, 0));

  const addObservation = () => {
    setObservations((prev) =>
      prev.includes(angle) ? prev : [...prev, angle].sort((a, b) => a - b)
    );
  };

  const resetSimulation = () => {
    setAngle(40);
  };

  const score = questions.reduce(
    (total, question, index) =>
      total + (answers[index] === question.answer ? 1 : 0),
    0
  );

  const centerX = 350;
  const centerY = 250;
  const rayLength = 205;
  const radians = (angle * Math.PI) / 180;

  const incidentX = centerX - rayLength * Math.sin(radians);
  const incidentY = centerY - rayLength * Math.cos(radians);

  const reflectedX = centerX + rayLength * Math.sin(radians);
  const reflectedY = centerY - rayLength * Math.cos(radians);

  return (
    <div className="reflection-page">
      <nav className="reflection-nav">
        <div className="reflection-breadcrumb">
          VIRTUAL LABS <span>/</span> PHYSICS <span>/</span> REFLECTION
        </div>

        <button
          className="reflection-back"
          onClick={() => window.history.back()}
        >
          ← Back to Experiments
        </button>
      </nav>

      <main className="reflection-main">
        <header className="reflection-heading">
          <span className="reflection-eyebrow">
            PHYSICS LABORATORY · EXPERIMENT 02
          </span>

          <h1>
            Laws of <span>Reflection</span>
          </h1>

          <p>
            Explore how light behaves when it strikes a plane mirror.
            Investigate the relationship between incident and reflected rays.
          </p>
        </header>

        {/* Stage Navigation */}
        <div className="reflection-stages">
          {stages.map((name, index) => (
            <button
              key={name}
              className={`reflection-stage ${
                stage === index ? "active" : ""
              } ${stage > index ? "completed" : ""}`}
              onClick={() => setStage(index)}
            >
              <span className="reflection-stage-number">
                {stage > index ? "✓" : `0${index + 1}`}
              </span>
              <span className="reflection-stage-name">{name}</span>
            </button>
          ))}
        </div>

        {/* INTRODUCTION */}
        {stage === 0 && (
          <section className="reflection-intro-card">
            <div className="reflection-intro-art">
              <div className="reflection-art-icon">🔦</div>
              <span className="reflection-art-spark spark-a">✦</span>
              <span className="reflection-art-spark spark-b">✧</span>
            </div>

            <div className="reflection-intro-text">
              <span className="reflection-eyebrow">THE SCIENCE OF LIGHT</span>
              <h2>What is Reflection?</h2>

              <p>
                Reflection is the phenomenon in which light bounces back
                into the same medium after striking a surface.
              </p>

              <h3>The Two Laws of Reflection</h3>

              <ul>
                <li>
                  The angle of incidence is equal to the angle of reflection.
                </li>
                <li>
                  The incident ray, reflected ray and normal lie in the
                  same plane.
                </li>
              </ul>

              <div className="reflection-formula">
                ∠i = ∠r
              </div>

              <div className="reflection-definitions">
                <div>
                  <strong>i</strong>
                  <span>Angle of incidence</span>
                </div>
                <div>
                  <strong>r</strong>
                  <span>Angle of reflection</span>
                </div>
                <div>
                  <strong>Normal</strong>
                  <span>Perpendicular to mirror</span>
                </div>
              </div>

              <button className="reflection-primary" onClick={nextStage}>
                Explore Equipment →
              </button>
            </div>
          </section>
        )}

        {/* EQUIPMENT */}
        {stage === 1 && (
          <section className="reflection-section">
            <div className="reflection-section-heading">
              <span className="reflection-eyebrow">BEFORE YOU BEGIN</span>
              <h2>Equipment Required</h2>
              <p>Understand the apparatus used in this experiment.</p>
            </div>

            <div className="reflection-equipment-grid">
              {[
                ["🪞", "Plane Mirror", "Provides a smooth reflecting surface."],
                ["🔦", "Light Source", "Produces a narrow beam of light."],
                ["📐", "Protractor", "Measures angles of incidence and reflection."],
                ["📄", "White Paper", "Used to trace the rays and mark observations."],
              ].map(([icon, name, description]) => (
                <div className="reflection-equipment-card" key={name}>
                  <span>{icon}</span>
                  <h3>{name}</h3>
                  <p>{description}</p>
                </div>
              ))}
            </div>

            <div className="reflection-note">
              <strong>Safety note</strong>
              <p>
                Never look directly into a laser or concentrated light source.
              </p>
            </div>

            <button className="reflection-primary" onClick={nextStage}>
              Start Guided Experiment →
            </button>
          </section>
        )}

        {/* GUIDED EXPERIMENT */}
        {stage === 2 && (
          <section className="reflection-section">
            <div className="reflection-section-heading">
              <span className="reflection-eyebrow">STEP-BY-STEP LEARNING</span>
              <h2>Guided Experiment</h2>
              <p>Follow these steps to investigate reflection.</p>
            </div>

            <div className="reflection-guided-steps">
              {[
                [
                  "Place the mirror",
                  "Place a plane mirror vertically on a flat surface.",
                ],
                [
                  "Draw the normal",
                  "Mark the point where the light ray strikes the mirror. Draw a perpendicular line at that point.",
                ],
                [
                  "Direct the light",
                  "Direct a narrow beam of light towards the mirror at an angle.",
                ],
                [
                  "Observe reflection",
                  "Trace the incident ray and the reflected ray.",
                ],
                [
                  "Measure the angles",
                  "Use a protractor to measure both angles with respect to the normal.",
                ],
              ].map(([title, description], index) => (
                <div className="reflection-guided-step" key={title}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="reflection-observation">
              <span>💡</span>
              <div>
                <strong>What should you observe?</strong>
                <p>
                  The angle of incidence should be equal to the angle of
                  reflection for each measurement.
                </p>
              </div>
            </div>

            <button className="reflection-primary" onClick={nextStage}>
              Enter Virtual Lab →
            </button>
          </section>
        )}

        {/* FREE EXPERIMENT */}
        {stage === 3 && (
          <section className="reflection-section">
            <div className="reflection-section-heading">
              <span className="reflection-eyebrow">INTERACTIVE SIMULATION</span>
              <h2>Virtual Reflection Lab</h2>
              <p>
                Change the angle of incidence and observe how the reflected
                ray changes automatically.
              </p>
            </div>

            <div className="reflection-simulation">
              <div className="reflection-controls">
                <h3>Experiment Controls</h3>
                <p>Adjust the incident angle using the slider.</p>

                <div className="reflection-control-group">
                  <label>
                    Angle of Incidence
                    <strong>{angle}°</strong>
                  </label>

                  <input
                    type="range"
                    min="0"
                    max="80"
                    value={angle}
                    onChange={(e) => setAngle(Number(e.target.value))}
                  />

                  <div className="reflection-range-labels">
                    <span>0°</span>
                    <span>40°</span>
                    <span>80°</span>
                  </div>
                </div>

                <div className="reflection-reading">
                  <span>Angle of Incidence</span>
                  <strong>{angle}°</strong>

                  <span>Angle of Reflection</span>
                  <strong>{angle}°</strong>

                  <div className="reflection-law-status">
                    ✓ Law of reflection verified
                  </div>
                </div>

                <button
                  className="reflection-secondary"
                  onClick={resetSimulation}
                >
                  ↻ Reset Simulation
                </button>
              </div>

              <div className="reflection-visual">
                <svg
                  viewBox="0 0 700 440"
                  className="reflection-svg"
                  role="img"
                  aria-label="Interactive diagram showing incident and reflected light rays"
                >
                  <defs>
                    <marker
                      id="incidentArrow"
                      markerWidth="9"
                      markerHeight="9"
                      refX="7"
                      refY="3"
                      orient="auto"
                    >
                      <path d="M0,0 L0,6 L8,3 Z" fill="#ed914f" />
                    </marker>

                    <marker
                      id="reflectedArrow"
                      markerWidth="9"
                      markerHeight="9"
                      refX="7"
                      refY="3"
                      orient="auto"
                    >
                      <path d="M0,0 L0,6 L8,3 Z" fill="#7956d8" />
                    </marker>
                  </defs>

                  {/* Mirror */}
                  <line
                    x1="70"
                    y1={centerY}
                    x2="630"
                    y2={centerY}
                    stroke="#68758a"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />

                  <text x="350" y="280" textAnchor="middle" className="svg-label">
                    PLANE MIRROR
                  </text>

                  {/* Normal */}
                  <line
                    x1={centerX}
                    y1="25"
                    x2={centerX}
                    y2="405"
                    stroke="#a5a0b0"
                    strokeWidth="2"
                    strokeDasharray="7 7"
                  />

                  <text x="365" y="42" className="svg-label">
                    NORMAL
                  </text>

                  {/* Incident Ray */}
                  <line
                    x1={incidentX}
                    y1={incidentY}
                    x2={centerX}
                    y2={centerY}
                    stroke="#ed914f"
                    strokeWidth="4"
                    markerEnd="url(#incidentArrow)"
                  />

                  <text
                    x={incidentX - 5}
                    y={incidentY - 12}
                    className="svg-label"
                  >
                    INCIDENT RAY
                  </text>

                  {/* Reflected Ray */}
                  <line
                    x1={centerX}
                    y1={centerY}
                    x2={reflectedX}
                    y2={reflectedY}
                    stroke="#7956d8"
                    strokeWidth="4"
                    markerEnd="url(#reflectedArrow)"
                  />

                  <text
                    x={reflectedX + 5}
                    y={reflectedY - 12}
                    className="svg-label"
                  >
                    REFLECTED RAY
                  </text>

                  {/* Angle arcs */}
                  <path
                    d={`M ${centerX} ${centerY - 75}
                    A 75 75 0 0 0
                    ${centerX - 75 * Math.sin(radians)}
                    ${centerY - 75 * Math.cos(radians)}`}
                    fill="none"
                    stroke="#ed914f"
                    strokeWidth="3"
                  />

                  <path
                    d={`M ${centerX} ${centerY - 75}
                    A 75 75 0 0 1
                    ${centerX + 75 * Math.sin(radians)}
                    ${centerY - 75 * Math.cos(radians)}`}
                    fill="none"
                    stroke="#7956d8"
                    strokeWidth="3"
                  />

                  <text
                    x={centerX - 65 * Math.sin(radians / 2)}
                    y={centerY - 65 * Math.cos(radians / 2)}
                    fill="#ed914f"
                    fontSize="17"
                    fontWeight="bold"
                  >
                    {angle}°
                  </text>

                  <text
                    x={centerX + 65 * Math.sin(radians / 2)}
                    y={centerY - 65 * Math.cos(radians / 2)}
                    fill="#7956d8"
                    fontSize="17"
                    fontWeight="bold"
                  >
                    {angle}°
                  </text>

                  <circle
                    cx={centerX}
                    cy={centerY}
                    r="6"
                    fill="#29243a"
                  />

                  <text x="350" y="430" textAnchor="middle" className="svg-caption">
                    Angle of incidence = Angle of reflection
                  </text>
                </svg>

                <div className="reflection-legend">
                  <span><i className="incident-dot" /> Incident ray</span>
                  <span><i className="reflected-dot" /> Reflected ray</span>
                  <span><i className="normal-dot" /> Normal</span>
                </div>
              </div>
            </div>

            <div className="reflection-observation-controls">
              <div>
                <h3>Record Your Observation</h3>
                <p>Add the current angle to your observation table.</p>
              </div>

              <button
                className="reflection-primary"
                onClick={addObservation}
              >
                + Record Observation
              </button>
            </div>
          </section>
        )}

        {/* RESULTS AND QUIZ */}
        {stage === 4 && (
          <section className="reflection-section">
            <div className="reflection-section-heading">
              <span className="reflection-eyebrow">EXPERIMENT SUMMARY</span>
              <h2>Results & Quiz</h2>
              <p>Review your observations and test your understanding.</p>
            </div>

            <div className="reflection-results-card">
              <h3>Observation Table</h3>

              <div className="reflection-table-wrapper">
                <table className="reflection-table">
                  <thead>
                    <tr>
                      <th>Trial</th>
                      <th>Angle of Incidence</th>
                      <th>Angle of Reflection</th>
                      <th>Observation</th>
                    </tr>
                  </thead>

                  <tbody>
                    {observations.map((value, index) => (
                      <tr key={value}>
                        <td>{index + 1}</td>
                        <td>{value}°</td>
                        <td>{value}°</td>
                        <td className="reflection-valid">Equal ✓</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="reflection-conclusion">
                <strong>Conclusion</strong>
                <p>
                  The angle of incidence is equal to the angle of reflection.
                  Hence, the first law of reflection is verified in the
                  ideal plane-mirror simulation.
                </p>
              </div>
            </div>

            <div className="reflection-quiz-card">
              <div className="reflection-quiz-heading">
                <span className="reflection-eyebrow">KNOWLEDGE CHECK</span>
                <h3>Test Your Understanding</h3>
                <p>Answer all five questions.</p>
              </div>

              {questions.map((question, index) => (
                <div className="reflection-question" key={index}>
                  <h4>{index + 1}. {question.question}</h4>

                  <div className="reflection-options">
                    {question.options.map((option, optionIndex) => {
                      const selected = answers[index] === optionIndex;
                      const correct =
                        submitted && optionIndex === question.answer;

                      return (
                        <button
                          key={option}
                          disabled={submitted}
                          className={`reflection-option ${
                            selected ? "selected" : ""
                          } ${correct ? "correct" : ""}`}
                          onClick={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              [index]: optionIndex,
                            }))
                          }
                        >
                          <span>
                            {String.fromCharCode(65 + optionIndex)}
                          </span>
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {!submitted ? (
                <button
                  className="reflection-primary"
                  disabled={Object.keys(answers).length !== questions.length}
                  onClick={() => setSubmitted(true)}
                >
                  Submit Answers
                </button>
              ) : (
                <div className="reflection-quiz-result">
                  <span>🏆</span>
                  <h3>Quiz Completed!</h3>
                  <strong>{score} / {questions.length}</strong>
                  <p>
                    {score === 5
                      ? "Excellent work! You understand the laws of reflection."
                      : "Good attempt! Review the experiment and try again."}
                  </p>

                  <button
                    className="reflection-secondary"
                    onClick={() => {
                      setAnswers({});
                      setSubmitted(false);
                    }}
                  >
                    Try Again
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Bottom Navigation */}
        <div className="reflection-bottom-navigation">
          <button onClick={previousStage} disabled={stage === 0}>
            ← Previous
          </button>

          <span>
            STAGE {stage + 1} OF {stages.length}
          </span>

          <button onClick={nextStage} disabled={stage === 4}>
            Next →
          </button>
        </div>
      </main>
    </div>
  );
}