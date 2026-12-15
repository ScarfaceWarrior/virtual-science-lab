import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { clamp, toRad, toDeg, traceSphericalMirrorRay, tracePlaneMirrorRay, refractAtBoundary, thinLens, imageDescription } from './physics'
import './OpticsLab.css'

const MODES = ['Reflection', 'Refraction', 'Lenses']
const DEFAULTS = {
  Reflection: { mirrorType: 'plane', angle: 15, mirrorAngle: 0, radius: 300, sourceY: 310 },
  Refraction: { angle: 40, n1: 1, n2: 1.33 },
  Lenses: { lensType: 'convex', focal: 120, objectDistance: 240, objectHeight: 72 },
}
const copy = (v) => JSON.parse(JSON.stringify(v))
const W = 1000, H = 620, AXIS = 310, MIRROR_X = 720
const Arrow = ({ x1, y1, x2, y2, color = '#ed8b4c', dashed = false }) =>
  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeDasharray={dashed ? '8 7' : undefined} markerEnd={`url(#${color === "#ed8b4c" ? "opticsArrow" : "opticsArrowBlue"})`} />

function rayToBounds(point, direction, max = 900) {
  const d = direction
  let t = max
  if (d.x > 1e-8) t = Math.min(t, (W - point.x) / d.x)
  if (d.x < -1e-8) t = Math.min(t, (0 - point.x) / d.x)
  if (d.y > 1e-8) t = Math.min(t, (H - point.y) / d.y)
  if (d.y < -1e-8) t = Math.min(t, (0 - point.y) / d.y)
  return { x: point.x + d.x * Math.max(0, t), y: point.y + d.y * Math.max(0, t) }
}

function OpticsLab() {
  const navigate = useNavigate()
  const [mode, setMode] = useState('Reflection')
  const [settings, setSettings] = useState(copy(DEFAULTS.Reflection))
  const [history, setHistory] = useState([])
  const [future, setFuture] = useState([])
  const [measurements, setMeasurements] = useState([])
  const [showGrid, setShowGrid] = useState(true)
  const [showNormals, setShowNormals] = useState(true)
  const [showVirtual, setShowVirtual] = useState(true)
  const [helpOpen, setHelpOpen] = useState(false)
  const [notice, setNotice] = useState('Choose a mirror and adjust the controls to explore reflection.')
  const editSnapshot = useRef(null)
  const beginEdit = () => {
    if (!editSnapshot.current) editSnapshot.current = { mode, settings: copy(settings) }
  }
  const finishEdit = () => {
    if (!editSnapshot.current) return
    const snapshot = editSnapshot.current
    editSnapshot.current = null
    setHistory(items => [...items.slice(-49), snapshot])
    setFuture([])
  }
  const updateLive = (patch) => setSettings(old => ({ ...old, ...patch }))

  const commit = (patch) => {
    setHistory((items) => [...items.slice(-49), { mode, settings: copy(settings) }])
    setFuture([])
    setSettings((old) => ({ ...old, ...patch }))
  }
  const switchMode = (next) => {
    finishEdit()
    if (next === mode) return
    setHistory((items) => [...items.slice(-49), { mode, settings: copy(settings) }])
    setFuture([])
    setMode(next)
    setSettings(copy(DEFAULTS[next]))
    setNotice(`${next} simulation loaded.`)
  }
  const undo = () => {
    if (!history.length) return
    const previous = history[history.length - 1]
    setFuture((items) => [...items, { mode, settings: copy(settings) }])
    setMode(previous.mode); setSettings(copy(previous.settings))
    setHistory((items) => items.slice(0, -1))
  }
  const redo = () => {
    if (!future.length) return
    const next = future[future.length - 1]
    setHistory((items) => [...items, { mode, settings: copy(settings) }])
    setMode(next.mode); setSettings(copy(next.settings))
    setFuture((items) => items.slice(0, -1))
  }
  const reset = () => {
    editSnapshot.current = null
    setSettings(copy(DEFAULTS[mode]))
    setHistory([]); setFuture([])
    setNotice('Starter scene restored.')
  }

  const reflectionRays = useMemo(() => {
    if (settings.mirrorType === 'plane') {
      const angle = toRad(settings.angle)
      const mirrorAngle = toRad(settings.mirrorAngle)
      // The incoming ray is set at the requested angle to the mirror normal,
      // then positioned so it strikes the mirror at its centre.
      const direction = { x: Math.cos(angle + mirrorAngle), y: Math.sin(angle + mirrorAngle) }
      const origin = { x: MIRROR_X - direction.x * 360, y: AXIS - direction.y * 360 }
      const result = tracePlaneMirrorRay({
        origin, direction,
        mirrorPoint: { x: MIRROR_X, y: AXIS }, mirrorAngle,
      })
      return result ? [result] : []
    }
    const angle = toRad(settings.angle)
    const direction = { x: Math.cos(angle), y: -Math.sin(angle) }
    const offsets = [-80, -40, 0, 40, 80]
    return offsets.map((offset) => {
      const origin = { x: 65, y: AXIS + offset - (direction.y / direction.x) * (MIRROR_X - 65) }
      return traceSphericalMirrorRay({
        origin, direction, vertexX: MIRROR_X, axisY: AXIS,
        radius: settings.radius, type: settings.mirrorType,
      })
    }).filter(Boolean)
  }, [settings])

  // Only calculate the active mode. Reflection settings do not contain n1/n2,
  // so evaluating Snell's law during the initial Reflection render caused the
  // entire component to crash with 'Refractive indices must be positive'.
  const refraction = useMemo(() => {
    if (mode !== 'Refraction') {
      return { totalInternalReflection: false, theta1: 0, theta2: 0, criticalAngle: null }
    }
    return refractAtBoundary(settings.angle, settings.n1, settings.n2)
  }, [mode, settings.angle, settings.n1, settings.n2])

  const lens = useMemo(() => {
    if (mode !== 'Lenses') return thinLens(240, 120)
    const signedFocal = settings.lensType === 'convex' ? settings.focal : -settings.focal
    return thinLens(settings.objectDistance, signedFocal)
  }, [mode, settings.lensType, settings.focal, settings.objectDistance])

  const addMeasurement = () => {
    let row
    if (mode === 'Reflection') {
      row = { mode, parameter: 'Mirror', value: settings.mirrorType, result: settings.mirrorType === 'plane' ? `θi = θr = ${settings.angle}°` : `${reflectionRays.length} rays traced · R = ${settings.radius}px` }
    } else if (mode === 'Refraction') {
      row = { mode, parameter: 'Incident angle', value: `${settings.angle}°`, result: refraction.totalInternalReflection ? 'Total internal reflection' : `Refracted angle ${toDeg(refraction.theta2).toFixed(1)}°` }
    } else {
      row = { mode, parameter: 'Object distance', value: `${settings.objectDistance} cm`, result: lens.atInfinity ? 'Image at infinity' : `Image distance ${lens.v.toFixed(1)} cm` }
    }
    setMeasurements((items) => [{ ...row, id: `${Date.now()}-${items.length}` }, ...items].slice(0, 30))
    setNotice('Measurement recorded.')
  }
  const exportCSV = () => {
    const rows = [['Mode', 'Parameter', 'Value', 'Result'], ...measurements.map(({ mode, parameter, value, result }) => [mode, parameter, value, result])]
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url; link.download = 'optics-measurements.csv'; link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const update = (patch) => commit(patch)

  const renderReflection = () => {
    const curved = settings.mirrorType !== 'plane'
    const centerX = settings.mirrorType === 'concave' ? MIRROR_X - settings.radius : MIRROR_X + settings.radius
    const arc = curved
      ? Array.from({ length: 41 }, (_, i) => {
          const y = AXIS - 125 + i * 6.25
          const dy = y - AXIS
          const x = settings.mirrorType === 'concave'
            ? centerX + Math.sqrt(Math.max(0, settings.radius ** 2 - dy ** 2))
            : centerX - Math.sqrt(Math.max(0, settings.radius ** 2 - dy ** 2))
          return `${i ? 'L' : 'M'} ${x.toFixed(2)} ${y.toFixed(2)}`
        }).join(' ')
      : ''
    return <>
      <line x1="35" y1={AXIS} x2="965" y2={AXIS} className="opt-axis"/>
      <text x="45" y={AXIS - 13} className="svg-kicker">PRINCIPAL AXIS</text>
      {settings.mirrorType === 'plane'
        ? <g transform={`translate(${MIRROR_X} ${AXIS}) rotate(${settings.mirrorAngle})`}>
            <rect x="-7" y="-155" width="14" height="310" rx="6" className="plane-mirror"/>
            <path d="M-14 -145 l-12 12 m12 18 l-12 12 m12 18 l-12 12 m12 18 l-12 12 m12 18 l-12 12 m12 18 l-12 12 m12 18 l-12 12 m12 18 l-12 12" className="mirror-hatch"/>
          </g>
        : <><path d={arc} className="spherical-mirror"/>
            {centerX >= 25 && centerX <= W - 25 ? <><text x={centerX} y="125" className="svg-label">C · Centre of curvature</text><line x1={centerX} y1="135" x2={centerX} y2="485" className="centre-guide"/><circle cx={centerX} cy={AXIS} r="5" className="focus-dot"/></> : <text x="800" y="125" className="svg-label">C · virtual, behind mirror</text>}
            <circle cx={settings.mirrorType === 'concave' ? MIRROR_X - settings.radius / 2 : MIRROR_X + settings.radius / 2} cy={AXIS} r="5" className="focus-dot"/>
            <text x={settings.mirrorType === 'concave' ? MIRROR_X - settings.radius / 2 - 8 : MIRROR_X + settings.radius / 2 - 8} y={AXIS + 23} className="svg-label">F</text>
          </>}
      <text x="690" y="95" className="svg-label">{settings.mirrorType.toUpperCase()} MIRROR</text>
      {reflectionRays.map((ray, index) => {
        const incidentEnd = ray.hit
        const reflectedEnd = rayToBounds(ray.hit, ray.direction)
        const incomingStart = ray.origin
        return <g key={index}>
          <Arrow x1={incomingStart.x} y1={incomingStart.y} x2={incidentEnd.x} y2={incidentEnd.y}/>
          <Arrow x1={ray.hit.x} y1={ray.hit.y} x2={reflectedEnd.x} y2={reflectedEnd.y} color="#5968c8"/>
          {settings.mirrorType === 'convex' && showVirtual && (() => {
            const virtualEnd = rayToBounds(ray.hit, { x: -ray.direction.x, y: -ray.direction.y })
            return <line x1={ray.hit.x} y1={ray.hit.y} x2={virtualEnd.x} y2={virtualEnd.y} className="virtual-ray"/>
          })()}
          {showNormals && <line x1={ray.hit.x - ray.normal.x * 65} y1={ray.hit.y - ray.normal.y * 65} x2={ray.hit.x + ray.normal.x * 65} y2={ray.hit.y + ray.normal.y * 65} className="normal-guide"/>}
          <circle cx={ray.hit.x} cy={ray.hit.y} r="4.5" className="ray-hit"/>
        </g>
      })}
      <text x="42" y="575" className="svg-caption">{curved ? 'SPHERICAL MIRROR · LOCAL NORMALS · VIRTUAL EXTENSIONS SHOWN DASHED' : 'LAW OF REFLECTION · ANGLES MEASURED FROM THE NORMAL'}</text>
    </>
  }

  const renderRefraction = () => {
    const theta1 = toRad(settings.angle)
    const hit = { x: 590, y: 330 }
    const start = { x: hit.x - Math.sin(theta1) * 430, y: hit.y - Math.cos(theta1) * 430 }
    const incident = { x: Math.sin(theta1), y: Math.cos(theta1) }
    const reflected = { x: Math.sin(theta1), y: -Math.cos(theta1) }
    const refracted = refraction.totalInternalReflection ? null : { x: Math.sin(refraction.theta2), y: Math.cos(refraction.theta2) }
    return <>
      <rect x="0" y="330" width="1000" height="290" fill="#dceeff" opacity=".62"/>
      <line x1="0" y1="330" x2="1000" y2="330" className="interface-line"/>
      <text x="32" y="55" className="medium-label">MEDIUM 1 · n₁ = {settings.n1.toFixed(2)}</text>
      <text x="32" y="365" className="medium-label">MEDIUM 2 · n₂ = {settings.n2.toFixed(2)}</text>
      <line x1="590" y1="65" x2="590" y2="555" className="normal-guide"/>
      <text x="605" y="85" className="svg-kicker">NORMAL</text>
      <Arrow x1={start.x} y1={start.y} x2={hit.x} y2={hit.y}/>
      {refracted
        ? <Arrow x1={hit.x} y1={hit.y} x2={hit.x + refracted.x * 430} y2={hit.y + refracted.y * 430} color="#5968c8"/>
        : <Arrow x1={hit.x} y1={hit.y} x2={hit.x + reflected.x * 430} y2={hit.y + reflected.y * 430} color="#5968c8"/>}
      <circle cx={hit.x} cy={hit.y} r="5" className="ray-hit"/>
      <text x="410" y="300" className="measure-text">θ₁ = {settings.angle}°</text>
      {refracted && <text x="625" y="390" className="measure-text">θ₂ = {toDeg(refraction.theta2).toFixed(1)}°</text>}
      <text x="35" y="575" className="svg-caption">SNELL'S LAW · n₁ sin θ₁ = n₂ sin θ₂</text>
      {refraction.totalInternalReflection && <g><rect x="645" y="465" width="310" height="58" rx="11" className="warning-box"/><text x="663" y="488" className="warning-heading">TOTAL INTERNAL REFLECTION</text><text x="663" y="507" className="warning-copy">No transmitted ray exists at this angle.</text></g>}
    </>
  }

  const renderLenses = () => {
    const cx = 500, cy = 330
    const objectX = cx - settings.objectDistance
    const objectTipY = cy - settings.objectHeight
    const imageX = lens.atInfinity ? null : cx + lens.v
    // SVG y increases downward, while optical height is positive upward.
    const imageTipY = lens.atInfinity ? null : cy - lens.magnification * settings.objectHeight
    const within = (x, y) => x >= 0 && x <= W && y >= 0 && y <= H
    const rayEndAtRight = (from, through) => {
      const dx = through.x - from.x
      const dy = through.y - from.y
      if (Math.abs(dx) < 1e-8) return { x: from.x, y: from.y }
      const y = from.y + ((965 - from.x) / dx) * dy
      return { x: 965, y: clamp(y, 8, H - 8) }
    }
    const virtualImage = !lens.atInfinity && lens.v < 0 && within(imageX, imageTipY)
    const realImage = !lens.atInfinity && lens.v > 0 && within(imageX, imageTipY)
    const parallelHit = { x: cx, y: objectTipY }
    const centreHit = { x: cx, y: cy }
    const outgoingParallel = virtualImage ? rayEndAtRight(parallelHit, { x: imageX, y: imageTipY }) : (realImage ? { x: imageX, y: imageTipY } : rayEndAtRight(parallelHit, { x: cx + (lens.f || settings.focal), y: cy }))
    const outgoingCentre = virtualImage ? rayEndAtRight(centreHit, { x: imageX, y: imageTipY }) : (realImage ? { x: imageX, y: imageTipY } : rayEndAtRight(centreHit, { x: objectX, y: objectTipY }))
    return <>
      <line x1="35" y1={cy} x2="965" y2={cy} className="opt-axis"/>
      <text x="45" y="315" className="svg-kicker">PRINCIPAL AXIS</text>
      <path d={settings.lensType === 'convex' ? `M ${cx} 100 Q ${cx-58} ${cy} ${cx} 560 Q ${cx+58} ${cy} ${cx} 100 Z` : `M ${cx-18} 100 Q ${cx+6} ${cy} ${cx-18} 560 L ${cx+18} 560 Q ${cx-6} ${cy} ${cx+18} 100 Z`} className="lens-glass"/>
      <line x1={cx} y1="85" x2={cx} y2="575" className="centre-guide"/>
      <g className="focus-labels">
        {[-2,-1,1,2].filter((mult) => cx + mult * settings.focal > 12 && cx + mult * settings.focal < W - 12).map((mult) => <g key={mult}><circle cx={cx + mult * settings.focal} cy={cy} r="4" className="focus-dot"/><text x={cx + mult * settings.focal - 10} y={cy+22} className="svg-label">{Math.abs(mult) === 1 ? (mult < 0 ? 'F' : "F′") : (mult < 0 ? '2F' : "2F′")}</text></g>)}
      </g>
      <line x1={objectX} y1={cy} x2={objectX} y2={objectTipY} className="object-line"/>
      <path d={`M ${objectX-8} ${objectTipY+12} L ${objectX} ${objectTipY} L ${objectX+8} ${objectTipY+12}`} className="object-head"/>
      <text x={objectX-30} y={objectTipY-15} className="svg-label">OBJECT</text>
      {!lens.atInfinity && within(imageX, imageTipY) && <>
        <line x1={imageX} y1={cy} x2={imageX} y2={imageTipY} className="image-line"/>
        <path d={`M ${imageX-8} ${imageTipY+(lens.magnification>0?12:-12)} L ${imageX} ${imageTipY} L ${imageX+8} ${imageTipY+(lens.magnification>0?12:-12)}`} className="image-head"/>
        <text x={clamp(imageX-25,10,900)} y={clamp(imageTipY-16,35,590)} className="svg-label">IMAGE</text>
      </>}
      <line x1={objectX} y1={objectTipY} x2={parallelHit.x} y2={parallelHit.y} className="lens-ray"/>
      <line x1={parallelHit.x} y1={parallelHit.y} x2={outgoingParallel.x} y2={outgoingParallel.y} className="lens-ray"/>
      <line x1={objectX} y1={objectTipY} x2={centreHit.x} y2={centreHit.y} className="lens-ray secondary"/>
      <line x1={centreHit.x} y1={centreHit.y} x2={outgoingCentre.x} y2={outgoingCentre.y} className="lens-ray secondary"/>
      {virtualImage && showVirtual && <g><line x1={imageX} y1={imageTipY} x2={parallelHit.x} y2={parallelHit.y} className="virtual-ray"/><line x1={imageX} y1={imageTipY} x2={centreHit.x} y2={centreHit.y} className="virtual-ray"/></g>}
      <text x="40" y="575" className="svg-caption">THIN LENS EQUATION · 1/f = 1/v − 1/u</text>
    </>
  }

  return <div className="optics-app">
    <header className="optics-topbar">
      <button className="optics-back" onClick={() => navigate('/physics')}>← <span>Physics Lab</span></button>
      <div className="optics-brand"><span className="optics-brand-mark">✳</span><div><strong>OPTICS LAB</strong><small>Explore the Behaviour of Light</small></div></div>
      <div className="optics-mode-tabs">{MODES.map((item) => <button key={item} className={mode === item ? 'active' : ''} onClick={() => switchMode(item)}>{item}</button>)}</div>
      <div className="optics-actions"><button title="Undo" disabled={!history.length} onClick={undo}>↶</button><button title="Redo" disabled={!future.length} onClick={redo}>↷</button><button onClick={reset}>↻ <span>Reset</span></button><button className="help-button" onClick={() => setHelpOpen(true)}> ? <span>Help</span></button></div>
    </header>
    <div className="optics-workspace">
      <aside className="optics-palette">
        <div className="panel-heading"><span>COMPONENT LIBRARY</span><small>SELECT A SIMULATION</small></div>
        <div className="palette-section"><h3>LIGHT & OPTICAL ELEMENTS</h3>
          {mode === 'Reflection' ? ['Plane mirror','Concave mirror','Convex mirror'].map((label) => <button key={label} className={`palette-item ${settings.mirrorType === label.split(' ')[0].toLowerCase() ? 'selected' : ''}`} onClick={() => update({ mirrorType: label.split(' ')[0].toLowerCase() })}><span className="palette-icon">◖</span><span>{label}</span><b>＋</b></button>)
          : mode === 'Refraction' ? ['Air · 1.00','Water · 1.33','Glass · 1.50'].map((label) => <button key={label} className="palette-item" onClick={() => update({ n2: Number(label.match(/[\d.]+$/)[0]) })}><span className="palette-icon">◌</span><span>{label}</span><b>＋</b></button>)
          : ['Convex lens','Concave lens'].map((label) => <button key={label} className={`palette-item ${settings.lensType === label.split(' ')[0].toLowerCase() ? 'selected' : ''}`} onClick={() => update({ lensType: label.split(' ')[0].toLowerCase() })}><span className="palette-icon">)(</span><span>{label}</span><b>＋</b></button>)}
        </div>
        <div className="palette-note"><span>✦</span><p>Use the experiment controls to change the physical properties. The ray diagram updates automatically.</p></div>
        <div className="palette-tools"><h3>DISPLAY OPTIONS</h3>
          <label><input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)}/> Show grid</label>
          <label><input type="checkbox" checked={showNormals} onChange={(e) => setShowNormals(e.target.checked)} disabled={mode !== 'Reflection'}/> Show surface normals</label>
          <label><input type="checkbox" checked={showVirtual} onChange={(e) => setShowVirtual(e.target.checked)} disabled={mode === 'Refraction'}/> Show virtual extensions</label>
        </div>
      </aside>
      <main className="optics-stage-wrap">
        <div className="bench-toolbar"><div><span className="live-dot"/> LIVE PHYSICS SIMULATION <small>· {mode.toUpperCase()}</small></div><button onClick={reset}>Restore starter scene</button></div>
        <div className="optics-bench">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={`${mode} optics simulation`}>
            <defs>
              <clipPath id="benchClip"><rect x="0" y="0" width={W} height={H}/></clipPath>
              <pattern id="opticsGrid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#e9edf4" strokeWidth="1"/></pattern>
              <marker id="opticsArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L0 6L7 3Z" fill="#ed8b4c"/></marker>
              <marker id="opticsArrowBlue" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L0 6L7 3Z" fill="#5968c8"/></marker>
              <linearGradient id="lensFill" x1="0" x2="1"><stop offset="0" stopColor="#a8c8ff" stopOpacity=".15"/><stop offset=".5" stopColor="#c7d9ff" stopOpacity=".65"/><stop offset="1" stopColor="#a8c8ff" stopOpacity=".15"/></linearGradient>
            </defs>
            {showGrid && <rect width={W} height={H} fill="url(#opticsGrid)"/>}
            <rect width={W} height={H} fill="none" stroke="#e6eaf1"/>
            <g clipPath="url(#benchClip)">{mode === 'Reflection' ? renderReflection() : mode === 'Refraction' ? renderRefraction() : renderLenses()}</g>
          </svg>
        </div>
        <div className="bench-status"><span>● PHYSICS ENGINE ACTIVE</span><span>{notice}</span><span>DIAGRAM SCALE · RELATIVE</span></div>
      </main>
      <aside className="optics-properties">
        <div className="panel-heading"><span>EXPERIMENT CONTROLS</span><small>ADJUST PARAMETERS</small></div>
        {mode === 'Reflection' && <>
          <div className="property-card"><h3>Mirror properties</h3>
            <label>Mirror type <strong>{settings.mirrorType[0].toUpperCase()+settings.mirrorType.slice(1)}</strong></label>
            <select value={settings.mirrorType} onPointerDown={beginEdit} onPointerUp={finishEdit} onKeyUp={finishEdit} onBlur={finishEdit} onChange={(e) => updateLive({ mirrorType:e.target.value })}><option value="plane">Plane mirror</option><option value="concave">Concave spherical mirror</option><option value="convex">Convex spherical mirror</option></select>
            {settings.mirrorType === 'plane' ? <>
              <label>Angle of incidence <strong>{settings.angle}°</strong></label><input type="range" min="5" max="60" value={settings.angle} onPointerDown={beginEdit} onPointerUp={finishEdit} onKeyUp={finishEdit} onBlur={finishEdit} onChange={(e) => updateLive({ angle:Number(e.target.value) })}/>
              <label>Mirror rotation <strong>{settings.mirrorAngle}°</strong></label><input type="range" min="-25" max="25" value={settings.mirrorAngle} onPointerDown={beginEdit} onPointerUp={finishEdit} onKeyUp={finishEdit} onBlur={finishEdit} onChange={(e) => updateLive({ mirrorAngle:Number(e.target.value) })}/>
            </> : <>
              <label>Radius of curvature <strong>{settings.radius} px</strong></label><input type="range" min="220" max="430" step="10" value={settings.radius} onPointerDown={beginEdit} onPointerUp={finishEdit} onKeyUp={finishEdit} onBlur={finishEdit} onChange={(e) => updateLive({ radius:Number(e.target.value) })}/>
              <label>Incident beam angle <strong>{settings.angle}°</strong></label><input type="range" min="0" max="18" value={settings.angle} onPointerDown={beginEdit} onPointerUp={finishEdit} onKeyUp={finishEdit} onBlur={finishEdit} onChange={(e) => updateLive({ angle:Number(e.target.value) })}/>
            </>}
          </div>
          <div className="readout-card"><h3>REFLECTION READOUT</h3>
            <div><span>Mirror type</span><b>{settings.mirrorType}</b></div>
            {settings.mirrorType === 'plane' ? <><div><span>Angle of incidence</span><b>{settings.angle.toFixed(1)}°</b></div><div><span>Angle of reflection</span><b>{settings.angle.toFixed(1)}°</b></div><div><span>Law verification</span><b className="good">θi = θr ✓</b></div></> : <><div><span>Radius (R)</span><b>{settings.radius} px</b></div><div><span>Focal length (|R|/2)</span><b>{(settings.radius/2).toFixed(0)} px</b></div><div><span>Rays successfully traced</span><b>{reflectionRays.length} / 5</b></div><div><span>Mirror behaviour</span><b>{settings.mirrorType === 'concave' ? 'Converging' : 'Diverging'}</b></div></>}
          </div>
        </>}
        {mode === 'Refraction' && <>
          <div className="property-card"><h3>Optical media</h3>
            <label>Incident medium · n₁</label><select value={settings.n1} onPointerDown={beginEdit} onPointerUp={finishEdit} onKeyUp={finishEdit} onBlur={finishEdit} onChange={(e) => updateLive({ n1:Number(e.target.value) })}><option value="1">Air · 1.00</option><option value="1.33">Water · 1.33</option><option value="1.5">Glass · 1.50</option></select>
            <label>Transmitted medium · n₂</label><select value={settings.n2} onPointerDown={beginEdit} onPointerUp={finishEdit} onKeyUp={finishEdit} onBlur={finishEdit} onChange={(e) => updateLive({ n2:Number(e.target.value) })}><option value="1">Air · 1.00</option><option value="1.33">Water · 1.33</option><option value="1.5">Glass · 1.50</option></select>
            <label>Angle of incidence <strong>{settings.angle}°</strong></label><input type="range" min="1" max="89" value={settings.angle} onPointerDown={beginEdit} onPointerUp={finishEdit} onKeyUp={finishEdit} onBlur={finishEdit} onChange={(e) => updateLive({ angle:Number(e.target.value) })}/>
          </div>
          <div className="readout-card"><h3>SNELL'S LAW</h3><div><span>Incident angle</span><b>{settings.angle.toFixed(1)}°</b></div><div><span>Refracted angle</span><b>{refraction.theta2 === null ? '—' : `${toDeg(refraction.theta2).toFixed(1)}°`}</b></div><div><span>Critical angle</span><b>{refraction.criticalAngle === null ? 'Not applicable' : `${refraction.criticalAngle.toFixed(1)}°`}</b></div><div><span>Result</span><b className={refraction.totalInternalReflection ? 'warning' : 'good'}>{refraction.totalInternalReflection ? 'Total internal reflection' : 'Refraction'}</b></div></div>
        </>}
        {mode === 'Lenses' && <>
          <div className="property-card"><h3>Lens configuration</h3>
            <label>Lens type</label><select value={settings.lensType} onPointerDown={beginEdit} onPointerUp={finishEdit} onKeyUp={finishEdit} onBlur={finishEdit} onChange={(e) => updateLive({ lensType:e.target.value })}><option value="convex">Convex · converging</option><option value="concave">Concave · diverging</option></select>
            <label>Focal length <strong>{settings.focal} cm</strong></label><input type="range" min="40" max="200" step="5" value={settings.focal} onPointerDown={beginEdit} onPointerUp={finishEdit} onKeyUp={finishEdit} onBlur={finishEdit} onChange={(e) => updateLive({ focal:Number(e.target.value) })}/>
            <label>Object distance <strong>{settings.objectDistance} cm</strong></label><input type="range" min="45" max="420" step="5" value={settings.objectDistance} onPointerDown={beginEdit} onPointerUp={finishEdit} onKeyUp={finishEdit} onBlur={finishEdit} onChange={(e) => updateLive({ objectDistance:Number(e.target.value) })}/>
            <label>Object height <strong>{settings.objectHeight} cm</strong></label><input type="range" min="24" max="145" value={settings.objectHeight} onPointerDown={beginEdit} onPointerUp={finishEdit} onKeyUp={finishEdit} onBlur={finishEdit} onChange={(e) => updateLive({ objectHeight:Number(e.target.value) })}/>
          </div>
          <div className="readout-card"><h3>IMAGE CHARACTERISTICS</h3><div><span>Image distance (v)</span><b>{lens.atInfinity ? '∞' : `${lens.v.toFixed(1)} cm`}</b></div><div><span>Magnification</span><b>{lens.atInfinity ? '—' : `${lens.magnification.toFixed(2)}×`}</b></div><div><span>Image nature</span><b>{imageDescription(lens)}</b></div><div><span>Lens formula</span><b>1/f = 1/v − 1/u</b></div></div>
        </>}
        <button className="record-button" onClick={addMeasurement}>＋ Record measurement</button>
        <div className="measurement-panel"><div className="measurement-title"><h3>MEASUREMENT LOG</h3><button onClick={exportCSV} disabled={!measurements.length}>↓ CSV</button></div>
          {measurements.length ? measurements.slice(0,5).map((item) => <div className="measurement-row" key={item.id}><span>{item.mode} · {item.parameter}</span><b>{item.value}</b><small>{item.result}</small></div>) : <p>No measurements recorded yet.</p>}
        </div>
      </aside>
    </div>
    <footer className="optics-footer"><span>VIRTUALLAB · LEARN BY DOING</span><span>OPTICS LAB · REFLECTION / REFRACTION / LENSES</span><span>SDG 4 · QUALITY EDUCATION</span></footer>
    {helpOpen && <div className="optics-modal-backdrop" onClick={() => setHelpOpen(false)}><section className="optics-help-modal" onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setHelpOpen(false)}>×</button><span className="modal-kicker">QUICK GUIDE</span><h2>Explore the behaviour of light</h2><p><b>Plane mirror:</b> The reflected angle equals the incident angle, measured from the normal.</p><p><b>Concave mirror:</b> A spherical mirror with its centre of curvature on the incident side. Parallel rays converge toward its principal focus.</p><p><b>Convex mirror:</b> A spherical mirror with its centre of curvature behind the reflecting surface. Parallel rays diverge; dashed backward extensions meet at the virtual focus.</p><p><b>Refraction:</b> Snell's law determines the transmitted angle. Total internal reflection occurs when the incident angle exceeds the critical angle.</p><p><b>Lenses:</b> The thin-lens equation is used with Cartesian signs: real image distance positive, virtual image distance negative.</p><div className="help-tip">Change one parameter at a time and compare the ray paths.</div><button className="modal-done" onClick={() => setHelpOpen(false)}>Got it</button></section></div>}
  </div>
}

export default OpticsLab
