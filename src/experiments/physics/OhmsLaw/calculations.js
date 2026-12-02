// Calculate current using Ohm's Law
export function calculateCurrent(voltage, resistance) {

    if (resistance <= 0) {
        return 0
    }

    return voltage / resistance

}


// Calculate voltage
export function calculateVoltage(current, resistance) {

    return current * resistance

}


// Calculate resistance
export function calculateResistance(voltage, current) {

    if (current <= 0) {
        return 0
    }

    return voltage / current

}