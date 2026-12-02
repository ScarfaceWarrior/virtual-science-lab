import { useNavigate } from 'react-router-dom'
import './Welcome.css'

function Welcome() {
  const navigate = useNavigate()

  return (
    <div className="welcome-page">

      {/* Navigation */}
      <nav className="welcome-nav">

        <div className="brand">
          <span className="brand-icon">✳</span>
          <span>Virtual<span>Lab</span></span>
        </div>

        <div className="nav-center">
          <span>EXPLORE SCIENCE DIFFERENTLY</span>
        </div>

        <button
          className="nav-explore"
          onClick={() => navigate('/labs')}
        >
          Enter Lab ↗
        </button>

      </nav>


      {/* Hero Section */}
      <main className="welcome-hero">

        <div className="hero-left">

          <div className="welcome-badge">
            <span className="badge-dot"></span>
            YOUR DIGITAL SCIENCE LABORATORY
          </div>

          <h1>
            Science is better
            when you
            <span className="gradient-text">
              experience it.
            </span>
          </h1>

          <p className="hero-description">
            Curious minds, exciting discoveries and endless
            possibilities. Explore science through interactive
            experiments designed just for you.
          </p>

          <div className="hero-actions">

            <button
              className="start-button"
              onClick={() => navigate('/labs')}
            >
              Start Exploring
              <span>→</span>
            </button>

            <div className="hero-caption">
              <span>🔬</span>
              Learn by doing, not just reading.
            </div>

          </div>

          <div className="hero-trust">
            <div className="trust-line"></div>
            <span>MADE FOR CURIOUS MINDS · CLASSES 8–10</span>
          </div>

        </div>


        {/* Illustration */}
        <div className="hero-right">

          <div className="visual-background"></div>

          <div className="floating-symbol symbol-one">+</div>
          <div className="floating-symbol symbol-two">✳</div>
          <div className="floating-symbol symbol-three">○</div>
          <div className="floating-symbol symbol-four">✦</div>

          <div className="illustration-card">

            <div className="illustration-label">
              <span className="live-dot"></span>
              DISCOVER SOMETHING NEW
            </div>

            <div className="flask-area">

              <div className="flask-glow"></div>

              <svg
                viewBox="0 0 240 270"
                className="flask-svg"
                xmlns="http://www.w3.org/2000/svg"
              >

                <defs>
                  <linearGradient id="liquid" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FF9D72"/>
                    <stop offset="100%" stopColor="#A36BFA"/>
                  </linearGradient>
                </defs>

                <path
                  d="M92 25 H148 M103 25 V105 L48 205 Q35 235 70 240 H170 Q205 235 192 205 L137 105 V25"
                  fill="#FFFFFF"
                  stroke="#7956D8"
                  strokeWidth="7"
                  strokeLinejoin="round"
                />

                <path
                  d="M82 165 L53 207 Q43 227 70 231 H170 Q197 227 187 207 L158 165 Z"
                  fill="url(#liquid)"
                  opacity="0.9"
                />

                <path
                  d="M82 165 Q120 148 158 165"
                  fill="none"
                  stroke="#FF8066"
                  strokeWidth="5"
                />

                <circle cx="94" cy="192" r="7" fill="white" opacity="0.8"/>
                <circle cx="143" cy="205" r="5" fill="white" opacity="0.8"/>
                <circle cx="121" cy="181" r="4" fill="white" opacity="0.8"/>

                <path
                  d="M112 115 Q100 100 110 87"
                  fill="none"
                  stroke="#FF8066"
                  strokeWidth="4"
                  strokeLinecap="round"
                />

              </svg>

              <div className="flask-star">✦</div>
              <div className="flask-bubble">●</div>

            </div>

            <div className="illustration-bottom">
              <div>
                <strong>Curiosity</strong>
                <span>is the beginning of discovery.</span>
              </div>
              <span className="bottom-sparkle">✧</span>
            </div>

          </div>

          <div className="floating-card floating-card-one">
            <span>⚡</span>
            <div>
              <strong>Physics</strong>
              <small>Explore the unknown</small>
            </div>
          </div>

          <div className="floating-card floating-card-two">
            <span>🧪</span>
            <div>
              <strong>Experiment</strong>
              <small>Learn by doing</small>
            </div>
          </div>

        </div>

      </main>


      {/* Bottom Information Strip */}
      <section className="welcome-bottom">

        <div className="bottom-item">
          <span className="bottom-icon purple-icon">✦</span>
          <div>
            <strong>Explore</strong>
            <small>Discover new concepts</small>
          </div>
        </div>

        <div className="bottom-item">
          <span className="bottom-icon orange-icon">⚡</span>
          <div>
            <strong>Experiment</strong>
            <small>Try things yourself</small>
          </div>
        </div>

        <div className="bottom-item">
          <span className="bottom-icon green-icon">✓</span>
          <div>
            <strong>Understand</strong>
            <small>Learn at your own pace</small>
          </div>
        </div>

        <div className="sdg-label">
          <span>♧</span>
          SUPPORTING SDG 4 · QUALITY EDUCATION
        </div>

      </section>

    </div>
  )
}

export default Welcome