import './Circuit.css'

function Circuit({ voltage, resistance, current }) {
  return (
    <div className="circuit-container">

      <div className="circuit-header">
        <h3>Virtual Circuit</h3>

        <span className="circuit-live">
          <span></span>
          CIRCUIT ACTIVE
        </span>
      </div>

      <svg
        className="circuit-diagram"
        viewBox="0 0 700 420"
        role="img"
        aria-label="Ohm's Law circuit with battery, ammeter, resistor and voltmeter"
      >

        {/* Main circuit wires */}

        <path
          d="
            M100 100
            H226
            M294 100
            H395
            M525 100
            H600
            V330
            H100
            V100
          "
          className="circuit-wire"
        />

        {/* Animated current flow */}

        <path
          d="
            M100 100 H226
            M294 100 H395
            M525 100 H600
            V330 H100 V100
          "
          className="current-flow"
        />

        {/* Battery */}

        <line
          x1="78"
          y1="195"
          x2="102"
          y2="195"
          className="battery-long"
        />

        <line
          x1="84"
          y1="225"
          x2="96"
          y2="225"
          className="battery-short"
        />

        <text x="55" y="185" className="circuit-symbol-label">
          +
        </text>

        <text x="55" y="247" className="circuit-symbol-label">
          −
        </text>

        <text
          x="100"
          y="365"
          textAnchor="middle"
          className="circuit-label"
        >
          Battery
        </text>

        <text
          x="100"
          y="385"
          textAnchor="middle"
          className="circuit-value"
        >
          {voltage} V
        </text>

        {/* Ammeter */}

        <circle
          cx="260"
          cy="100"
          r="34"
          className="ammeter-circle"
        />

        <text
          x="260"
          y="109"
          textAnchor="middle"
          className="meter-letter"
        >
          A
        </text>

        <text
          x="260"
          y="43"
          textAnchor="middle"
          className="circuit-label"
        >
          Ammeter
        </text>

        <text
          x="260"
          y="160"
          textAnchor="middle"
          className="circuit-value"
        >
          {current.toFixed(3)} A
        </text>

        {/* Resistor */}

        <path
          d="
            M395 100
            L408 82
            L424 118
            L440 82
            L456 118
            L472 82
            L488 118
            L504 82
            L525 100
          "
          className="resistor-zigzag"
        />

        <text
          x="460"
          y="43"
          textAnchor="middle"
          className="circuit-label"
        >
          Resistor
        </text>

        <text
          x="460"
          y="160"
          textAnchor="middle"
          className="circuit-value"
        >
          {resistance} Ω
        </text>

        {/* Voltmeter connected in parallel across resistor */}

        <path
          d="
            M395 100 V235
            H431
            M489 235 H525
            V100
          "
          className="circuit-wire"
        />

        {/* Voltmeter */}

        <circle
          cx="460"
          cy="235"
          r="29"
          className="voltmeter-circle"
        />

        <text
          x="460"
          y="244"
          textAnchor="middle"
          className="voltmeter-letter"
        >
          V
        </text>

        <text
          x="545"
          y="225"
          className="circuit-label"
        >
          Voltmeter
        </text>

        <text
          x="545"
          y="247"
          className="circuit-value"
        >
          {voltage.toFixed(2)} V
        </text>

        {/* Current direction */}

        <text
          x="555"
          y="82"
          className="current-direction"
        >
          →
        </text>

      </svg>

      {/* Explanation */}

      <div className="circuit-footer">
        <span>⚡</span>

        <p>
          Current flows through the battery, ammeter and resistor.
          The ammeter measures current, while the voltmeter
          measures the potential difference across the resistor.
        </p>
      </div>

    </div>
  )
}

export default Circuit