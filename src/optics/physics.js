export const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
export const toRad = (degrees) => degrees * Math.PI / 180
export const toDeg = (radians) => radians * 180 / Math.PI
const EPS = 1e-8

export function normalize(v) {
  const length = Math.hypot(v.x, v.y)
  return length < EPS ? { x: 0, y: 0 } : { x: v.x / length, y: v.y / length }
}
export function dot(a, b) { return a.x * b.x + a.y * b.y }
export function reflect(direction, normal) {
  const d = normalize(direction), n = normalize(normal)
  const r = { x: d.x - 2 * dot(d, n) * n.x, y: d.y - 2 * dot(d, n) * n.y }
  return normalize(r)
}

// Ray/circle intersection, returning both positive roots in distance order.
export function rayCircleIntersections(origin, direction, center, radius) {
  const d = normalize(direction)
  if (!d.x && !d.y || !(radius > 0)) return []
  const ox = origin.x - center.x, oy = origin.y - center.y
  const b = 2 * (ox * d.x + oy * d.y)
  const c = ox * ox + oy * oy - radius * radius
  const disc = b * b - 4 * c
  if (disc < -EPS) return []
  const root = Math.sqrt(Math.max(0, disc))
  return [(-b - root) / 2, (-b + root) / 2]
    .filter(t => t > EPS).sort((a, b) => a - b)
    .map(t => ({ x: origin.x + d.x * t, y: origin.y + d.y * t, t }))
}
export function rayCircleIntersection(origin, direction, center, radius, choose='near') {
  const hits = rayCircleIntersections(origin, direction, center, radius)
  if (!hits.length) return null
  return choose === 'far' ? hits[hits.length - 1] : hits[0]
}

// Spherical mirror aperture is finite. Concave reflective face points toward -x;
// convex reflective face also faces -x, with its virtual centre behind the mirror.
export function traceSphericalMirrorRay({ origin, direction, vertexX, axisY, radius, type, aperture=250 }) {
  if (!['concave','convex'].includes(type) || !(radius > 0)) return null
  const center = { x: type === 'concave' ? vertexX - radius : vertexX + radius, y: axisY }
  const hits = rayCircleIntersections(origin, direction, center, radius)
  const hit = hits.find(p =>
    Math.abs(p.y - axisY) <= aperture / 2 &&
    (type === 'concave' ? p.x >= center.x - EPS : p.x <= center.x + EPS)
  )
  if (!hit) return null
  const normal = normalize({ x: hit.x - center.x, y: hit.y - center.y })
  // Choose the physical normal facing the incoming ray.
  const incoming = normalize(direction)
  const orientedNormal = dot(incoming, normal) > 0
    ? { x: -normal.x, y: -normal.y } : normal
  return { origin, hit: { x: hit.x, y: hit.y }, direction: reflect(incoming, orientedNormal), normal: orientedNormal, center }
}

export function tracePlaneMirrorRay({ origin, direction, mirrorPoint, mirrorAngle=0 }) {
  const d = normalize(direction)
  const normal = { x: Math.cos(mirrorAngle), y: Math.sin(mirrorAngle) }
  const denominator = dot(d, normal)
  if (Math.abs(denominator) < EPS) return null
  const t = dot({ x: mirrorPoint.x-origin.x, y: mirrorPoint.y-origin.y }, normal) / denominator
  if (t <= EPS) return null
  const hit = { x: origin.x + t*d.x, y: origin.y + t*d.y }
  return { origin, hit, direction: reflect(d, normal), normal, tangent: { x:-normal.y, y:normal.x } }
}

export function refractAtBoundary(angleDegrees, n1, n2) {
  const theta1 = toRad(clamp(Math.abs(angleDegrees), 0, 89.999))
  if (!(n1 > 0) || !(n2 > 0)) throw new Error('Refractive indices must be positive.')
  const sin2 = (n1 / n2) * Math.sin(theta1)
  const criticalAngle = n1 > n2 ? toDeg(Math.asin(n2 / n1)) : null
  if (sin2 > 1 + 1e-10) return { totalInternalReflection:true, theta1, theta2:null, criticalAngle }
  return { totalInternalReflection:false, theta1, theta2:Math.asin(clamp(sin2,-1,1)), criticalAngle }
}

// New Cartesian convention: object distance u<0; real image v>0;
// convex lens f>0, concave lens f<0.
export function thinLens(objectDistance, focalLength) {
  const u = -Math.abs(Number(objectDistance))
  const f = Number(focalLength)
  const denominator = u + f
  if (!Number.isFinite(u) || !Number.isFinite(f) || Math.abs(f) < EPS)
    throw new Error('Object distance and focal length must be finite and focal length non-zero.')
  if (Math.abs(denominator) < EPS) return { u, f, v:null, magnification:null, atInfinity:true }
  const v = (u * f) / denominator
  return { u, f, v, magnification:v/u, atInfinity:false }
}
export function imageDescription(result) {
  if (result.atInfinity) return 'At infinity · rays parallel'
  const nature = result.v > 0 ? 'Real' : 'Virtual'
  const orientation = result.magnification < 0 ? 'Inverted' : 'Erect'
  const size = Math.abs(result.magnification) > 1.02 ? 'Enlarged' : Math.abs(result.magnification) < .98 ? 'Diminished' : 'Same size'
  return `${nature} · ${orientation} · ${size}`
}
