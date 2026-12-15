import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Lenses.css";

const stages = ["Introduction", "Equipment", "Guided Experiment", "Free Experiment", "Results & Quiz"];

const questions = [
  { question: "A convex lens is also known as a:", options: ["Diverging lens", "Converging lens", "Plane mirror", "Prism"], answer: 1 },
  { question: "A concave lens generally forms which type of image for a real object?", options: ["Virtual, erect and diminished", "Real, inverted and enlarged", "Real and erect", "Virtual and enlarged"], answer: 0 },
  { question: "The point where parallel rays meet after passing through a convex lens is called the:", options: ["Optical centre", "Pole", "Principal focus", "Aperture"], answer: 2 },
  { question: "Which equation is the thin lens formula using Cartesian sign convention?", options: ["1/f = 1/v - 1/u", "1/f = u + v", "f = uv", "1/f = 1/u - 1/v"], answer: 0 },
  { question: "The SI unit of focal length is:", options: ["Dioptre", "Metre", "Newton", "Watt"], answer: 1 },
];

export default function Lenses() {
  const navigate = useNavigate();
  const [stage, setStage] = useState(0);
  const [lensType, setLensType] = useState("convex");
  const [objectDistance, setObjectDistance] = useState(30);
  const [focalLength, setFocalLength] = useState(15);
  const [observations, setObservations] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  // Cartesian convention: object distance u is negative; convex f positive, concave f negative.
  const u = -objectDistance;
  const f = lensType === "convex" ? focalLength : -focalLength;
  const denominator = (1 / f) + (1 / u);
  const v = Math.abs(denominator) < 0.0001 ? null : 1 / denominator;
  const magnification = v === null ? null : v / u;
  const imageNature = v === null
    ? "Image at infinity"
    : v > 0
      ? "Real and inverted"
      : "Virtual and erect";
  const score = questions.reduce((total, question, index) => total + (answers[index] === question.answer ? 1 : 0), 0);

  const diagram = useMemo(() => {
    const centerX = 350;
    const centerY = 235;
    const scale = 5;
    const lensHeight = 150;
    const objectX = centerX - objectDistance * scale;
    const objectHeight = 70;
    const imageX = v === null ? null : centerX + v * scale;
    const imageHeight = magnification === null ? null : -magnification * objectHeight;
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    return {
      centerX, centerY, lensHeight, objectX: clamp(objectX, 35, 320), objectTop: centerY - objectHeight,
      imageX: imageX === null ? null : clamp(imageX, 25, 675),
      imageTop: imageHeight === null ? null : centerY + clamp(imageHeight, -180, 180),
      imageBottom: centerY,
      scale,
    };
  }, [objectDistance, v, magnification]);

  const addObservation = () => setObservations((current) => [
    ...current,
    { trial: current.length + 1, type: lensType, u: u.toFixed(1), f: f.toFixed(1), v: v === null ? "∞" : v.toFixed(1), m: magnification === null ? "—" : magnification.toFixed(2), nature: imageNature },
  ]);

  const resetSimulation = () => {
    setLensType("convex");
    setObjectDistance(30);
    setFocalLength(15);
  };

  const nextStage = () => setStage((current) => Math.min(current + 1, 4));
  const previousStage = () => setStage((current) => Math.max(current - 1, 0));

  return (
    <div className="lenses-page">
      <nav className="lenses-nav">
        <div className="lenses-breadcrumb">VIRTUAL LABS <span>/</span> PHYSICS <span>/</span> LENSES</div>
        <button className="lenses-back" onClick={() => navigate("/physics")}>← Back to Experiments</button>
      </nav>

      <main className="lenses-main">
        <header className="lenses-heading">
          <span className="lenses-eyebrow">PHYSICS LABORATORY · EXPERIMENT 05</span>
          <h1>Convex & <span>Concave Lenses</span></h1>
          <p>Investigate how lenses bend light and how object position affects the image formed.</p>
        </header>

        <div className="lenses-stages">
          {stages.map((name, index) => (
            <button key={name} className={`lenses-stage ${stage === index ? "active" : ""} ${stage > index ? "completed" : ""}`} onClick={() => setStage(index)}>
              <span className="lenses-stage-number">{stage > index ? "✓" : `0${index + 1}`}</span>
              <span className="lenses-stage-name">{name}</span>
            </button>
          ))}
        </div>

        {stage === 0 && (
          <section className="lenses-intro-card">
            <div className="lenses-intro-art"><div className="lenses-art-icon">🔍</div><span className="lenses-art-spark spark-a">✦</span><span className="lenses-art-spark spark-b">✧</span></div>
            <div className="lenses-intro-text">
              <span className="lenses-eyebrow">THE SCIENCE OF LIGHT</span>
              <h2>How do lenses work?</h2>
              <p>A lens is a transparent optical device that refracts light. A convex lens is thicker at the centre and converges parallel rays. A concave lens is thinner at the centre and diverges parallel rays.</p>
              <h3>Thin Lens Formula</h3>
              <p>For a thin lens, object distance, image distance and focal length are related by the lens formula.</p>
              <div className="lenses-formula">1/f = 1/v − 1/u</div>
              <div className="lenses-note">
                <strong>Sign convention</strong>
                <p>The thin lens formula is the same for both lenses. Using the Cartesian sign convention, focal length is positive for a convex lens and negative for a concave lens. The sign changes the calculated image position and nature.</p>
              </div>
              <div className="lenses-definitions"><div><strong>u</strong><span>Object distance</span></div><div><strong>v</strong><span>Image distance</span></div><div><strong>f</strong><span>Focal length</span></div></div>
              <button className="lenses-primary" onClick={nextStage}>Explore Equipment →</button>
            </div>
          </section>
        )}

        {stage === 1 && (
          <section className="lenses-section">
            <div className="lenses-section-heading"><span className="lenses-eyebrow">BEFORE YOU BEGIN</span><h2>Equipment Required</h2><p>Common apparatus used to study image formation by lenses.</p></div>
            <div className="lenses-equipment-grid">
              {[
                ["🔎", "Convex lens", "Converges light rays towards a principal focus."],
                ["🌓", "Concave lens", "Diverges light rays as they pass through it."],
                ["🕯️", "Object / candle", "Acts as the object whose image is formed."],
                ["📏", "Metre scale", "Measures object and image distances."],
                ["🖥️", "Screen", "Can be used to locate a real image."],
              ].map(([icon, name, description]) => <div className="lenses-equipment-card" key={name}><span>{icon}</span><h3>{name}</h3><p>{description}</p></div>)}
            </div>
            <div className="lenses-note"><strong>Safety note</strong><p>Never focus sunlight through a lens onto skin, eyes or flammable materials.</p></div>
            <button className="lenses-primary" onClick={nextStage}>Start Guided Experiment →</button>
          </section>
        )}

        {stage === 2 && (
          <section className="lenses-section">
            <div className="lenses-section-heading"><span className="lenses-eyebrow">STEP-BY-STEP LEARNING</span><h2>Guided Experiment</h2><p>Follow the steps to investigate image formation.</p></div>
            <div className="lenses-guided-steps">
              {[
                ["Set up the lens", "Place the lens vertically in a holder on an optical bench or stable surface."],
                ["Place the object", "Position an illuminated object at a measured distance from the optical centre."],
                ["Locate the image", "For a convex lens, move a screen to find a sharp real image when one is formed. A concave lens produces a virtual image."],
                ["Measure distances", "Measure object distance and image distance from the optical centre, following the chosen sign convention."],
                ["Repeat observations", "Change the object distance and note how the image position, size and nature change."],
              ].map(([title, description], index) => <div className="lenses-guided-step" key={title}><span>{String(index + 1).padStart(2, "0")}</span><div><h3>{title}</h3><p>{description}</p></div></div>)}
            </div>
            <div className="lenses-observation"><span>💡</span><div><strong>What should you observe?</strong><p>A convex lens can form real or virtual images depending on object position. A concave lens forms a virtual, erect and diminished image for a real object.</p></div></div>
            <button className="lenses-primary" onClick={nextStage}>Enter Virtual Lab →</button>
          </section>
        )}

        {stage === 3 && (
          <section className="lenses-section">
            <div className="lenses-section-heading"><span className="lenses-eyebrow">INTERACTIVE SIMULATION</span><h2>Virtual Lens Laboratory</h2><p>Choose a lens, move the object and observe the predicted image using the thin lens equation.</p></div>
            <div className="lenses-simulation">
              <div className="lenses-controls">
                <h3>Experiment Controls</h3>
                <p>Change the lens type and object position.</p>
                <div className="lenses-select-group"><label htmlFor="lens-type">Lens type</label><select id="lens-type" value={lensType} onChange={(event) => setLensType(event.target.value)}><option value="convex">Convex lens</option><option value="concave">Concave lens</option></select></div>
                <div className="lenses-control-group">
                  <label htmlFor="object-distance">Object distance <strong>{objectDistance} cm</strong></label>
                  <input id="object-distance" type="range" min="10" max="80" step="1" value={objectDistance} onChange={(event) => setObjectDistance(Number(event.target.value))} />
                  <div className="lenses-range-labels"><span>10 cm</span><span>80 cm</span></div>
                </div>
                <div className="lenses-control-group">
                  <label htmlFor="focal-length">Focal length <strong>{focalLength} cm</strong></label>
                  <input id="focal-length" type="range" min="5" max="30" step="1" value={focalLength} onChange={(event) => setFocalLength(Number(event.target.value))} />
                  <div className="lenses-range-labels"><span>5 cm</span><span>30 cm</span></div>
                </div>
                <div className="lenses-readings">
                  <span>Focal length (signed)</span><strong>{f.toFixed(1)} cm</strong>
                  <span>Image distance</span><strong>{v === null ? "At infinity" : `${v.toFixed(1)} cm`}</strong>
                  <span>Magnification</span><strong>{magnification === null ? "—" : magnification.toFixed(2)}</strong>
                  <span>Image nature</span><strong className="lenses-nature">{imageNature}</strong>
                </div>
                <button className="lenses-secondary" onClick={resetSimulation}>↻ Reset Simulation</button>
              </div>

              <div className="lenses-visual">
                <div className="lenses-visual-heading"><strong>Principal Ray Diagram</strong><span>{lensType.toUpperCase()} LENS</span></div>
                <svg viewBox="0 0 700 470" className="lenses-svg" role="img" aria-label="Schematic principal axis showing object, lens, focal points and image">
                  <defs>
                    <marker id="lensRayArrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 Z" fill="#ed914f" /></marker>
                    <marker id="lensImageArrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 Z" fill="#7956d8" /></marker>
                  </defs>
                  <line x1="25" y1="235" x2="675" y2="235" stroke="#a5a0b0" strokeWidth="2" />
                  <line x1="350" y1="65" x2="350" y2="405" stroke="#7956d8" strokeWidth="4" />
                  {lensType === "convex" ? (
                    <path d="M350 65 Q300 235 350 405 Q400 235 350 65 Z" fill="#e9ddff" stroke="#7956d8" strokeWidth="2" />
                  ) : (
                    <path d="M320 65 Q370 235 320 405 L380 405 Q330 235 380 65 Z" fill="#e9ddff" stroke="#7956d8" strokeWidth="2" />
                  )}
                  <text x="360" y="52" className="lenses-svg-label">LENS</text>
                  <line x1={350 - focalLength * 5} y1="215" x2={350 - focalLength * 5} y2="255" stroke="#45a56d" strokeWidth="2" />
                  <line x1={350 + focalLength * 5} y1="215" x2={350 + focalLength * 5} y2="255" stroke="#45a56d" strokeWidth="2" />
                  <text x={350 - focalLength * 5} y="278" textAnchor="middle" className="lenses-svg-small">F</text>
                  <text x={350 + focalLength * 5} y="278" textAnchor="middle" className="lenses-svg-small">F</text>
                  <line x1={diagram.objectX} y1="235" x2={diagram.objectX} y2={diagram.objectTop} stroke="#ed914f" strokeWidth="4" markerEnd="url(#lensRayArrow)" />
                  <text x={diagram.objectX} y="215" textAnchor="middle" className="lenses-svg-label">OBJECT</text>
                  {v !== null && diagram.imageX !== null && (
                    <>
                      <line x1={diagram.imageX} y1="235" x2={diagram.imageX} y2={diagram.imageTop} stroke="#7956d8" strokeWidth="4" markerEnd="url(#lensImageArrow)" />
                      <text x={diagram.imageX} y={diagram.imageTop < 235 ? diagram.imageTop - 15 : diagram.imageTop + 20} textAnchor="middle" className="lenses-svg-label">IMAGE</text>
                    </>
                  )}
                  <line x1={diagram.objectX} y1={diagram.objectTop} x2="350" y2={diagram.objectTop} stroke="#ed914f" strokeWidth="2" strokeDasharray="5 5" opacity=".8" />
                  <line x1="350" y1={diagram.objectTop} x2={lensType === "convex" ? 350 + focalLength * 5 : 350 + focalLength * 5} y2={diagram.objectTop} stroke="#ed914f" strokeWidth="2" strokeDasharray="5 5" opacity=".65" />
                  <text x="350" y="445" textAnchor="middle" className="lenses-svg-caption">Schematic image position · distances are calculated from the thin lens formula</text>
                </svg>
                <div className="lenses-legend"><span><i className="lens-object-dot" /> Object</span><span><i className="lens-image-dot" /> Image</span><span><i className="lens-focus-dot" /> Principal focus</span></div>
                <div className="lenses-live-note">This is a simplified schematic of object and image positions, not a full-scale optical ray trace. Use the numerical readings for the calculated distances and magnification.</div>
              </div>
            </div>

            <div className="lenses-observation-controls"><div><h3>Record Your Observation</h3><p>Save the current lens settings and calculated image properties.</p></div><button className="lenses-primary" onClick={addObservation}>+ Record Observation</button></div>
          </section>
        )}

        {stage === 4 && (
          <section className="lenses-section">
            <div className="lenses-section-heading"><span className="lenses-eyebrow">EXPERIMENT SUMMARY</span><h2>Results & Quiz</h2><p>Review your observations and test your understanding.</p></div>
            <div className="lenses-results-card">
              <h3>Observation Table</h3>
              <div className="lenses-table-wrapper"><table className="lenses-table"><thead><tr><th>Trial</th><th>Lens</th><th>u (cm)</th><th>f (cm)</th><th>v (cm)</th><th>Magnification</th><th>Image nature</th></tr></thead><tbody>{observations.length ? observations.map((item) => <tr key={item.trial}><td>{item.trial}</td><td>{item.type}</td><td>{item.u}</td><td>{item.f}</td><td>{item.v}</td><td>{item.m}</td><td>{item.nature}</td></tr>) : <tr><td colSpan="7" className="lenses-empty">No observations recorded yet. Return to Free Experiment and record a trial.</td></tr>}</tbody></table></div>
              <div className="lenses-conclusion"><strong>Conclusion</strong><p>A convex lens is converging and may form real or virtual images depending on object position. A concave lens is diverging and forms a virtual, erect and diminished image for a real object. Image distance and magnification are determined using the thin lens formula and the sign convention.</p></div>
            </div>
            <div className="lenses-quiz-card">
              <div className="lenses-quiz-heading"><span className="lenses-eyebrow">KNOWLEDGE CHECK</span><h3>Test Your Understanding</h3><p>Answer all five questions.</p></div>
              {questions.map((question, index) => <div className="lenses-question" key={question.question}><h4>{index + 1}. {question.question}</h4><div className="lenses-options">{question.options.map((option, optionIndex) => {
                const selected = answers[index] === optionIndex;
                const correct = submitted && optionIndex === question.answer;
                return <button key={option} disabled={submitted} className={`lenses-option ${selected ? "selected" : ""} ${correct ? "correct" : ""}`} onClick={() => setAnswers((current) => ({ ...current, [index]: optionIndex }))}><span>{String.fromCharCode(65 + optionIndex)}</span>{option}</button>;
              })}</div></div>)}
              {!submitted ? <button className="lenses-primary" disabled={Object.keys(answers).length !== questions.length} onClick={() => setSubmitted(true)}>Submit Answers</button> : <div className="lenses-quiz-result"><span>🏆</span><h3>Quiz Completed!</h3><strong>{score} / {questions.length}</strong><p>{score === 5 ? "Excellent work! You understand lenses and image formation." : "Good attempt! Review the experiment and try again."}</p><button className="lenses-secondary" onClick={() => { setAnswers({}); setSubmitted(false); }}>Try Again</button></div>}
            </div>
          </section>
        )}

        <div className="lenses-bottom-navigation"><button onClick={previousStage} disabled={stage === 0}>← Previous</button><span>STAGE {stage + 1} OF {stages.length}</span><button onClick={nextStage} disabled={stage === 4}>Next →</button></div>
      </main>
    </div>
  );
}
