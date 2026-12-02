import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Circuit from './Circuit'
import { calculateCurrent } from './calculations'
import './OhmsLaw.css'

function OhmsLaw() {

  const navigate = useNavigate()

  // Experiment stage
  const [stage, setStage] = useState(0)

  // Circuit values
  const [voltage, setVoltage] = useState(6)
  const [resistance, setResistance] = useState(30)

  // Calculate current automatically
  const current = calculateCurrent(voltage, resistance)

  const stages = [
    'Introduction',
    'Equipment',
    'Guided Experiment',
    'Free Experiment',
    'Results & Quiz'
  ]

  function nextStage() {
    setStage((previous) => Math.min(previous + 1, 4))
  }

  function previousStage() {
    setStage((previous) => Math.max(previous - 1, 0))
  }

  function resetCircuit() {
    setVoltage(6)
    setResistance(30)
  }

  // Reusable simulation component
  function SimulationPanel() {
    return (
      <div className="simulation-layout">

        <div className="simulation-controls">

          <div className="control-heading">
            <span className="content-eyebrow">CIRCUIT CONTROLS</span>
            <h3>Adjust your circuit.</h3>
            <p>Change the values and observe what happens.</p>
          </div>

          {/* Voltage control */}
          <div className="control-group">

            <div className="control-label">
              <label>Voltage</label>
              <strong>{voltage} V</strong>
            </div>

            <input
              type="range"
              min="1"
              max="12"
              step="1"
              value={voltage}
              onChange={(event) => setVoltage(Number(event.target.value))}
            />

            <div className="range-labels">
              <span>1 V</span>
              <span>12 V</span>
            </div>

          </div>

          {/* Resistance control */}
          <div className="control-group">

            <div className="control-label">
              <label>Resistance</label>
              <strong>{resistance} Ω</strong>
            </div>

            <input
              type="range"
              min="10"
              max="100"
              step="5"
              value={resistance}
              onChange={(event) => setResistance(Number(event.target.value))}
            />

            <div className="range-labels">
              <span>10 Ω</span>
              <span>100 Ω</span>
            </div>

          </div>

          {/* Current reading */}
          <div className="current-result">

            <span>Calculated Current</span>

            <strong>{current.toFixed(2)} A</strong>

            <p>
              I = V ÷ R
            </p>

            <p>
              I = {voltage} ÷ {resistance}
            </p>

          </div>

          <button
            className="reset-circuit-button"
            onClick={resetCircuit}
          >
            ↻ Reset Circuit
          </button>

        </div>

        {/* Circuit diagram */}
        <div className="simulation-visual">

          <Circuit
            voltage={voltage}
            resistance={resistance}
            current={current}
          />

        </div>

      </div>
    )
  }

  return (

    <div className="ohms-page">

      {/* Navigation */}

      <nav className="ohms-nav">

        <div className="brand">
          <span className="brand-icon">✳</span>
          <span>Virtual<span>Lab</span></span>
        </div>

        <div className="ohms-breadcrumb">
          PHYSICS <span>/</span> ELECTRICITY <span>/</span> OHM'S LAW
        </div>

        <button
          className="ohms-back"
          onClick={() => navigate('/physics')}
        >
          ← Physics Lab
        </button>

      </nav>


      <main className="ohms-main">

        {/* Experiment Heading */}

        <header className="ohms-heading">

          <div className="ohms-heading-label">
            EXPERIMENT 01 · ELECTRICITY
          </div>

          <h1>
            Discover <span>Ohm's Law.</span>
          </h1>

          <p>
            Investigate the relationship between voltage,
            current and resistance through a virtual circuit.
          </p>

        </header>


        {/* Five-stage Navigation */}

        <div className="ohms-stages">

          {stages.map((item, index) => (

            <button
              key={item}
              className={`ohms-stage ${
                stage === index ? 'active' : ''
              } ${stage > index ? 'completed' : ''}`}
              onClick={() => setStage(index)}
            >

              <span className="stage-number">
                {stage > index ? '✓' : `0${index + 1}`}
              </span>

              <span className="stage-name">
                {item}
              </span>

            </button>

          ))}

        </div>


        {/* Stage 1: Introduction */}

        {stage === 0 && (

          <section className="ohms-intro-card">

            <div className="ohms-intro-art">
              <div className="intro-electric">⚡</div>
              <span className="intro-spark spark-one">✦</span>
              <span className="intro-spark spark-two">+</span>
            </div>

            <div className="ohms-intro-text">

              <span className="content-eyebrow">
                FIRST, UNDERSTAND THE CONCEPT
              </span>

              <h2>What is Ohm's Law?</h2>

              <p>
                Ohm's Law describes the relationship between
                voltage, current and resistance in an
                electrical circuit.
              </p>

              <div className="ohms-formula">
                V = I × R
              </div>

              <div className="formula-explanation">

                <div>
                  <strong>V</strong>
                  <span>Voltage (Volts)</span>
                </div>

                <div>
                  <strong>I</strong>
                  <span>Current (Amperes)</span>
                </div>

                <div>
                  <strong>R</strong>
                  <span>Resistance (Ohms)</span>
                </div>

              </div>

              <p>
                The current flowing through a conductor is
                directly proportional to the voltage and
                inversely proportional to its resistance,
                provided physical conditions remain constant.
              </p>

              <button
                className="ohms-primary-button"
                onClick={nextStage}
              >
                Explore the Equipment →
              </button>

            </div>

          </section>

        )}


        {/* Stage 2: Equipment */}

        {stage === 1 && (

          <section className="ohms-content">

            <div className="equipment-heading">

              <span className="content-eyebrow">
                GET TO KNOW YOUR EQUIPMENT
              </span>

              <h2>Meet the components.</h2>

              <p>
                Learn about the equipment used in our experiment.
              </p>

            </div>


            <div className="equipment-grid">

              <div className="equipment-card">
                <div className="equipment-icon">🔋</div>
                <h3>Battery</h3>
                <p>
                  Supplies electrical energy and provides
                  voltage to the circuit.
                </p>
              </div>

              <div className="equipment-card">
                <div className="equipment-icon">🟫</div>
                <h3>Resistor</h3>
                <p>
                  Opposes the flow of electrical current.
                </p>
              </div>

              <div className="equipment-card">
                <div className="equipment-icon">📟</div>
                <h3>Ammeter</h3>
                <p>
                  Measures the electrical current flowing
                  through the circuit.
                </p>
              </div>

              <div className="equipment-card">
                <div className="equipment-icon">🔌</div>
                <h3>Connecting Wires</h3>
                <p>
                  Connect the components to form a
                  complete electrical circuit.
                </p>
              </div>

            </div>


            <div className="ohms-note">
              💡 Remember: An ammeter is connected in series
              and a voltmeter is connected in parallel.
            </div>

            <button
              className="ohms-primary-button"
              onClick={nextStage}
            >
              Begin Guided Experiment →
            </button>

          </section>

        )}


        {/* Stage 3: Guided Experiment */}

        {stage === 2 && (

          <section className="ohms-content">

            <div className="equipment-heading">

              <span className="content-eyebrow">
                STEP-BY-STEP LEARNING
              </span>

              <h2>Let's build a circuit.</h2>

              <p>
                Follow the instructions and observe how
                voltage and resistance affect current.
              </p>

            </div>

            <div className="guided-instructions">

              <h3>Experiment procedure</h3>

              <ol>
                <li>Connect the battery to the circuit.</li>
                <li>Connect the resistor in series.</li>
                <li>Connect the ammeter in series to measure current.</li>
                <li>Connect the voltmeter in parallel across the resistor.</li>
                <li>Adjust the voltage and resistance to observe the readings.</li>
              </ol>

            </div>



          </section>

        )}


        {/* Stage 4: Free Experimentation */}

        {stage === 3 && (

          <section className="ohms-content">

            <div className="equipment-heading">

              <span className="content-eyebrow">
                YOUR TURN TO EXPLORE
              </span>

              <h2>Experiment freely.</h2>

              <p>
                There are no instructions now. Change the
                circuit values and discover the relationship
                between voltage, current and resistance.
              </p>

            </div>

            {SimulationPanel()}

          </section>

        )}


        {/* Stage 5: Results & Quiz */}

        {stage === 4 && (

          <section className="stage-placeholder">

            <span>🏆</span>

            <h2>Results & Quiz</h2>

            <p>
              Review your observations and test your knowledge.
              We'll build this section next.
            </p>

          </section>

        )}


        {/* Bottom Navigation */}

        <div className="ohms-bottom-navigation">

          <button
            onClick={previousStage}
            disabled={stage === 0}
          >
            ← Previous
          </button>

          <span>
            STAGE {stage + 1} OF 5
          </span>

          <button
            onClick={nextStage}
            disabled={stage === 4}
          >
            Next →
          </button>

        </div>

      </main>

    </div>

  )

}

export default OhmsLaw