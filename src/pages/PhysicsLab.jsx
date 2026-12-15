import { useNavigate } from 'react-router-dom'
import './PhysicsLab.css'

const experiments = [
  {
    id: '01',
    title: 'Ohm’s Law',
    description: 'Discover the relationship between voltage, current and resistance.',
    icon: '⚡',
    difficulty: 'Beginner',
    duration: '10 min',
    topic: 'ELECTRICITY',
    color: 'ohm',
    status: 'Ready to explore'
  },
  {
    id: '02',
    title: 'Laws of Reflection',
    description: 'Explore how light behaves when it strikes a reflective surface.',
    icon: '🪞',
    difficulty: 'Beginner',
    duration: '10 min',
    topic: 'LIGHT & OPTICS',
    color: 'reflection',
    status: 'Ready to explore'
  },
  {
    id: '03',
    title: 'Laws of Refraction',
    description: 'See how light bends when travelling between different materials.',
    icon: '💎',
    difficulty: 'Intermediate',
    duration: '15 min',
    topic: 'LIGHT & OPTICS',
    color: 'refraction',
    status: 'Ready to explore'
  },
  {
    id: '04',
    title: 'Simple Pendulum',
    description: 'Investigate oscillations and discover what affects a pendulum’s time period.',
    icon: '⏱️',
    difficulty: 'Beginner',
    duration: '12 min',
    topic: 'MOTION',
    color: 'pendulum',
    status: 'Ready to explore'
  },
  {
    id: '05',
    title: 'Convex & Concave Lenses',
    description: 'Experiment with lenses and understand how images are formed.',
    icon: '🔍',
    difficulty: 'Intermediate',
    duration: '15 min',
    topic: 'LIGHT & OPTICS',
    color: 'lenses',
    status: 'Ready to explore'
  },
  {
    id: '06',
    title: 'Series & Parallel Circuits',
    description: 'Build electrical circuits and compare how current flows through them.',
    icon: '🔌',
    difficulty: 'Intermediate',
    duration: '15 min',
    topic: 'ELECTRICITY',
    color: 'circuits',
    status: 'Ready to explore'
  }
]

function PhysicsLab() {

  const navigate = useNavigate()

  return (

    <div className="physics-lab-page">

      {/* NAVIGATION */}

      <nav className="physics-nav">

        <div className="brand">
          <span className="brand-icon">✳</span>
          <span>Virtual<span>Lab</span></span>
        </div>

        <div className="physics-breadcrumb">
          LABORATORIES <span>/</span> PHYSICS
        </div>

        <button
          className="physics-home-button"
          onClick={() => navigate('/labs')}
        >
          ← Laboratories
        </button>

      </nav>


      <main className="physics-main">

        {/* HERO SECTION */}

        <section className="physics-hero">

          <div className="physics-hero-content">

            <div className="physics-label">
              <span>✦</span> YOUR DISCOVERY ZONE
            </div>

            <h1>
              Welcome to the
              <span> Physics Lab.</span>
            </h1>

            <p>
              Explore the science behind everyday things.
              Experiment, observe and discover how the world works.
            </p>

            <div className="physics-stats">

              <div>
                <strong>06</strong>
                <span>Experiments</span>
              </div>

              <div className="stat-divider"></div>

              <div>
                <strong>03</strong>
                <span>Topics</span>
              </div>

              <div className="stat-divider"></div>

              <div>
                <strong>∞</strong>
                <span>Discoveries</span>
              </div>

            </div>

            <div className="physics-hero-actions">
              <button
                className="circuit-lab-launch"
                onClick={() => navigate('/circuit-lab')}
              >
                Open Circuit Laboratory <span>→</span>
              </button>
              <button
                className="optics-lab-launch"
                onClick={() => navigate('/optics-lab')}
              >
                Explore Optics Lab <span>↗</span>
              </button>
            </div>

          </div>


          <div className="physics-hero-art">

            <div className="hero-art-circle"></div>

            <div className="hero-art-orbit"></div>

            <div className="hero-atom">
              ⚛️
            </div>

            <span className="hero-art-symbol symbol-one">+</span>
            <span className="hero-art-symbol symbol-two">✦</span>
            <span className="hero-art-symbol symbol-three">⚡</span>

            <div className="hero-art-note">
              <span>💡</span>
              Think. Experiment. Discover.
            </div>

          </div>

        </section>


        {/* EXPERIMENT SECTION */}

        <section className="experiments-section">

          <div className="experiment-heading">

            <div>
              <span className="section-eyebrow">
                THE EXPERIMENT COLLECTION
              </span>

              <h2>Choose an experiment</h2>

              <p>
                Pick an experiment and start exploring the science behind it.
              </p>
            </div>

            <div className="experiment-count">
              06 <span>EXPERIMENTS</span>
            </div>

          </div>


          {/* EXPERIMENT CARDS */}

          <div className="experiment-grid">

            {experiments.map((experiment) => (

              <article
                className={`experiment-card ${experiment.color}`}
                key={experiment.id}
              >

                <div className="experiment-card-top">

                  <span className="experiment-number">
                    EXP. {experiment.id}
                  </span>

                  <span className={`experiment-status ${
                    experiment.status === 'Coming next'
                      ? 'status-soon'
                      : 'status-ready'
                  }`}>
                    {experiment.status}
                  </span>

                </div>


                <div className="experiment-illustration">

                  <span className="experiment-icon">
                    {experiment.icon}
                  </span>

                  <span className="illustration-decoration decoration-one">
                    ✦
                  </span>

                  <span className="illustration-decoration decoration-two">
                    +
                  </span>

                </div>


                <div className="experiment-details">

                  <span className="experiment-topic">
                    {experiment.topic}
                  </span>

                  <h3>{experiment.title}</h3>

                  <p>{experiment.description}</p>


                  <div className="experiment-meta">

                    <span>
                      ◷ {experiment.duration}
                    </span>

                    <span>
                      ◈ {experiment.difficulty}
                    </span>

                  </div>


<button
  className="experiment-button"
  disabled={!['01', '02', '03', '04', '05', '06'].includes(experiment.id)}
  onClick={() => {
    if (experiment.id === '01') {
      navigate('/physics/ohms-law')
    } else if (experiment.id === '02') {
      navigate('/physics/reflection')
    } else if (experiment.id === '03') {
      navigate('/physics/refraction')
    } else if (experiment.id === '04') {
      navigate('/physics/simple-pendulum')
    } else if (experiment.id === '05') {
      navigate('/physics/lenses')
    } else if (experiment.id === '06') {
      navigate('/physics/series-parallel')
    }
  }}
>
  {['01', '02', '03', '04', '05', '06'].includes(experiment.id)
    ? 'Start Experiment'
    : 'Coming Soon'
  }
  <span>→</span>
</button>

                </div>

              </article>

            ))}

          </div>

        </section>


        {/* BOTTOM MESSAGE */}

        <section className="physics-bottom">

          <div className="physics-bottom-icon">
            🎯
          </div>

          <div>
            <h3>Learning is an experiment of its own!</h3>

            <p>
              Don't worry about making mistakes. That's how discoveries happen.
            </p>
          </div>

          <span className="physics-bottom-sparkle">✦</span>

        </section>


        <footer className="physics-footer">
          VIRTUALLAB · LEARN BY DOING
          <span>SDG 4 · QUALITY EDUCATION</span>
        </footer>

      </main>

    </div>

  )
}

export default PhysicsLab