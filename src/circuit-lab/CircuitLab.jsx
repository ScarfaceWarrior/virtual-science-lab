import { useRef, useState } from 'react'
import './CircuitLab.css'
import { simulateSeriesCircuit } from './simulation.js'

const components = [
  { id: 'battery', name: 'Battery', category: 'Power', icon: new URL('./assets/svg/battery.svg', import.meta.url).href },
  { id: 'resistor', name: 'Resistor', category: 'Passive', icon: new URL('./assets/svg/resistor.svg', import.meta.url).href },
  { id: 'ammeter', name: 'Ammeter', category: 'Meters', icon: new URL('./assets/svg/ammeter.svg', import.meta.url).href },
  { id: 'voltmeter', name: 'Voltmeter', category: 'Meters', icon: new URL('./assets/svg/voltmeter.svg', import.meta.url).href },
  { id: 'switch', name: 'Switch', category: 'Controls', icon: new URL('./assets/svg/switch-open.svg', import.meta.url).href },
  { id: 'bulb', name: 'Light Bulb', category: 'Output', icon: new URL('./assets/svg/bulb-off.svg', import.meta.url).href }
]

const GRID = 20
const TILE = 120

function CircuitLab() {
  const [mode, setMode] = useState('place')
  const [placedComponents, setPlacedComponents] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [draggedItem, setDraggedItem] = useState(null)
  const [placementPreview, setPlacementPreview] = useState(null)
  const [wires, setWires] = useState([])
  const [wireStart, setWireStart] = useState(null)
  const [selectedWireId, setSelectedWireId] = useState(null)
  const [wireMessage, setWireMessage] = useState('')
  const [draggingBend, setDraggingBend] = useState(null)
  const [simulation, setSimulation] = useState(null)
  const gridRef = useRef(null)

  const selectedComponent = placedComponents.find(item => item.instanceId === selectedId)
  const batteryCount = placedComponents.filter(item => item.type === 'battery').length
  const loadCount = placedComponents.filter(item => ['resistor', 'bulb'].includes(item.type)).length
  const connectedTerminalKeys = new Set(wires.flatMap(wire => [
    `${wire.from.instanceId}:${wire.from.terminal}`,
    `${wire.to.instanceId}:${wire.to.terminal}`
  ]))
  const freeTerminalCount = Math.max(0, placedComponents.length * 2 - connectedTerminalKeys.size)
  const structureChecks = [
    { label: 'Power source added', passed: batteryCount > 0 },
    { label: 'Load added', passed: loadCount > 0 },
    { label: 'At least one wire connected', passed: wires.length > 0 }
  ]
  const circuitStructureReady = structureChecks.every(check => check.passed)


  // Validate terminal endpoints and display the latest simulation state.
  const terminalUseCounts = new Map()
  wires.forEach(wire => {
    const fromKey = `${wire.from.instanceId}:${wire.from.terminal}`
    const toKey = `${wire.to.instanceId}:${wire.to.terminal}`
    terminalUseCounts.set(fromKey, (terminalUseCounts.get(fromKey) ?? 0) + 1)
    terminalUseCounts.set(toKey, (terminalUseCounts.get(toKey) ?? 0) + 1)
  })

  function getWireVisualStatus(wire) {
    const fromExists = placedComponents.some(item => item.instanceId === wire.from.instanceId)
    const toExists = placedComponents.some(item => item.instanceId === wire.to.instanceId)
    const fromKey = `${wire.from.instanceId}:${wire.from.terminal}`
    const toKey = `${wire.to.instanceId}:${wire.to.terminal}`
    const validTerminals = ['a', 'b'].includes(wire.from.terminal) &&
      ['a', 'b'].includes(wire.to.terminal)
    const hasConnections = (terminalUseCounts.get(fromKey) ?? 0) >= 1 &&
      (terminalUseCounts.get(toKey) ?? 0) >= 1

    if (!fromExists || !toExists || !validTerminals || !hasConnections) return 'broken'
    const touchesVoltmeter = [wire.from, wire.to].some(endpoint =>
      placedComponents.some(item => item.instanceId === endpoint.instanceId && item.type === 'voltmeter')
    )
    if (simulation?.status === 'success' && touchesVoltmeter) return 'idle'
    if (simulation?.status === 'success') return 'flowing'
    if (simulation?.status === 'error') {
      if (/open/i.test(simulation.message)) return 'open'
      if (/incomplete|not connected|not part of/i.test(simulation.message)) return 'broken'
      return 'warning'
    }
    return 'idle'
  }

  const overallWireStatus = simulation?.status === 'success'
    ? 'flowing'
    : simulation?.status === 'error'
      ? (/open/i.test(simulation.message) ? 'open'
        : /incomplete|not connected|not part of/i.test(simulation.message) ? 'broken' : 'warning')
      : 'idle'

  const unconnectedTerminalDetails = placedComponents.flatMap(component =>
    ['a', 'b']
      .filter(terminal => (terminalUseCounts.get(`${component.instanceId}:${terminal}`) ?? 0) === 0)
      .map(terminal => `${component.name} terminal ${terminal.toUpperCase()}`)
  )

  const isCurrentFlowing = simulation?.status === 'success' && simulation.current > 0

  const flowDuration = simulation?.status === 'success'
    ? Math.max(0.9, Math.min(3.5, 2.2 - Math.min(simulation.current, 1) * 1.2))
    : 2.2

  function updateComponentProperty(property, value) {
    if (!selectedId) return

    // If the student changes an electrical setting after running the
    // simulation, immediately recalculate it. Opening a switch therefore
    // stops current at once; closing it recalculates the circuit again.
    const updatedComponents = placedComponents.map(item =>
      item.instanceId === selectedId ? { ...item, [property]: value } : item
    )
    setPlacedComponents(updatedComponents)
    setSimulation(simulation
      ? simulateSeriesCircuit(updatedComponents, wires)
      : null
    )
  }

  function setWorkspaceMode(nextMode) {
    setMode(nextMode)
    setWireStart(null)
    setWireMessage('')
    setSelectedWireId(null)
    if (nextMode === 'wire') setSelectedId(null)
    setDraggedItem(null)
    setPlacementPreview(null)
  }

  function addComponent(component) {
    if (mode !== 'place') return
    const grid = gridRef.current
    const x = Math.round(((grid?.scrollLeft || 0) + 300) / GRID) * GRID
    const y = Math.round(((grid?.scrollTop || 0) + 180) / GRID) * GRID
    const instance = {
      instanceId: crypto.randomUUID(), type: component.id, name: component.name,
      icon: component.icon, x, y, rotation: 0,
      voltage: component.id === 'battery' ? 9 : undefined,
      resistance: component.id === 'resistor' ? 100 : component.id === 'bulb' ? 10 : undefined,
      isClosed: component.id === 'switch' ? false : undefined
    }
    setPlacedComponents(previous => [...previous, instance])
    setSimulation(null)
    setSelectedId(instance.instanceId)
  }

  function getPlacement(event, item = draggedItem) {
    const grid = gridRef.current
    if (!grid || !item) return null
    const rect = grid.getBoundingClientRect()
    const x = Math.round((event.clientX - rect.left + grid.scrollLeft) / GRID) * GRID
    const y = Math.round((event.clientY - rect.top + grid.scrollTop) / GRID) * GRID
    const fitsInside = x >= TILE / 2 && y >= TILE / 2 &&
      x <= grid.scrollWidth - TILE / 2 && y <= grid.scrollHeight - TILE / 2
    const collides = placedComponents.some(component => {
      if (item.type === 'move' && component.instanceId === item.instanceId) return false
      return Math.abs(component.x - x) < TILE && Math.abs(component.y - y) < TILE
    })
    return { x, y, valid: fitsInside && !collides }
  }

  function handleLibraryDragStart(event, component) {
    if (mode !== 'place') {
      event.preventDefault()
      return
    }
    setDraggedItem({ type: 'new', component })
    event.dataTransfer.setData('text/plain', component.id)
    event.dataTransfer.effectAllowed = 'copy'
  }

  function handleComponentDragStart(event, component) {
    if (mode !== 'place') {
      event.preventDefault()
      return
    }
    event.stopPropagation()
    setDraggedItem({ type: 'move', instanceId: component.instanceId })
    setSelectedId(component.instanceId)
    event.dataTransfer.setData('text/plain', component.instanceId)
    event.dataTransfer.effectAllowed = 'move'
  }

  function handleWorkspaceDragOver(event) {
    if (mode !== 'place' || !draggedItem) return
    event.preventDefault()
    setPlacementPreview(getPlacement(event))
    event.dataTransfer.dropEffect = draggedItem.type === 'new' ? 'copy' : 'move'
  }

  function finishDrag() {
    setDraggedItem(null)
    setPlacementPreview(null)
  }

  function handleWorkspaceDrop(event) {
    if (mode !== 'place' || !draggedItem) return
    event.preventDefault()
    const placement = getPlacement(event)
    if (!placement?.valid) {
      finishDrag()
      return
    }
    const { x, y } = placement
    if (draggedItem.type === 'new') {
      const component = draggedItem.component
      const instance = {
        instanceId: crypto.randomUUID(), type: component.id, name: component.name,
        icon: component.icon, x, y, rotation: 0,
        voltage: component.id === 'battery' ? 9 : undefined,
        resistance: component.id === 'resistor' ? 100 : component.id === 'bulb' ? 10 : undefined,
        isClosed: component.id === 'switch' ? false : undefined
      }
      setPlacedComponents(previous => [...previous, instance])
      setSimulation(null)
      setSelectedId(instance.instanceId)
    } else {
      setPlacedComponents(previous => previous.map(item =>
        item.instanceId === draggedItem.instanceId ? { ...item, x, y } : item
      ))
      setSimulation(null)
    }
    finishDrag()
  }

  function getTerminalPosition(component, terminal) {
    const offset = terminal === 'a' ? -40 : 40
    const radians = (component.rotation * Math.PI) / 180
    return {
      x: component.x + offset * Math.cos(radians),
      y: component.y + offset * Math.sin(radians)
    }
  }

  // Remove duplicate points and unnecessary collinear bends. Every stored route
  // remains a simple orthogonal polyline instead of accumulating stale corners.
  function simplifyRoute(points) {
    const deduped = []
    for (const point of points) {
      const previous = deduped[deduped.length - 1]
      if (!previous || Math.abs(previous.x - point.x) > 1 || Math.abs(previous.y - point.y) > 1) {
        deduped.push({ x: point.x, y: point.y })
      }
    }
    if (deduped.length < 3) return deduped
    return deduped.filter((point, index) => {
      if (index === 0 || index === deduped.length - 1) return true
      const before = deduped[index - 1]
      const after = deduped[index + 1]
      return !((Math.abs(before.x - point.x) < 1 && Math.abs(point.x - after.x) < 1) ||
        (Math.abs(before.y - point.y) < 1 && Math.abs(point.y - after.y) < 1))
    })
  }

  // Direction-aware A*: prefers short routes with fewer bends. Component
  // bodies are obstacles; existing wires add a routing penalty so new wires
  // prefer a separate corridor where one is available.
  function findWireRoute(start, end) {
    const grid = gridRef.current
    if (!grid) return null

    const width = Math.max(grid.scrollWidth, grid.clientWidth)
    const height = Math.max(grid.scrollHeight, grid.clientHeight)
    const columns = Math.max(1, Math.floor((width - 1) / GRID))
    const rows = Math.max(1, Math.floor((height - 1) / GRID))
    const clearance = 72

    const toGrid = point => ({
      x: Math.max(0, Math.min(columns, Math.round(point.x / GRID))),
      y: Math.max(0, Math.min(rows, Math.round(point.y / GRID)))
    })
    const startGrid = toGrid(start)
    const endGrid = toGrid(end)
    const key = (x, y, dir) => `${x},${y},${dir}`
    const blocked = (gx, gy) => {
      const x = gx * GRID, y = gy * GRID
      return placedComponents.some(component =>
        Math.abs(component.x - x) < clearance &&
        Math.abs(component.y - y) < clearance
      )
    }

    const existingSegments = wires.flatMap(wire => {
      const points = getWirePoints(wire)
      return points ? points.slice(0, -1).map((point, index) => [point, points[index + 1]]) : []
    })
    const nearExistingWire = (x, y) => existingSegments.some(([p1, p2]) => {
      const px = x * GRID, py = y * GRID
      if (Math.abs(p1.y - p2.y) < 1) {
        return Math.abs(py - p1.y) < 18 &&
          px >= Math.min(p1.x, p2.x) - 12 && px <= Math.max(p1.x, p2.x) + 12
      }
      return Math.abs(px - p1.x) < 18 &&
        py >= Math.min(p1.y, p2.y) - 12 && py <= Math.max(p1.y, p2.y) + 12
    })

    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]]
    const startKey = key(startGrid.x, startGrid.y, -1)
    const open = [{ x: startGrid.x, y: startGrid.y, dir: -1, g: 0,
      f: Math.abs(endGrid.x - startGrid.x) + Math.abs(endGrid.y - startGrid.y) }]
    const costs = new Map([[startKey, 0]])
    const cameFrom = new Map()
    const closed = new Set()
    let foundKey = null
    let iterations = 0

    while (open.length && iterations++ < 50000) {
      open.sort((a, b) => a.f - b.f)
      const current = open.shift()
      const currentKey = key(current.x, current.y, current.dir)
      if (closed.has(currentKey)) continue
      if (current.x === endGrid.x && current.y === endGrid.y) {
        foundKey = currentKey
        break
      }
      closed.add(currentKey)

      dirs.forEach(([dx, dy], dir) => {
        const nx = current.x + dx, ny = current.y + dy
        if (nx < 0 || ny < 0 || nx > columns || ny > rows) return
        const endpoint = (nx === endGrid.x && ny === endGrid.y)
        if (!(nx === startGrid.x && ny === startGrid.y) && !endpoint && blocked(nx, ny)) return

        const turnCost = current.dir !== -1 && current.dir !== dir ? 7 : 0
        const wireCost = nearExistingWire(nx, ny) ? 5 : 0
        const nextCost = current.g + 1 + turnCost + wireCost
        const nextKey = key(nx, ny, dir)
        if (nextCost >= (costs.get(nextKey) ?? Infinity)) return
        costs.set(nextKey, nextCost)
        cameFrom.set(nextKey, currentKey)
        const heuristic = Math.abs(endGrid.x - nx) + Math.abs(endGrid.y - ny)
        open.push({ x: nx, y: ny, dir, g: nextCost, f: nextCost + heuristic })
      })
    }

    if (!foundKey) return null
    const cells = []
    let cursor = foundKey
    while (cursor) {
      const [x, y] = cursor.split(',').map(Number)
      cells.push({ x: x * GRID, y: y * GRID })
      cursor = cameFrom.get(cursor)
    }
    cells.reverse()
    if (!cells.length) return null
    const simplified = simplifyRoute([start, ...cells.slice(1, -1), end])
    return simplified
  }

  function getWirePoints(wire) {
    const fromComponent = placedComponents.find(item => item.instanceId === wire.from.instanceId)
    const toComponent = placedComponents.find(item => item.instanceId === wire.to.instanceId)
    if (!fromComponent || !toComponent) return null

    const start = getTerminalPosition(fromComponent, wire.from.terminal)
    const end = getTerminalPosition(toComponent, wire.to.terminal)
    // An empty bends array is still an explicitly stored route (a straight connection).
    // Treat it as authoritative to avoid recursively asking the router to route
    // this same wire while it is collecting existing-wire obstacles.
    if (Array.isArray(wire.bends)) return simplifyRoute([start, ...wire.bends, end])

    const fromSign = wire.from.terminal === 'a' ? -1 : 1
    const toSign = wire.to.terminal === 'a' ? -1 : 1
    const fromAngle = fromComponent.rotation * Math.PI / 180
    const toAngle = toComponent.rotation * Math.PI / 180
    const leadLength = 40
    const leadStart = {
      x: start.x + Math.cos(fromAngle) * fromSign * leadLength,
      y: start.y + Math.sin(fromAngle) * fromSign * leadLength
    }
    const leadEnd = {
      x: end.x + Math.cos(toAngle) * toSign * leadLength,
      y: end.y + Math.sin(toAngle) * toSign * leadLength
    }
    const route = findWireRoute(leadStart, leadEnd)
    if (!route) return null
    return [start, ...route, end]
  }

  function segmentsIntersect(a, b, c, d) {
    const horizontalA = Math.abs(a.y - b.y) < 1
    const horizontalB = Math.abs(c.y - d.y) < 1
    if (horizontalA && horizontalB) return Math.abs(a.y - c.y) < 1 &&
      Math.max(Math.min(a.x, b.x), Math.min(c.x, d.x)) < Math.min(Math.max(a.x, b.x), Math.max(c.x, d.x))
    if (!horizontalA && !horizontalB) return Math.abs(a.x - c.x) < 1 &&
      Math.max(Math.min(a.y, b.y), Math.min(c.y, d.y)) < Math.min(Math.max(a.y, b.y), Math.max(c.y, d.y))
    const h1 = horizontalA ? a : c
    const h2 = horizontalA ? b : d
    const v1 = horizontalA ? c : a
    const v2 = horizontalA ? d : b
    const ix = v1.x
    const iy = h1.y
    return ix > Math.min(h1.x, h2.x) + 2 && ix < Math.max(h1.x, h2.x) - 2 &&
      iy > Math.min(v1.y, v2.y) + 2 && iy < Math.max(v1.y, v2.y) - 2
  }

  function isEditedRouteClear(points, wireId) {
    if (points.length < 4) return false

    // Ignore only the short terminal-to-lead segments. Every routed segment
    // between the leads must clear every component, including both endpoints.
    for (let i = 1; i < points.length - 2; i++) {
      const a = points[i], b = points[i + 1]
      if (Math.abs(a.x - b.x) > 1 && Math.abs(a.y - b.y) > 1) return false

      for (const component of placedComponents) {
        const left = component.x - 68, right = component.x + 68
        const top = component.y - 68, bottom = component.y + 68
        const hit = Math.abs(a.y - b.y) < 1
          ? a.y > top && a.y < bottom &&
            Math.max(Math.min(a.x, b.x), left) < Math.min(Math.max(a.x, b.x), right)
          : a.x > left && a.x < right &&
            Math.max(Math.min(a.y, b.y), top) < Math.min(Math.max(a.y, b.y), bottom)
        if (hit) return false
      }
    }

    // Reject intersections and overlaps with every other wire.
    for (const other of wires) {
      if (other.id === wireId) continue
      const otherPoints = getWirePoints(other)
      if (!otherPoints) continue
      for (let i = 0; i < points.length - 1; i++) {
        for (let j = 0; j < otherPoints.length - 1; j++) {
          if (segmentsIntersect(points[i], points[i + 1], otherPoints[j], otherPoints[j + 1])) return false
        }
      }
    }
    return true
  }

  function moveWireSegment(wireId, segmentIndex, event) {
    if (!draggingBend || draggingBend.wireId !== wireId ||
        draggingBend.segmentIndex !== segmentIndex) return

    const grid = gridRef.current
    const rect = grid?.getBoundingClientRect()
    if (!rect) return

    const pointerX = event.clientX - rect.left + grid.scrollLeft
    const pointerY = event.clientY - rect.top + grid.scrollTop
    const snappedX = Math.round(pointerX / GRID) * GRID
    const snappedY = Math.round(pointerY / GRID) * GRID

    // Always rebuild from the route captured at pointer-down. Reusing the
    // already edited route here inserts new corners on every pointer move,
    // which caused the runaway loops and hundreds of handles.
    const basePoints = draggingBend.basePoints
    const a = basePoints[segmentIndex]
    const b = basePoints[segmentIndex + 1]
    if (!a || !b) return

    const candidate = basePoints.slice(0, segmentIndex + 1)
    if (Math.abs(a.y - b.y) < 1) {
      const y = snappedY
      candidate.push({ x: a.x, y }, { x: b.x, y })
    } else {
      const x = snappedX
      candidate.push({ x, y: a.y }, { x, y: b.y })
    }
    candidate.push(...basePoints.slice(segmentIndex + 1))

    if (!isEditedRouteClear(candidate, wireId)) return

    setWires(previous => previous.map(wire =>
      wire.id === wireId ? { ...wire, bends: candidate.slice(1, -1) } : wire
    ))
    setSimulation(null)
  }

  function handleTerminalClick(event, component, terminal) {
    event.stopPropagation()
    if (mode !== 'wire') return
    // In Wiring mode components are locked: only terminals and wires are interactive.
    setSelectedId(null)
    setSelectedWireId(null)
    const endpoint = { instanceId: component.instanceId, terminal }
    if (!wireStart) {
      setWireMessage('')
      setWireStart(endpoint)
      return
    }
    const sameTerminal = wireStart.instanceId === endpoint.instanceId && wireStart.terminal === endpoint.terminal
    const sameComponent = wireStart.instanceId === endpoint.instanceId
    if (sameTerminal) {
      setWireStart(null)
      return
    }
    if (sameComponent) {
      setWireMessage('Choose a terminal on a different component.')
      setWireStart(null)
      return
    }
    const candidate = { id: crypto.randomUUID(), from: wireStart, to: endpoint }
    const initialPoints = getWirePoints(candidate)
    if (!initialPoints) {
      setWireMessage('No clear route found. Move the components farther apart and try again.')
      setWireStart(null)
      return
    }
    candidate.bends = simplifyRoute(initialPoints).slice(1, -1)
    setWires(previous => [...previous, candidate])
    setSimulation(null)
    setWireMessage('')
    setWireStart(null)
  }

  function runSimulation() {
    const result = simulateSeriesCircuit(placedComponents, wires)
    setSimulation(result)
    setSelectedId(null)
    setSelectedWireId(null)
  }

  function deleteSelectedWire() {
    setWires(previous => previous.filter(wire => wire.id !== selectedWireId))
    setSimulation(null)
    setSelectedWireId(null)
  }

  function rotateComponent() {
    setPlacedComponents(previous => previous.map(item =>
      item.instanceId === selectedId ? { ...item, rotation: (item.rotation + 90) % 360 } : item
    ))
    setSimulation(null)
  }

  function removeComponent() {
    setSimulation(null)
    setPlacedComponents(previous => previous.filter(item => item.instanceId !== selectedId))
    setWires(previous => previous.filter(wire =>
      wire.from.instanceId !== selectedId && wire.to.instanceId !== selectedId
    ))
    if (wireStart?.instanceId === selectedId) setWireStart(null)
    setSelectedId(null)
  }

  function clearWorkspace() {
    setSimulation(null)
    setPlacedComponents([])
    setWires([])
    setWireStart(null)
    setWireMessage('')
    setSelectedWireId(null)
    setSelectedId(null)
    finishDrag()
  }

  return (
    <div className="circuit-lab">
      <header className="circuit-toolbar">
        <div className="circuit-brand">
          <span>✳</span>
          <div><strong>VirtualLab</strong><small>CIRCUIT LABORATORY</small></div>
        </div>
        <div className="circuit-experiment-title">
          <span>WORKSPACE</span><h2>Build your circuit</h2>
        </div>
        <div className="toolbar-actions">
          <div className="mode-switch" role="group" aria-label="Workspace mode">
            <button className={mode === 'place' ? 'mode-active' : ''} onClick={() => setWorkspaceMode('place')}>↖ Place</button>
            <button className={mode === 'wire' ? 'mode-active' : ''} onClick={() => setWorkspaceMode('wire')}>⌁ Wire</button>
          </div>
          {selectedWireId && <button onClick={deleteSelectedWire}>✕ Delete wire</button>}
          <button onClick={clearWorkspace}>↻ Reset</button>
          <button className="simulate-button" onClick={runSimulation}>▶ Simulate</button>
        </div>
      </header>

      <div className="circuit-main">
        <aside className={`component-sidebar ${mode === 'wire' ? 'sidebar-disabled' : ''}`}>
          <div className="sidebar-heading"><span>COMPONENTS</span><p>{mode === 'place' ? 'Drag components onto the workspace.' : 'Switch to Place mode to add components.'}</p></div>
          {['Power', 'Passive', 'Meters', 'Controls', 'Output'].map(category => {
            const items = components.filter(component => component.category === category)
            return <div className="component-category" key={category}>
              <h4>{category}</h4>
              <div className="component-list">
                {items.map(component => <button key={component.id} className="library-component" draggable={mode === 'place'} disabled={mode !== 'place'}
                  onDragStart={event => handleLibraryDragStart(event, component)}
                  onDragEnd={finishDrag} onClick={() => addComponent(component)}>
                  <img src={component.icon} alt="" /><span>{component.name}</span>
                </button>)}
              </div>
            </div>
          })}
          <div className="sidebar-tip">💡 {mode === 'place' ? 'Place and arrange your components.' : 'Component placement is locked while wiring.'}</div>
        </aside>

        <section className="circuit-workspace-area">
          <div className="workspace-header">
            <div><span>{mode === 'place' ? 'PLACEMENT MODE' : 'WIRING MODE'}</span>
              <p>{placedComponents.length} components · {wires.length} wires</p></div>
            <div className="workspace-header-status">
              <span className={`wire-status-dot wire-status-${overallWireStatus}`} />
              <span>{overallWireStatus === 'flowing' ? 'CURRENT FLOWING'
                : overallWireStatus === 'broken' ? 'CONNECTION ERROR'
                  : overallWireStatus === 'open' ? 'CIRCUIT OPEN'
                    : overallWireStatus === 'warning' ? 'CHECK CIRCUIT'
                      : 'NOT SIMULATED'}</span>
              <span className="workspace-grid-label">GRID · 20 PX</span>
            </div>
          </div>

          <div ref={gridRef} className={`circuit-grid ${mode === 'wire' ? 'wire-mode' : 'place-mode'}`}
            onDragOver={handleWorkspaceDragOver}
            onDragLeave={event => { if (event.currentTarget === event.target) setPlacementPreview(null) }}
            onDrop={handleWorkspaceDrop}
            onClick={event => {
              if (event.target === event.currentTarget) {
                if (mode === 'place') setSelectedId(null)
                setSelectedWireId(null)
                if (mode === 'wire') setWireStart(null)
              }
            }}>
            <svg className="wire-layer" aria-label="Circuit connections">
              {wires.map(wire => {
                const points = getWirePoints(wire)
                if (!points || !points.length) return null
                const d = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ')
                return <g key={wire.id}>
                  <path className="wire-hit-area" d={d} onClick={event => {
                    event.stopPropagation()
                    setSelectedWireId(wire.id)
                    setSelectedId(null)
                    setWireStart(null)
                  }} />
                  {(() => {
                    const visualStatus = getWireVisualStatus(wire)
                    return (
                      <>
                        <path
                          className={`circuit-wire wire-${visualStatus} ${selectedWireId === wire.id ? 'wire-selected' : ''}`}
                          d={d}
                          aria-label={
                            visualStatus === 'flowing' ? 'Current flowing through this wire' :
                            visualStatus === 'broken' ? 'Broken wire connection' :
                            visualStatus === 'open' ? 'Connected wire; circuit is not conducting' :
                            'Wire not yet simulated'
                          }
                        />
                        {visualStatus === 'flowing' && (
                          <g className="current-flow-particles" aria-hidden="true">
                            {[0, 1, 2].map(dot => (
                              <circle key={`${wire.id}-particle-${dot}`} r={dot === 1 ? 2.5 : 3.2}>
                                <animateMotion
                                  begin={`${dot * -(flowDuration / 3)}s`}
                                  dur={`${flowDuration}s`}
                                  repeatCount="indefinite"
                                  path={d}
                                />
                              </circle>
                            ))}
                          </g>
                        )}
                      </>
                    )
                  })()}
                  {mode === 'wire' && selectedWireId === wire.id && points.slice(0, -1).map((point, segmentIndex) => {
                    if (segmentIndex < 1 || segmentIndex > points.length - 3) return null
                    const next = points[segmentIndex + 1]
                    const horizontal = Math.abs(point.y - next.y) < 1
                    const handleX = (point.x + next.x) / 2
                    const handleY = (point.y + next.y) / 2
                    return <circle key={`${wire.id}-segment-${segmentIndex}`} className="wire-bend-handle"
                      cx={handleX} cy={handleY} r="7" tabIndex="0" role="slider"
                      aria-label={`Wire segment ${segmentIndex + 1}; drag to move ${horizontal ? 'up or down' : 'left or right'}`}
                      onPointerDown={event => {
                        event.stopPropagation()
                        event.currentTarget.setPointerCapture(event.pointerId)
                        setDraggingBend({ wireId: wire.id, segmentIndex, basePoints: points.map(point => ({ ...point })) })
                      }}
                      onPointerMove={event => moveWireSegment(wire.id, segmentIndex, event)}
                      onPointerUp={() => setDraggingBend(null)}
                      onPointerCancel={() => setDraggingBend(null)} />
                  })}
                </g>
              })}
            </svg>

            {(wireStart || wireMessage) && <div className={`wire-instruction ${wireMessage ? 'wire-warning' : ''}`}>{wireMessage || 'Select terminals to connect components. A terminal can have multiple wires for branching circuits · Esc to cancel'}</div>}

            {placementPreview && draggedItem && mode === 'place' && <div className={`placement-preview ${placementPreview.valid ? 'placement-valid' : 'placement-invalid'}`}
              style={{ left: placementPreview.x, top: placementPreview.y }} aria-hidden="true">
              <img src={draggedItem.type === 'new' ? draggedItem.component.icon : placedComponents.find(item => item.instanceId === draggedItem.instanceId)?.icon} alt="" />
              <span>{placementPreview.valid ? 'Available' : 'Occupied'}</span>
            </div>}

            {placedComponents.map(component => {
              const componentEnergized = isCurrentFlowing &&
                ['resistor', 'bulb', 'ammeter'].includes(component.type)
              const componentBulbOn = component.type === 'bulb' && componentEnergized
              const ammeterReading = component.type === 'ammeter' && simulation?.status === 'success'
                ? simulation.ammeterReadings?.find(reading => reading.instanceId === component.instanceId)?.current
                : null
              const voltmeterReading = component.type === 'voltmeter' && simulation?.status === 'success'
                ? simulation.voltmeterReadings?.find(reading => reading.instanceId === component.instanceId)?.voltage
                : null
              const branchCurrentReading = ['resistor', 'bulb'].includes(component.type) && simulation?.status === 'success'
                ? simulation.branchCurrentReadings?.find(reading => reading.instanceId === component.instanceId)?.current
                : null
              return <div key={component.instanceId}
              className={`placed-component ${mode === 'wire' ? 'component-locked' : ''} ${mode === 'place' && selectedId === component.instanceId ? 'selected' : ''} ${componentEnergized ? 'component-energized' : ''} ${componentBulbOn ? 'component-bulb-on' : ''} ${component.type === 'resistor' && componentEnergized ? 'component-resistor-active' : ''} ${component.type === 'ammeter' && componentEnergized ? 'component-ammeter-active' : ''}`}
              style={{ left: component.x, top: component.y }}
              draggable={mode === 'place'}
              onDragStart={event => handleComponentDragStart(event, component)}
              onDragEnd={finishDrag}
              onClick={event => {
                event.stopPropagation()
                if (mode === 'place') {
                  setSelectedId(component.instanceId)
                  setSelectedWireId(null)
                }
              }}>
              <div className="component-rotated-layer" style={{ transform: `rotate(${component.rotation}deg)` }}>
                <img src={component.type === 'switch'
                  ? new URL(component.isClosed ? './assets/svg/switch-closed.svg' : './assets/svg/switch-open.svg', import.meta.url).href
                  : component.type === 'bulb' && simulation?.status === 'success' && simulation.current > 0
                    ? new URL('./assets/svg/bulb-on.svg', import.meta.url).href
                    : component.icon} alt={component.name} />
                <button type="button" disabled={mode !== 'wire'} className={`terminal-button terminal-a ${wireStart?.instanceId === component.instanceId && wireStart?.terminal === 'a' ? 'terminal-active' : ''}`}
                  aria-label={`${component.name} terminal A`} title="Terminal A" onClick={event => handleTerminalClick(event, component, 'a')} />
                <button type="button" disabled={mode !== 'wire'} className={`terminal-button terminal-b ${wireStart?.instanceId === component.instanceId && wireStart?.terminal === 'b' ? 'terminal-active' : ''}`}
                  aria-label={`${component.name} terminal B`} title="Terminal B" onClick={event => handleTerminalClick(event, component, 'b')} />
              </div>
              {ammeterReading !== null && <span className="ammeter-live-readout">{ammeterReading.toFixed(3)} A</span>}
              {voltmeterReading !== null && <span className="voltmeter-live-readout">{voltmeterReading.toFixed(2)} V</span>}
              {branchCurrentReading !== null && <span className="branch-current-live-readout">{branchCurrentReading.toFixed(3)} A</span>}
              {mode === 'place' && selectedId === component.instanceId && <span className="selection-indicator" />}
            </div>})}

            {placedComponents.length === 0 && <div className="workspace-empty">
              <div>＋</div><h3>Your workspace is empty</h3>
              <p>Select a component from the library to begin building your circuit.</p>
            </div>}
          </div>

          <footer className="workspace-footer">
            <span>● {mode === 'place' ? 'PLACEMENT MODE' : 'WIRING MODE'}</span>
            <span>{mode === 'place' ? 'Drag to position · Select to edit' : wireStart ? 'Select the destination terminal' : 'Select two terminals to connect'}</span>
          </footer>
        </section>

        <aside className="properties-sidebar">
          <div className="sidebar-heading"><span>PROPERTIES</span><p>Component information and settings.</p></div>
          {mode === 'place' && selectedComponent ? <div className="component-properties">
            <div className="property-preview"><img
              src={selectedComponent.type === 'switch'
                ? new URL(selectedComponent.isClosed ? './assets/svg/switch-closed.svg' : './assets/svg/switch-open.svg', import.meta.url).href
                : selectedComponent.icon}
              alt={selectedComponent.name} /></div>
            <h3>{selectedComponent.name}</h3><p className="property-description">Selected electrical component.</p>
            <div className="property-divider" />
            <div className="property-row"><span>Position X</span><strong>{selectedComponent.x}</strong></div>
            <div className="property-row"><span>Position Y</span><strong>{selectedComponent.y}</strong></div>
            <div className="property-row"><span>Rotation</span><strong>{selectedComponent.rotation}°</strong></div>

            <div className="property-divider" />
            <h4 className="electrical-section-title">ELECTRICAL SETTINGS</h4>

            {selectedComponent.type === 'battery' && <label className="electrical-field">
              <span>Voltage</span>
              <div className="electrical-input-wrap">
                <input type="number" min="0.1" max="1000" step="0.1"
                  value={selectedComponent.voltage ?? 9}
                  onChange={event => updateComponentProperty('voltage', Math.max(0.1, Number(event.target.value) || 0.1))} />
                <strong>V</strong>
              </div>
            </label>}

            {['resistor', 'bulb'].includes(selectedComponent.type) && <label className="electrical-field">
              <span>{selectedComponent.type === 'bulb' ? 'Bulb resistance' : 'Resistance'}</span>
              <div className="electrical-input-wrap">
                <input type="number" min="0.1" max="1000000" step="1"
                  value={selectedComponent.resistance ?? (selectedComponent.type === 'bulb' ? 10 : 100)}
                  onChange={event => updateComponentProperty('resistance', Math.max(0.1, Number(event.target.value) || 0.1))} />
                <strong>Ω</strong>
              </div>
            </label>}

            {selectedComponent.type === 'switch' && <div className="electrical-field">
              <span>Switch state</span>
              <button type="button" className={`switch-state-button ${selectedComponent.isClosed ? 'switch-state-closed' : ''}`}
                onClick={() => updateComponentProperty('isClosed', !selectedComponent.isClosed)}>
                {selectedComponent.isClosed ? '● Closed' : '○ Open'}
              </button>
            </div>}

            {selectedComponent.type === 'ammeter' && <div className="electrical-info-note">
              <strong>Current measurement</strong>
              {simulation?.status === 'success'
                ? <span>Reading: {simulation.ammeterReadings?.find(reading => reading.instanceId === selectedComponent.instanceId)?.current.toFixed(4) ?? simulation.current.toFixed(4)} A</span>
                : <span>Connect this ammeter in series with the circuit, then run Simulate. In this first version, the ammeter measures current in a single series loop.</span>}
            </div>}
            {selectedComponent.type === 'voltmeter' && <div className="electrical-info-note">
              <strong>Voltage measurement</strong>
              {simulation?.status === 'success'
                ? <span>Reading: {simulation.voltmeterReadings?.find(reading => reading.instanceId === selectedComponent.instanceId)?.voltage.toFixed(3) ?? '—'} V</span>
                : <span>Connect the voltmeter across the component (in parallel), then run Simulate. Its two terminals should connect to the two different sides of the component.</span>}
            </div>}
            {['resistor', 'bulb'].includes(selectedComponent.type) && <div className="electrical-info-note">
              <strong>Branch current</strong>
              {simulation?.status === 'success'
                ? <span>Current through this {selectedComponent.type === 'bulb' ? 'bulb' : 'resistor'}: {simulation.branchCurrentReadings?.find(reading => reading.instanceId === selectedComponent.instanceId)?.current.toFixed(4) ?? '—'} A</span>
                : <span>Run the simulation to measure the current flowing through this component.</span>}
            </div>}

            <button className="rotate-button" disabled={mode !== 'place'} onClick={rotateComponent}>↻ Rotate 90°</button>
            <button className="remove-button" disabled={mode !== 'place'} onClick={removeComponent}>Remove Component</button>
          </div> : <div className="properties-empty">
            <span>⌁</span><h3>Nothing selected</h3>
            <p>{mode === 'wire' ? 'Components are locked. Select a terminal to connect, or select a wire.' : 'Select a component to inspect its properties.'}</p>
          </div>}

          {selectedWireId && <div className="selected-wire-panel">
            <strong>Wire selected</strong><p>Drag a round handle to move that wire segment horizontally or vertically. Invalid moves are blocked to avoid component and wire collisions.</p>
            <button className="reset-wire-route" onClick={() => { setWires(previous => previous.map(wire => wire.id === selectedWireId ? { ...wire, bends: undefined } : wire)); setSimulation(null) }}>Reset automatic route</button>
          </div>}

          <section className="simulation-results-panel">
            <div className="simulation-panel-heading">
              <span>SIMULATION</span>
              <strong className={simulation?.status === 'success' ? 'simulation-success' : simulation ? 'simulation-error' : 'simulation-idle'}>
                {simulation?.status === 'success' ? 'Running' : simulation ? 'Not running' : 'Ready'}
              </strong>
            </div>
            {!simulation && <p className="simulation-placeholder">Build a closed circuit, then press Simulate to calculate its electrical values.</p>}
            {simulation?.status !== 'success' && simulation && <p className="simulation-message">{simulation.message}</p>}
            {simulation?.status === 'success' && <div className="simulation-values">
              <div><span>Supply voltage</span><strong>{simulation.voltage} V</strong></div>
              <div><span>Total resistance</span><strong>{simulation.resistance} Ω</strong></div>
              <div className="simulation-current"><span>Current</span><strong>{simulation.current} A</strong></div>
              {simulation.ammeterReadings?.length > 0 && <div className="simulation-meter-summary">
                <span>Ammeter reading{simulation.ammeterReadings.length > 1 ? 's' : ''}</span>
                <strong>{simulation.ammeterReadings.map(reading => `${reading.current.toFixed(4)} A`).join(' · ')}</strong>
              </div>}
              {simulation.voltmeterReadings?.length > 0 && <div className="simulation-meter-summary voltmeter-meter-summary">
                <span>Voltmeter reading{simulation.voltmeterReadings.length > 1 ? 's' : ''}</span>
                <strong>{simulation.voltmeterReadings.map(reading => `${reading.voltage.toFixed(4)} V`).join(' · ')}</strong>
              </div>}
              {simulation.branchCurrentReadings?.length > 0 && <div className="branch-current-summary">
                <strong>Component branch currents</strong>
                {simulation.branchCurrentReadings.map((reading, index) => {
                  const component = placedComponents.find(item => item.instanceId === reading.instanceId)
                  return <div key={reading.instanceId}><span>{component?.name || `Load ${index + 1}`}</span><strong>{reading.current.toFixed(4)} A</strong></div>
                })}
              </div>}
              <p>{simulation.explanation}</p>
            </div>}
          </section>

          <div className="circuit-validation-panel">
            <div className="validation-panel-heading"><span>CIRCUIT CHECK</span>
              <strong className={circuitStructureReady ? 'validation-ready' : 'validation-pending'}>{circuitStructureReady ? 'Structure started' : 'In progress'}</strong>
            </div>
            <div className="validation-check-list">{structureChecks.map(check => <div className="validation-check" key={check.label}>
              <span className={check.passed ? 'check-pass' : 'check-pending'}>{check.passed ? '✓' : '○'}</span><span>{check.label}</span>
            </div>)}</div>
            <div className="validation-free-terminals">Unconnected terminals <strong>{freeTerminalCount}</strong></div>
            {simulation?.status === 'error' && /incomplete|not connected|not part of/i.test(simulation.message) && unconnectedTerminalDetails.length > 0 && (
              <div className="circuit-diagnostic-list">
                <strong>Check these terminals:</strong>
                {unconnectedTerminalDetails.map(terminal => <span key={terminal}>• {terminal}</span>)}
              </div>
            )}
            <p className="validation-note">Run Simulate to check the circuit. Wire colours show the latest result.</p>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default CircuitLab
