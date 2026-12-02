import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'

import PhysicsLab from './pages/PhysicsLab'
import OhmsLaw from './experiments/physics/OhmsLaw/OhmsLaw'
import CircuitLab from './circuit-lab/CircuitLab'
import Welcome from './pages/Welcome'
import LabSelection from './pages/LabSelection'

import Chatbot from './components/Chatbot/Chatbot'

function AnimatedRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -15 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
      >
        <Routes location={location}>
          <Route path="/circuit-lab" element={<CircuitLab />} />
          <Route path="/" element={<Welcome />} />
          <Route path="/labs" element={<LabSelection />} />
          <Route path="/physics" element={<PhysicsLab />} />
          <Route path="/physics/ohms-law" element={<OhmsLaw />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AnimatedRoutes />
      <Chatbot />
    </BrowserRouter>
  )
}

export default App