import * as T from 'three'
import { Sculpt, ink, porcelain, type P } from './sculpt'

// A few shared moulds. The same normal at the UV seam avoids a vertical line
// through the cheeks when lit from the side.
function mould(width: number, height: number, deform: (x: number, y: number, z: number) => P) {
  const shape = new T.SphereGeometry(1, width, height)
  const p = shape.getAttribute('position')
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...deform(p.getX(i), p.getY(i), p.getZ(i)))
  shape.computeVertexNormals()
  const n = shape.getAttribute('normal')
  const v = new T.Vector3(),
    w = new T.Vector3()
  for (let row = 0; row <= height; row++) {
    const j = row * (width + 1)
    if (!row || row === height) {
      for (let i = j; i <= j + width; i++) n.setXYZ(i, 0, row ? -1 : 1, 0)
    } else {
      v.fromBufferAttribute(n, j)
        .add(w.fromBufferAttribute(n, j + width))
        .normalize()
      n.setXYZ(j, v.x, v.y, v.z)
      n.setXYZ(j + width, v.x, v.y, v.z)
    }
  }
  return shape
}

function face(x: number, y: number, z: number): P {
  const cheek = Math.exp(-10 * (y + 0.3) ** 2)
  const socket = Math.exp(-53 * (Math.abs(x) - 0.405) ** 2 - 22 * (y - 0.05) ** 2)
  return [x * (1 + 0.06 * cheek), y, z > 0 ? z * (1 + 0.06 * cheek - 0.062 * socket) : z]
}
export const cheeks = mould(32, 24, face)
export const smallCheeks = mould(16, 12, face)
export const tuft = mould(10, 9, (x, y, z) => {
  const tip = 1 - y * 0.59
  return [x * tip + (y + 1) ** 2 * 0.29, y, z * tip]
})
export const earCup = mould(18, 12, (x, y, z) => {
  const tip = 1 - y * 0.78
  return [x * tip, y, z * tip * (z > 0 ? 1 - 0.44 * z * z : 1)]
})

export function iris(s: Sculpt, cx: number, cy: number, depth: number, r: number, shade: number) {
  const sphere = s.low ? smallCheeks : new T.SphereGeometry(1, 20, 14)
  const p: P = [cx, cy, depth]
  s.ball(ink, p, [r * 1.05, r * 1.17, 0.057], 0, true)
  s.shape(sphere, shade, [cx, cy - r * 0.055, depth + 0.015], [r * 0.91, r * 1.03, 0.052])
  s.ball(0x0e0a1a, [cx, cy + r * 0.08, depth + 0.034], [r * 0.805, r * 0.94, 0.049], 0, true)
  s.ball(porcelain, [cx - r * 0.305, cy + r * 0.392, depth + 0.077], [r * 0.286, r * 0.302, 0.015])
  s.ball(0xa6e9ff, [cx + r * 0.39, cy - r * 0.262, depth + 0.076], r * 0.136)
  s.ball(porcelain, [cx - r * 0.48, cy - r * 0.11, depth + 0.075], r * 0.088)
}

const nap = `
varying vec3 vRest;
float fleck(vec3 v) {
  vec3 t = fract(floor(v) * vec3(0.1031, 0.1030, 0.0973));
  t += dot(t, t.yzx + 33.33);
  return fract((t.x + t.y) * t.z) - 0.5;
}
`

// A coat of short pile. The grain is attached to each rigid piece, and
// gradually disappears when one pixel covers several fibres.
const felt = `
vec3 p = vRest;
float footprint = length(fwidth(p));
vec3 comb = vec3(p.x, p.y + p.x * p.x * 0.6, p.z);
float fibre = fleck(comb * vec3(200., 76., 170.)) * (1. - smoothstep(.003, .014, footprint));
fibre += .48 * fleck(comb * vec3(96., 39., 87.)) * (1. - smoothstep(.006, .023, footprint));
float edge = 1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.);
float rim = edge * edge * (0.25 + 0.75 * smoothstep(-1., 0.7, normal.y));
outgoingLight *= 1. + 0.32 * fibre;
outgoingLight += rim * (0.52 + 0.43 * fibre) * (vec3(.11, .073, .082) + sqrt(max(diffuseColor.rgb, vec3(0.))));
`

const facePaint = `
vec2 face = vec2(abs(p.x), p.y);
float front = smoothstep(.18, .29, p.z);
float eyes = length((face - vec2(.194, .043)) * vec2(1., .88));
float blush = length((face - vec2(.296, -.083)) * vec2(.83, 1.27));
float muzzle = length((face - vec2(.052, -.13)) * vec2(.88, 1.02));
float cheeks = (1. - smoothstep(.01, .126, blush)) * front;
outgoingLight = mix(outgoingLight, outgoingLight * vec3(1., .41, .47) + vec3(.32, .03, .02), cheeks);
float sockets = (1. - smoothstep(.064, .147, eyes)) * front;
float nose = (1. - smoothstep(.10, .22, muzzle)) * front * (1. - smoothstep(.395, .457, p.z));
outgoingLight *= 1. - vec3(.39, .53, .49) * max(sockets, nose);
outgoingLight *= mix(vec3(.67,.54,.67), vec3(1.), smoothstep(-.42,-.19,p.y));
`

const tailoring = `
float collar = smoothstep(.77, 1.09, p.y);
outgoingLight *= 1. - .45 * collar * (1. - smoothstep(.22, .39, abs(p.x)));
outgoingLight *= .58 + .42 * smoothstep(.31, .6, p.y);
`

export function velvet(mesh: T.Mesh<T.BufferGeometry, T.MeshPhongMaterial>, type: 'face' | 'cloth' | 'fur') {
  const m = mesh.material
  m.shininess = type === 'cloth' ? 42 : 13
  m.specular.setHex(type === 'cloth' ? 0x453747 : 0x241527)
  m.customProgramCacheKey = () => 'velvet-' + type
  m.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 vRest;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRest = position;')
    shader.fragmentShader =
      nap +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        felt +
          (type === 'face' ? facePaint : type === 'cloth' ? tailoring : '') +
          '\n#include <opaque_fragment>',
      )
  }
  return mesh
}
