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

  // Quiz state
  const [answers, setAnswers] = useState({})
  const [quizSubmitted, setQuizSubmitted] = useState(false)

  // Calculate current automatically
  const current = calculateCurrent(voltage, resistance)

  const quizQuestions = [
  {
    question: "What does Ohm's Law describe?",
    options: [
      "Relationship between voltage, current and resistance",
      "Relationship between mass and force",
      "Relationship between power and energy",
      "Relationship between speed and distance"
    ],
    answer: 0
  },
  {
    question: "What is the SI unit of electrical resistance?",
    options: ["Volt", "Ampere", "Ohm", "Watt"],
    answer: 2
  },
  {
    question: "Which formula represents Ohm's Law?",
    options: ["V = I × R", "V = I + R", "I = V × R", "R = V × I"],
    answer: 0
  },
  {
    question: "What happens to current when voltage increases and resistance stays constant?",
    options: [
      "Current decreases",
      "Current increases",
      "Current becomes zero",
      "Current remains unchanged"
    ],
    answer: 1
  },
  {
    question: "How should a voltmeter be connected?",
    options: [
      "In series",
      "In parallel",
      "Without wires",
      "Directly to the battery only"
    ],
    answer: 1
  }
]

const quizScore = quizQuestions.filter(
  (question, index) => answers[index] === question.answer
).length

function resetQuiz() {
  setAnswers({})
  setQuizSubmitted(false)
}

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

{/* Stage 3: Guided Experiment */}

{stage === 2 && (

  <section className="ohms-content">

    <div className="equipment-heading">
      <span className="content-eyebrow">
        STEP-BY-STEP LEARNING
      </span>

      <h2>Perform the experiment.</h2>

      <p>
        Follow each step carefully to understand
        how Ohm's Law works in an electrical circuit.
      </p>
    </div>

    <div className="guided-step-container">

      <div className="guided-step-progress">
        <span>EXPERIMENT PROGRESS</span>
        <strong>5 STEPS</strong>
      </div>

      <div className="guided-steps">

        <div className="guided-step">
          <span className="guided-step-number">01</span>
          <div>
            <h3>Set up the circuit</h3>
            <p>
              Identify the battery, resistor, ammeter,
              voltmeter and connecting wires.
            </p>
          </div>
        </div>

        <div className="guided-step">
          <span className="guided-step-number">02</span>
          <div>
            <h3>Apply voltage</h3>
            <p>
              The battery supplies electrical energy
              and creates a potential difference.
            </p>
          </div>
        </div>

        <div className="guided-step">
          <span className="guided-step-number">03</span>
          <div>
            <h3>Measure current</h3>
            <p>
              Connect the ammeter in series to measure
              the current flowing through the circuit.
            </p>
          </div>
        </div>

        <div className="guided-step">
          <span className="guided-step-number">04</span>
          <div>
            <h3>Measure voltage</h3>
            <p>
              Connect the voltmeter in parallel across
              the resistor to measure potential difference.
            </p>
          </div>
        </div>

        <div className="guided-step">
          <span className="guided-step-number">05</span>
          <div>
            <h3>Record observations</h3>
            <p>
              Note the voltage, resistance and current
              to understand their relationship.
            </p>
          </div>
        </div>

      </div>

    </div>

    <div className="guided-observation">
      <span>💡</span>
      <div>
        <h3>Remember</h3>
        <p>
          An ammeter is connected in series,
          while a voltmeter is connected in parallel.
        </p>
      </div>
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

{/* Stage 5: Results & Quiz */}

{stage === 4 && (

  <section className="ohms-content results-section">

    <div className="equipment-heading">

      <span className="content-eyebrow">
        EXPERIMENT COMPLETE
      </span>

      <h2>Let's review your results.</h2>

      <p>
        Review your experimental readings and test
        your understanding of Ohm's Law.
      </p>

    </div>


    {/* Results */}

    <div className="results-card">

      <div className="results-card-heading">
        <div>
          <span className="content-eyebrow">
            YOUR EXPERIMENT
          </span>
          <h3>Observation Table</h3>
        </div>

        <span className="results-badge">
          ✓ Calculated
        </span>
      </div>

      <div className="observation-table-wrapper">

        <table className="observation-table">

          <thead>
            <tr>
              <th>Voltage (V)</th>
              <th>Resistance (Ω)</th>
              <th>Current (A)</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>{voltage} V</td>
              <td>{resistance} Ω</td>
              <td>{current.toFixed(3)} A</td>
            </tr>
          </tbody>

        </table>

      </div>

      <div className="calculation-box">

        <span>CALCULATION</span>

        <h3>I = V / R</h3>

        <p>
          I = {voltage} / {resistance}
        </p>

        <strong>
          I = {current.toFixed(3)} A
        </strong>

      </div>

      <div className="results-conclusion">

        <span>💡</span>

        <p>
          The calculated current is {current.toFixed(3)} A.
          This demonstrates the relationship between
          voltage, resistance and current described by
          Ohm's Law.
        </p>

      </div>

    </div>


    {/* Quiz */}

    <div className="quiz-card">

      <div className="quiz-heading">

        <span className="content-eyebrow">
          TEST YOUR KNOWLEDGE
        </span>

        <h3>Ohm's Law Quiz</h3>

        <p>
          Answer all five questions to complete the experiment.
        </p>

      </div>


      {quizQuestions.map((question, index) => (

        <div className="quiz-question" key={index}>

          <h4>
            {index + 1}. {question.question}
          </h4>

          <div className="quiz-options">

            {question.options.map((option, optionIndex) => {

              const isSelected = answers[index] === optionIndex
              const isCorrect = question.answer === optionIndex

              let optionClass = ""

              if (quizSubmitted && isCorrect) {
                optionClass = "correct"
              } else if (quizSubmitted && isSelected && !isCorrect) {
                optionClass = "incorrect"
              } else if (isSelected) {
                optionClass = "selected"
              }

              return (

                <button
                  type="button"
                  key={optionIndex}
                  className={`quiz-option ${optionClass}`}
                  disabled={quizSubmitted}
                  onClick={() =>
                    setAnswers(previous => ({
                      ...previous,
                      [index]: optionIndex
                    }))
                  }
                >

                  <span className="quiz-option-letter">
                    {String.fromCharCode(65 + optionIndex)}
                  </span>

                  {option}

                </button>

              )

            })}

          </div>

        </div>

      ))}


      {!quizSubmitted ? (

        <button
          className="ohms-primary-button quiz-submit"
          disabled={Object.keys(answers).length !== quizQuestions.length}
          onClick={() => setQuizSubmitted(true)}
        >
          Submit Answers →
        </button>

      ) : (

        <div className="quiz-result">

          <span className="quiz-trophy">🏆</span>

          <h3>
            {quizScore >= 4
              ? "Excellent work!"
              : quizScore >= 3
              ? "Good effort!"
              : "Keep practising!"}
          </h3>

          <div className="quiz-score">
            {quizScore} / {quizQuestions.length}
          </div>

          <p>
            You scored {quizScore * 20}% in the Ohm's Law quiz.
          </p>

          <button
            className="ohms-primary-button"
            onClick={resetQuiz}
          >
            ↻ Try Again
          </button>

        </div>

      )}

    </div>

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