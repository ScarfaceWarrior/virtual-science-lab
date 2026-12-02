// DC Circuit Simulation using Modified Nodal Analysis (MNA)

function gaussianSolve(matrix, vector) {
  const n = vector.length;
  const a = matrix.map((row, i) => [...row, vector[i]]);

  for (let col = 0; col < n; col++) {
    let pivot = col;

    for (let row = col + 1; row < n; row++) {
      if (Math.abs(a[row][col]) > Math.abs(a[pivot][col])) {
        pivot = row;
      }
    }

    if (Math.abs(a[pivot][col]) < 1e-10) return null;

    [a[col], a[pivot]] = [a[pivot], a[col]];

    const divisor = a[col][col];

    for (let j = col; j <= n; j++) {
      a[col][j] /= divisor;
    }

    for (let row = 0; row < n; row++) {
      if (row === col) continue;

      const factor = a[row][col];

      if (Math.abs(factor) < 1e-14) continue;

      for (let j = col; j <= n; j++) {
        a[row][j] -= factor * a[col][j];
      }
    }
  }

  return a.map(row => row[n]);
}

export function simulateSeriesCircuit(components, wires) {
  const batteries = components.filter(c => c.type === "battery");

  const loads = components.filter(c =>
    ["resistor", "bulb"].includes(c.type)
  );

  const switches = components.filter(c => c.type === "switch");
  const ammeters = components.filter(c => c.type === "ammeter");
  const voltmeters = components.filter(c => c.type === "voltmeter");

  if (batteries.length !== 1) {
    return {
      status: "error",
      message: batteries.length === 0
        ? "Add one battery before running the simulation."
        : "Only one battery is currently supported."
    };
  }

  if (loads.length === 0) {
    return {
      status: "error",
      message: "Add at least one resistor or bulb."
    };
  }

  if (switches.some(s => !s.isClosed)) {
    return {
      status: "error",
      message: "The circuit is open. Close all switches."
    };
  }

  const supported = [
    ...batteries,
    ...loads,
    ...switches,
    ...ammeters,
    ...voltmeters
  ];

  const supportedIds = new Set(
    supported.map(c => c.instanceId)
  );

  const terminalKeys = supported.flatMap(c => [
    `${c.instanceId}:a`,
    `${c.instanceId}:b`
  ]);

  const connectionCounts = new Map(
    terminalKeys.map(key => [key, 0])
  );

  for (const wire of wires) {
    if (
      !supportedIds.has(wire.from.instanceId) ||
      !supportedIds.has(wire.to.instanceId)
    ) {
      continue;
    }

    const from = `${wire.from.instanceId}:${wire.from.terminal}`;
    const to = `${wire.to.instanceId}:${wire.to.terminal}`;

    connectionCounts.set(
      from,
      (connectionCounts.get(from) || 0) + 1
    );

    connectionCounts.set(
      to,
      (connectionCounts.get(to) || 0) + 1
    );
  }

  if ([...connectionCounts.values()].some(count => count === 0)) {
    return {
      status: "error",
      message: "Circuit incomplete. Connect both terminals of every component."
    };
  }

  // Union-Find: combine electrically connected terminals.

  const parent = new Map(
    terminalKeys.map(key => [key, key])
  );

  const find = key => {
    if (parent.get(key) !== key) {
      parent.set(key, find(parent.get(key)));
    }

    return parent.get(key);
  };

  const union = (a, b) => {
    const rootA = find(a);
    const rootB = find(b);

    if (rootA !== rootB) {
      parent.set(rootA, rootB);
    }
  };

  for (const wire of wires) {
    const a = `${wire.from.instanceId}:${wire.from.terminal}`;
    const b = `${wire.to.instanceId}:${wire.to.terminal}`;

    if (parent.has(a) && parent.has(b)) {
      union(a, b);
    }
  }

  const nodeFor = (component, terminal) =>
    find(`${component.instanceId}:${terminal}`);

  const nodes = [...new Set(terminalKeys.map(find))];

  if (nodes.length < 2) {
    return {
      status: "error",
      message: "Invalid circuit connections."
    };
  }

  const battery = batteries[0];
  const voltage = Number(battery.voltage ?? 9);

  if (!Number.isFinite(voltage) || voltage <= 0) {
    return {
      status: "error",
      message: "Invalid battery voltage."
    };
  }

  for (const load of loads) {
    const resistance = Number(
      load.resistance ?? (load.type === "bulb" ? 10 : 100)
    );

    if (!Number.isFinite(resistance) || resistance <= 0) {
      return {
        status: "error",
        message: "Resistance must be greater than zero."
      };
    }
  }

  // Set battery negative terminal as ground.

  const ground = nodeFor(battery, "a");

  const voltageSources = [
    { component: battery, value: voltage },

    ...ammeters.map(component => ({
      component,
      value: 0
    })),

    ...switches.map(component => ({
      component,
      value: 0
    }))
  ];

  const unknownNodes = nodes.filter(node => node !== ground);

  const nodeIndex = new Map(
    unknownNodes.map((node, index) => [node, index])
  );

  const sourceIndex = new Map(
    voltageSources.map((source, index) => [
      source.component.instanceId,
      unknownNodes.length + index
    ])
  );

  const size = unknownNodes.length + voltageSources.length;

  const matrix = Array.from(
    { length: size },
    () => Array(size).fill(0)
  );

  const rhs = Array(size).fill(0);

  const addConductance = (nodeA, nodeB, resistance) => {
    const conductance = 1 / resistance;

    const a = nodeIndex.get(nodeA);
    const b = nodeIndex.get(nodeB);

    if (a !== undefined) matrix[a][a] += conductance;
    if (b !== undefined) matrix[b][b] += conductance;

    if (a !== undefined && b !== undefined) {
      matrix[a][b] -= conductance;
      matrix[b][a] -= conductance;
    }
  };

  // Add resistors and bulbs.

  for (const load of loads) {
    const resistance = Number(
      load.resistance ?? (load.type === "bulb" ? 10 : 100)
    );

    addConductance(
      nodeFor(load, "a"),
      nodeFor(load, "b"),
      resistance
    );
  }

  // Add batteries, ammeters and closed switches.

  voltageSources.forEach((source, index) => {
    const aNode = nodeFor(source.component, "a");
    const bNode = nodeFor(source.component, "b");

    const a = nodeIndex.get(aNode);
    const b = nodeIndex.get(bNode);

    const k = unknownNodes.length + index;

    if (a !== undefined) {
      matrix[a][k] -= 1;
      matrix[k][a] -= 1;
    }

    if (b !== undefined) {
      matrix[b][k] += 1;
      matrix[k][b] += 1;
    }

    rhs[k] = source.value;
  });

  // Solve circuit equations.

  const solution = gaussianSolve(matrix, rhs);

  if (!solution) {
    return {
      status: "error",
      message: "Circuit cannot be solved. Check for short circuits or incorrect connections."
    };
  }

  const nodeVoltage = node =>
    node === ground ? 0 : solution[nodeIndex.get(node)];

  const sourceCurrent = Math.abs(
    solution[sourceIndex.get(battery.instanceId)]
  );

  const rounded = value => Number(value.toFixed(4));

  // Ammeter readings.

  const ammeterReadings = ammeters.map(item => ({
    instanceId: item.instanceId,
    current: rounded(
      Math.abs(solution[sourceIndex.get(item.instanceId)])
    ),
    unit: "A"
  }));

  // Voltmeter readings.

  const voltmeterReadings = voltmeters.map(item => ({
    instanceId: item.instanceId,
    voltage: rounded(
      Math.abs(
        nodeVoltage(nodeFor(item, "a")) -
        nodeVoltage(nodeFor(item, "b"))
      )
    ),
    unit: "V"
  }));

  // Individual current through each resistor and bulb.

  const branchCurrentReadings = loads.map(item => {
    const voltageDrop = Math.abs(
      nodeVoltage(nodeFor(item, "a")) -
      nodeVoltage(nodeFor(item, "b"))
    );

    const resistance = Number(
      item.resistance ?? (item.type === "bulb" ? 10 : 100)
    );

    return {
      instanceId: item.instanceId,
      componentType: item.type,
      current: rounded(voltageDrop / resistance),
      voltage: rounded(voltageDrop),
      resistance: rounded(resistance),
      unit: "A"
    };
  });

  // Calculate equivalent resistance.

  const equivalentResistance =
    sourceCurrent > 1e-10
      ? voltage / sourceCurrent
      : Infinity;

  return {
    status: "success",
    voltage: Number(voltage.toFixed(3)),

    resistance: Number.isFinite(equivalentResistance)
      ? Number(equivalentResistance.toFixed(3))
      : null,

    current: rounded(sourceCurrent),

    ammeterReadings,
    voltmeterReadings,
    branchCurrentReadings,

    explanation:
      `Circuit solved successfully. Supply current = ${rounded(sourceCurrent)} A.`
  };
}