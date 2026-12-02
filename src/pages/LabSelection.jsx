import { useNavigate } from 'react-router-dom'
import './LabSelection.css'

function LabSelection() {

  const navigate = useNavigate()

  return (

    <div className="lab-selection-page">

      {/* Navigation */}

      <nav className="lab-nav">

        <div className="brand">
          <span className="brand-icon">✳</span>
          <span>Virtual<span>Lab</span></span>
        </div>

        <div className="lab-nav-center">
          YOUR SCIENCE ADVENTURE STARTS HERE
        </div>

        <button
          className="lab-home-button"
          onClick={() => navigate('/')}
        >
          ← Home
        </button>

      </nav>


      {/* Main Content */}

      <main className="lab-selection-main">

        <div className="lab-heading">

          <div className="lab-badge">
            <span>✦</span>
            STEP 01 · CHOOSE YOUR PATH
          </div>

          <h1>
            Where will your
            <span> curiosity take you?</span>
          </h1>

          <p>
            Every great discovery begins with a question.
            Pick your favourite subject and let's explore!
          </p>

        </div>


        {/* Subject Cards */}

        <div className="subject-grid">


          {/* PHYSICS */}

          <article className="subject-card physics-card">

            <div className="subject-top">

              <span className="subject-number">01 / PHYSICS</span>

              <span className="subject-status available">
                AVAILABLE NOW
              </span>

            </div>

            <div className="subject-art physics-art">

              <div className="physics-orbit orbit-one"></div>
              <div className="physics-orbit orbit-two"></div>

              <div className="physics-core">
                ⚡
              </div>

              <span className="physics-symbol symbol-a">+</span>
              <span className="physics-symbol symbol-b">✦</span>
              <span className="physics-symbol symbol-c">○</span>

            </div>

            <div className="subject-info">

              <span className="subject-category">
                MOTION · LIGHT · ELECTRICITY
              </span>

              <h2>Physics</h2>

              <p>
                Discover the invisible forces that shape
                our world. Experiment with light, motion,
                electricity and energy.
              </p>

              <button
                className="subject-button physics-button"
                onClick={() => navigate('/physics')}
              >
                Enter Physics Lab <span>→</span>
              </button>

            </div>

          </article>


          {/* CHEMISTRY */}

          <article className="subject-card chemistry-card">

            <div className="subject-top">

              <span className="subject-number">02 / CHEMISTRY</span>

              <span className="subject-status coming">
                COMING SOON
              </span>

            </div>

            <div className="subject-art chemistry-art">

              <div className="chemistry-circle circle-one"></div>
              <div className="chemistry-circle circle-two"></div>

              <div className="chemistry-flask">
                🧪
              </div>

              <span className="chemistry-symbol symbol-d">✦</span>
              <span className="chemistry-symbol symbol-e">+</span>

            </div>

            <div className="subject-info">

              <span className="subject-category">
                ELEMENTS · REACTIONS · MATTER
              </span>

              <h2>Chemistry</h2>

              <p>
                Mix, observe and discover! Explore the
                fascinating world of chemical reactions
                and elements.
              </p>

              <button
                className="subject-button chemistry-button"
                disabled
              >
                Coming Soon <span>✦</span>
              </button>

            </div>

          </article>


          {/* BIOLOGY */}

          <article className="subject-card biology-card">

            <div className="subject-top">

              <span className="subject-number">03 / BIOLOGY</span>

              <span className="subject-status coming">
                COMING SOON
              </span>

            </div>

            <div className="subject-art biology-art">

              <div className="biology-orbit"></div>

              <div className="biology-core">
                🧬
              </div>

              <span className="biology-symbol symbol-f">✿</span>
              <span className="biology-symbol symbol-g">✦</span>

            </div>

            <div className="subject-info">

              <span className="subject-category">
                LIFE · CELLS · NATURE
              </span>

              <h2>Biology</h2>

              <p>
                Explore the wonders of life. Discover
                cells, living organisms and the
                complexity of nature.
              </p>

              <button
                className="subject-button biology-button"
                disabled
              >
                Coming Soon <span>✦</span>
              </button>

            </div>

          </article>


        </div>


        {/* Bottom Message */}

        <div className="lab-footer-message">

          <span>💡</span>

          <p>
            No experience needed. Just bring your curiosity!
          </p>

          <span className="footer-sparkle">✦</span>

        </div>

      </main>

    </div>

  )
}

export default LabSelection