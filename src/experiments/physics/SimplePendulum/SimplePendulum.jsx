import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./SimplePendulum.css";

const stages = ["Introduction", "Equipment", "Guided Experiment", "Free Experiment", "Results & Quiz"];

const questions = [
  {
    question: "What is one complete oscillation of a simple pendulum?",
    options: ["Moving from one extreme to the other only", "One complete to-and-fro motion", "Moving only through the mean position", "One-quarter of a swing"],
    answer: 1,
  },
  {
    question: "Which factor affects the time period of a simple pendulum for small oscillations?",
    options: ["Mass of the bob", "Colour of the bob", "Length of the pendulum", "Material of the string"],
    answer: 2,
  },
  {
    question: "What is the SI unit of time period?",
    options: ["Metre", "Second", "Newton", "Kilogram"],
    answer: 1,
  },
  {
    question: "What happens to the time period when the length is increased?",
    options: ["It increases", "It decreases", "It becomes zero", "It stays exactly the same"],
    answer: 0,
  },
  {
    question: "Which formula gives the time period for small angular oscillations?",
    options: ["T = 2π√(L/g)", "T = 2π√(g/L)", "T = L/g", "T = mg"],
    answer: 0,
  },
];

export default function SimplePendulum() {
  const navigate = useNavigate();
  const [stage, setStage] = useState(0);
  const [length, setLength] = useState(1.0);
  const [mass, setMass] = useState(100);
  const [amplitude, setAmplitude] = useState(15);
  const [gravity, setGravity] = useState(9.81);
  const [running, setRunning] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [observations, setObservations] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const period = 2 * Math.PI * Math.sqrt(length / gravity);
  const frequency = 1 / period;
  const angularFrequency = 2 * Math.PI / period;
  const currentAngle = running ? amplitude * Math.cos(angularFrequency * elapsed) : amplitude;
  const bobX = 350 + 190 * Math.sin((currentAngle * Math.PI) / 180);
  const bobY = 90 + 190 * Math.cos((currentAngle * Math.PI) / 180);
  const score = questions.reduce((total, question, index) => total + (answers[index] === question.answer ? 1 : 0), 0);

  useEffect(() => {
    if (!running || stage !== 3) return undefined;
    const timer = window.setInterval(() => setElapsed((time) => time + 0.025), 25);
    return () => window.clearInterval(timer);
  }, [running, stage]);

  useEffect(() => {
    setElapsed(0);
  }, [length, amplitude, gravity]);

  const nextStage = () => setStage((current) => Math.min(current + 1, 4));
  const previousStage = () => setStage((current) => Math.max(current - 1, 0));

  const resetSimulation = () => {
    setLength(1.0);
    setMass(100);
    setAmplitude(15);
    setGravity(9.81);
    setElapsed(0);
    setRunning(true);
  };

  const addObservation = () => {
    setObservations((current) => [
      ...current,
      {
        trial: current.length + 1,
        length: length.toFixed(2),
        mass,
        measuredPeriod: period.toFixed(2),
        frequency: frequency.toFixed(2),
      },
    ]);
  };

  const theoreticalData = useMemo(() => {
    return [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((value) => ({
      length: value,
      period: 2 * Math.PI * Math.sqrt(value / gravity),
    }));
  }, [gravity]);

  return (
    <div className="pendulum-page">
      <nav className="pendulum-nav">
        <div className="pendulum-breadcrumb">VIRTUAL LABS <span>/</span> PHYSICS <span>/</span> SIMPLE PENDULUM</div>
        <button className="pendulum-back" onClick={() => navigate("/physics")}>← Back to Experiments</button>
      </nav>

      <main className="pendulum-main">
        <header className="pendulum-heading">
          <span className="pendulum-eyebrow">PHYSICS LABORATORY · EXPERIMENT 04</span>
          <h1>Simple <span>Pendulum</span></h1>
          <p>Explore periodic motion and investigate how the length of a pendulum affects its time period.</p>
        </header>

        <div className="pendulum-stages">
          {stages.map((name, index) => (
            <button key={name} className={`pendulum-stage ${stage === index ? "active" : ""} ${stage > index ? "completed" : ""}`} onClick={() => setStage(index)}>
              <span className="pendulum-stage-number">{stage > index ? "✓" : `0${index + 1}`}</span>
              <span className="pendulum-stage-name">{name}</span>
            </button>
          ))}
        </div>

        {stage === 0 && (
          <section className="pendulum-intro-card">
            <div className="pendulum-intro-art">
              <div className="pendulum-art-icon">⏱️</div>
              <span className="pendulum-art-spark spark-a">✦</span>
              <span className="pendulum-art-spark spark-b">✧</span>
            </div>
            <div className="pendulum-intro-text">
              <span className="pendulum-eyebrow">THE SCIENCE OF MOTION</span>
              <h2>What is a Simple Pendulum?</h2>
              <p>A simple pendulum consists of a small bob suspended from a fixed support by a light, inextensible string. When displaced and released, it swings to and fro about its mean position.</p>
              <h3>Time Period</h3>
              <p>The time period is the time taken to complete one full oscillation. For small angular displacements, it is approximately:</p>
              <div className="pendulum-formula">T = 2π √(L / g)</div>
              <div className="pendulum-definitions">
                <div><strong>T</strong><span>Time period (s)</span></div>
                <div><strong>L</strong><span>Length (m)</span></div>
                <div><strong>g</strong><span>Gravity (m/s²)</span></div>
              </div>
              <button className="pendulum-primary" onClick={nextStage}>Explore Equipment →</button>
            </div>
          </section>
        )}

        {stage === 1 && (
          <section className="pendulum-section">
            <div className="pendulum-section-heading"><span className="pendulum-eyebrow">BEFORE YOU BEGIN</span><h2>Equipment Required</h2><p>These are the common items used to study a simple pendulum.</p></div>
            <div className="pendulum-equipment-grid">
              {[
                ["🧵", "Light string", "Suspends the bob from a fixed support."],
                ["⚙️", "Pendulum bob", "A compact mass that swings back and forth."],
                ["🪝", "Rigid support", "Provides a fixed point of suspension."],
                ["⏱️", "Stopwatch", "Measures the time for a number of oscillations."],
                ["📏", "Metre scale", "Measures the pendulum length."],
              ].map(([icon, name, description]) => <div className="pendulum-equipment-card" key={name}><span>{icon}</span><h3>{name}</h3><p>{description}</p></div>)}
            </div>
            <div className="pendulum-note"><strong>Measurement tip</strong><p>Measure the length from the point of suspension to the centre of the bob.</p></div>
            <button className="pendulum-primary" onClick={nextStage}>Start Guided Experiment →</button>
          </section>
        )}

        {stage === 2 && (
          <section className="pendulum-section">
            <div className="pendulum-section-heading"><span className="pendulum-eyebrow">STEP-BY-STEP LEARNING</span><h2>Guided Experiment</h2><p>Follow the procedure to investigate the time period.</p></div>
            <div className="pendulum-guided-steps">
              {[
                ["Set up the pendulum", "Tie a small bob to one end of a light string and suspend it from a rigid support."],
                ["Measure the length", "Measure from the point of suspension to the centre of the bob."],
                ["Displace the bob", "Pull the bob slightly to one side, keeping the angular displacement small."],
                ["Release and time", "Release the bob gently without pushing it. Measure the time for 10 complete oscillations."],
                ["Calculate the period", "Divide the total measured time by the number of oscillations. Repeat for different lengths."],
              ].map(([title, description], index) => <div className="pendulum-guided-step" key={title}><span>{String(index + 1).padStart(2, "0")}</span><div><h3>{title}</h3><p>{description}</p></div></div>)}
            </div>
            <div className="pendulum-observation"><span>💡</span><div><strong>What should you observe?</strong><p>A longer pendulum takes more time to complete one oscillation. For small oscillations, the time period does not depend on the mass of the bob.</p></div></div>
            <button className="pendulum-primary" onClick={nextStage}>Enter Virtual Lab →</button>
          </section>
        )}

        {stage === 3 && (
          <section className="pendulum-section">
            <div className="pendulum-section-heading"><span className="pendulum-eyebrow">INTERACTIVE SIMULATION</span><h2>Virtual Pendulum Lab</h2><p>Change the pendulum properties and observe its oscillation and calculated time period.</p></div>
            <div className="pendulum-simulation">
              <div className="pendulum-controls">
                <h3>Experiment Controls</h3>
                <p>Adjust one variable at a time and observe the readings.</p>
                <div className="pendulum-control-group">
                  <label htmlFor="pendulum-length">String length <strong>{length.toFixed(2)} m</strong></label>
                  <input id="pendulum-length" type="range" min="0.25" max="2" step="0.05" value={length} onChange={(event) => setLength(Number(event.target.value))} />
                  <div className="pendulum-range-labels"><span>0.25 m</span><span>2.00 m</span></div>
                </div>
                <div className="pendulum-control-group">
                  <label htmlFor="pendulum-mass">Bob mass <strong>{mass} g</strong></label>
                  <input id="pendulum-mass" type="range" min="50" max="500" step="10" value={mass} onChange={(event) => setMass(Number(event.target.value))} />
                  <div className="pendulum-range-labels"><span>50 g</span><span>500 g</span></div>
                </div>
                <div className="pendulum-control-group">
                  <label htmlFor="pendulum-amplitude">Initial angle <strong>{amplitude}°</strong></label>
                  <input id="pendulum-amplitude" type="range" min="5" max="30" step="1" value={amplitude} onChange={(event) => setAmplitude(Number(event.target.value))} />
                  <div className="pendulum-range-labels"><span>5°</span><span>30°</span></div>
                </div>
                <div className="pendulum-control-group">
                  <label htmlFor="pendulum-gravity">Gravity <strong>{gravity.toFixed(2)} m/s²</strong></label>
                  <input id="pendulum-gravity" type="range" min="1.62" max="24.79" step="0.01" value={gravity} onChange={(event) => setGravity(Number(event.target.value))} />
                  <div className="pendulum-range-labels"><span>Moon</span><span>Jupiter</span></div>
                </div>
                <div className="pendulum-readings">
                  <span>Calculated time period</span><strong>{period.toFixed(2)} s</strong>
                  <span>Frequency</span><strong>{frequency.toFixed(2)} Hz</strong>
                  <span>Angular frequency</span><strong>{angularFrequency.toFixed(2)} rad/s</strong>
                  <div className="pendulum-law-status">✓ T = 2π√(L/g)</div>
                </div>
                <div className="pendulum-control-actions">
                  <button className="pendulum-secondary" onClick={() => setRunning((value) => !value)}>{running ? "Ⅱ Pause" : "▶ Resume"}</button>
                  <button className="pendulum-secondary" onClick={resetSimulation}>↻ Reset</button>
                </div>
              </div>

              <div className="pendulum-visual">
                <div className="pendulum-visual-heading"><strong>Live Pendulum</strong><span>{running ? "● SIMULATION RUNNING" : "Ⅱ PAUSED"}</span></div>
                <svg viewBox="0 0 700 440" className="pendulum-svg" role="img" aria-label="Animated simple pendulum with a suspended bob">
                  <defs>
                    <linearGradient id="pendulumBobGradient" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stopColor="#ffbd8d" /><stop offset="100%" stopColor="#e98144" /></linearGradient>
                  </defs>
                  <rect x="100" y="48" width="500" height="18" rx="9" fill="#a5a0b0" />
                  <rect x="330" y="45" width="40" height="22" rx="5" fill="#7956d8" />
                  <line x1="350" y1="66" x2="350" y2="360" stroke="#d8d1df" strokeWidth="2" strokeDasharray="7 7" />
                  <path d="M 350 90 A 190 190 0 0 0 252 117" fill="none" stroke="#c9c0d2" strokeWidth="2" strokeDasharray="5 6" />
                  <path d="M 350 90 A 190 190 0 0 1 448 117" fill="none" stroke="#c9c0d2" strokeWidth="2" strokeDasharray="5 6" />
                  <line x1="350" y1="90" x2={bobX} y2={bobY} stroke="#7956d8" strokeWidth="4" strokeLinecap="round" />
                  <circle cx="350" cy="90" r="7" fill="#29243a" />
                  <circle cx={bobX} cy={bobY} r="27" fill="url(#pendulumBobGradient)" stroke="#df8548" strokeWidth="2" />
                  <circle cx={bobX - 8} cy={bobY - 9} r="6" fill="#fff2e7" opacity=".8" />
                  <text x="350" y="32" textAnchor="middle" className="pendulum-svg-label">FIXED SUPPORT</text>
                  <text x="350" y="405" textAnchor="middle" className="pendulum-svg-caption">Length: {length.toFixed(2)} m · Bob mass: {mass} g</text>
                  <text x="365" y="115" className="pendulum-svg-label">MEAN POSITION</text>
                </svg>
                <div className="pendulum-legend"><span><i /> String and bob</span><span><b /> Mean position</span></div>
                <div className="pendulum-live-note">The bob's mass does not appear in the ideal small-angle time-period formula. Try changing the mass while keeping the length and gravity constant.</div>
              </div>
            </div>
            <div className="pendulum-observation-controls"><div><h3>Record Your Observation</h3><p>Save the current settings and calculated time period.</p></div><button className="pendulum-primary" onClick={addObservation}>+ Record Observation</button></div>
          </section>
        )}

        {stage === 4 && (
          <section className="pendulum-section">
            <div className="pendulum-section-heading"><span className="pendulum-eyebrow">EXPERIMENT SUMMARY</span><h2>Results & Quiz</h2><p>Review your recorded trials and test your understanding.</p></div>
            <div className="pendulum-results-card">
              <h3>Observation Table</h3>
              <div className="pendulum-table-wrapper">
                <table className="pendulum-table">
                  <thead><tr><th>Trial</th><th>Length</th><th>Mass</th><th>Calculated Period</th><th>Frequency</th></tr></thead>
                  <tbody>{observations.length ? observations.map((item) => <tr key={item.trial}><td>{item.trial}</td><td>{item.length} m</td><td>{item.mass} g</td><td>{item.measuredPeriod} s</td><td>{item.frequency} Hz</td></tr>) : <tr><td colSpan="5" className="pendulum-empty">No observations recorded yet. Return to Free Experiment and record a trial.</td></tr>}</tbody>
                </table>
              </div>
              <div className="pendulum-results-card-inner">
                <h4>How length affects time period</h4>
                <div className="pendulum-mini-table"><span>Length (m)</span><span>Calculated T (s)</span>{theoreticalData.map((item) => <ReactRow key={item.length} left={item.length.toFixed(2)} right={item.period.toFixed(2)} />)}</div>
              </div>
              <div className="pendulum-conclusion"><strong>Conclusion</strong><p>For small angular oscillations, the time period of a simple pendulum increases with the square root of its length and decreases as gravitational acceleration increases. In the ideal model, the time period is independent of the bob's mass.</p></div>
            </div>

            <div className="pendulum-quiz-card">
              <div className="pendulum-quiz-heading"><span className="pendulum-eyebrow">KNOWLEDGE CHECK</span><h3>Test Your Understanding</h3><p>Answer all five questions.</p></div>
              {questions.map((question, index) => <div className="pendulum-question" key={question.question}><h4>{index + 1}. {question.question}</h4><div className="pendulum-options">{question.options.map((option, optionIndex) => {
                const selected = answers[index] === optionIndex;
                const correct = submitted && optionIndex === question.answer;
                return <button key={option} disabled={submitted} className={`pendulum-option ${selected ? "selected" : ""} ${correct ? "correct" : ""}`} onClick={() => setAnswers((current) => ({ ...current, [index]: optionIndex }))}><span>{String.fromCharCode(65 + optionIndex)}</span>{option}</button>;
              })}</div></div>)}
              {!submitted ? <button className="pendulum-primary" disabled={Object.keys(answers).length !== questions.length} onClick={() => setSubmitted(true)}>Submit Answers</button> : <div className="pendulum-quiz-result"><span>🏆</span><h3>Quiz Completed!</h3><strong>{score} / {questions.length}</strong><p>{score === 5 ? "Excellent work! You understand simple pendulum motion." : "Good attempt! Review the experiment and try again."}</p><button className="pendulum-secondary" onClick={() => { setAnswers({}); setSubmitted(false); }}>Try Again</button></div>}
            </div>
          </section>
        )}

        <div className="pendulum-bottom-navigation">
          <button onClick={previousStage} disabled={stage === 0}>← Previous</button>
          <span>STAGE {stage + 1} OF {stages.length}</span>
          <button onClick={nextStage} disabled={stage === 4}>Next →</button>
        </div>
      </main>
    </div>
  );
}

function ReactRow({ left, right }) {
  return <><span>{left}</span><span>{right}</span></>;
}
