import './Circuit.css'

function Circuit({ voltage, resistance, current }) {

  return (

    <div className="circuit-container">

      <div className="circuit-header">

        <h3>Virtual Circuit</h3>

        <span className="circuit-live">
          <span></span> CIRCUIT ACTIVE
        </span>

      </div>


      <svg
        className="circuit-diagram"
        viewBox="0 0 600 380"
        role="img"
        aria-label="Ohm's Law circuit with battery, ammeter, resistor and voltmeter"
      >

        {/* Main circuit wires */}

        <path
          d="M100 80 H500 V280 H100 V80"
          className="circuit-wire"
        />


        {/* Animated current flow */}

        <path
          d="M100 80 H500 V280 H100 V80"
          className="current-flow"
        />


        {/* Battery */}

        <line
          x1="100"
          y1="145"
          x2="100"
          y2="170"
          className="battery-long"
        />

        <line
          x1="100"
          y1="180"
          x2="100"
          y2="205"
          className="battery-short"
        />

        <text
          x="55"
          y="155"
          className="circuit-symbol-label"
        >
          +
        </text>

        <text
          x="55"
          y="205"
          className="circuit-symbol-label"
        >
          −
        </text>

        <text
          x="100"
          y="325"
          textAnchor="middle"
          className="circuit-label"
        >
          Battery
        </text>

        <text
          x="100"
          y="345"
          textAnchor="middle"
          className="circuit-value"
        >
          {voltage} V
        </text>


        {/* Ammeter */}

        <circle
          cx="300"
          cy="80"
          r="38"
          className="ammeter-circle"
        />

        <text
          x="300"
          y="88"
          textAnchor="middle"
          className="meter-letter"
        >
          A
        </text>

        <text
          x="300"
          y="35"
          textAnchor="middle"
          className="circuit-label"
        >
          Ammeter
        </text>

        <text
          x="300"
          y="145"
          textAnchor="middle"
          className="circuit-value"
        >
          {current.toFixed(3)} A
        </text>


        {/* Resistor */}

<path
  d="M300 80
     L315 65
     L330 95
     L345 65
     L360 95
     L375 65
     L390 95
     L405 65
     L420 95
     L435 65
     L450 80"
  className="resistor-body"
/>

<text
  x="375"
  y="40"
  className="component-label"
  textAnchor="middle"
>
  Resistor
</text>

<text
  x="375"
  y="125"
  className="component-value"
  textAnchor="middle"
>
  {resistance} Ω
</text>


        {/* Voltmeter parallel connection */}

        <path
          d="M250 280 V190 M350 280 V190"
          className="circuit-wire"
        />

        <path
          d="M250 190 H262 M338 190 H350"
          className="circuit-wire"
        />

        <circle
          cx="300"
          cy="190"
          r="30"
          className="voltmeter-circle"
        />

        <text
          x="300"
          y="198"
          textAnchor="middle"
          className="meter-letter"
        >
          V
        </text>

        <text
          x="400"
          y="195"
          className="circuit-label"
        >
          Voltmeter
        </text>

        <text
          x="400"
          y="215"
          className="circuit-value"
        >
          {voltage.toFixed(2)} V
        </text>


        {/* Circuit direction */}

        <text
          x="400"
          y="65"
          className="current-direction"
        >
          →
        </text>

      </svg>


      <div className="circuit-footer">

        <span>⚡</span>

        <p>
          Current flows through the battery, ammeter
          and resistor. The voltmeter measures the
          potential difference across the resistor.
        </p>

      </div>

    </div>

  )

}

export default Circuit