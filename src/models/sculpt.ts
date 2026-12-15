import { polish } from './finish'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export type P = [number, number, number]
export const ink = 0x221926,
  cream = 0xffefcf,
  gold = 0xffc246,
  light = 0xffea95,
  bronze = 0xad5018,
  copper = 0xbf632e,
  silver = 0xc3deed,
  porcelain = 0xfafaff
export const sides = [-1, 1]
export const tau = Math.PI * 2
export function vec(p: P) {
  return new T.Vector3(...p)
}
const sphere = new T.SphereGeometry(1, 16, 12)
const bead = new T.SphereGeometry(1, 9, 6)
const smallBead = new T.SphereGeometry(1, 6, 4)
const smallPipe = new T.CylinderGeometry(1, 1, 1, 6)
const box = new T.BoxGeometry()
const pipe = new T.CylinderGeometry(1, 1, 1, 10)
const up = new T.Vector3(0, 1, 0)
const varnished = new Set([0xe67325,0xb64c2c,0xa05132,0x854020,0x733018,0x762d17,0x664029,0xbb4c38,0xc9643c,0x954532,0xc2753e])
const shiny = new Set([gold, light, copper, silver, bronze])

/** Batch disconnected shapes into one indexed, vertex-coloured mesh per moving part. */
export class Sculpt {
  private finish?: number[]
  constructor(readonly low = false, instrument = false) {
    if (!low && instrument) this.finish = []
  }
  private xyz: number[] = []
  private faces: number[] = []
  private rgb: number[] = []
  private normal: number[] = []

  shape(g: T.BufferGeometry, color: number, pos: P, size: P = [1, 1, 1], rot: P | T.Quaternion = [0, 0, 0]) {
    const q = rot instanceof T.Quaternion ? rot : new T.Quaternion().setFromEuler(new T.Euler(...rot))
    const matrix = new T.Matrix4().compose(vec(pos), q, vec(size))
    const normal = new T.Matrix3().getNormalMatrix(matrix)
    const v = new T.Vector3(),
      c = new T.Color(color)
    const offset = this.xyz.length / 3,
      index = g.index
    const metal = shiny.has(color)
    const kind = metal ? 2 : varnished.has(color) ? 1 : 0
    for (let i = 0; i < g.attributes.position.count; i++) {
      v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(matrix)
      this.xyz.push(v.x, v.y, v.z)
      this.finish?.push(kind)
      v.fromBufferAttribute(g.attributes.normal, i).applyNormalMatrix(normal)
      this.normal.push(v.x, v.y, v.z)
      // Painted warm highlights and cool ambient shading survive diffuse lighting.
      const shade = 0.88 + v.y * 0.15
      const gloss = metal ? 0.34 * Math.pow(Math.sin(3.2 * v.x + 1.8 * v.y), 6) : 0
      this.rgb.push(
        c.r * shade + gloss,
        c.g * (0.95 * shade + 0.05) + gloss * 0.89,
        c.b * (0.85 * shade + 0.15) + gloss * 0.62,
      )
    }
    for (let i = 0, n = index ? index.count : g.attributes.position.count; i < n; i++) {
      this.faces.push(offset + (index ? index.getX(i) : i))
    }
  }

  ball(c: number, p: P, r: number | P, tilt = 0, fine = false) {
    const scale: P = typeof r === 'number' ? [r, r, r] : r
    const large = fine || Math.max(...scale) >= 0.13
    const geometry = this.low ? (large ? bead : smallBead) : large ? sphere : bead
    this.shape(geometry, c, p, scale, [0, 0, tilt])
  }
  block(c: number, p: P, size: P, round = 0, rot: P = [0, 0, 0]) {
    if (!round || this.low) this.shape(box, c, p, size, rot)
    else this.shape(new RoundedBoxGeometry(...size, 1, round), c, p, [1, 1, 1], rot)
  }
  rod(c: number, a: P, b: P, r: number, rEnd = r) {
    const v = vec(b).sub(vec(a))
    const length = v.length()
    const segments = this.low ? (r > 0.08 ? 14 : 7) : r > 0.08 ? 28 : 12
    const basic = this.low ? smallPipe : pipe
    this.shape(
      rEnd === r && r < 0.06 ? basic : new T.CylinderGeometry(rEnd / r, 1, 1, segments),
      c,
      vec(a).addScaledVector(v, 0.5).toArray(),
      [r, length, r],
      new T.Quaternion().setFromUnitVectors(up, v.normalize()),
    )
  }
  ring(c: number, p: P, r: number, w: number, rot: P = [Math.PI / 2, 0, 0]) {
    this.shape(new T.TorusGeometry(r, w, this.low ? 4 : 7, this.low ? 16 : 32), c, p, [1, 1, 1], rot)
  }
  curve(c: number, r: number, ...points: P[]) {
    const path = new T.CatmullRomCurve3(points.map(vec))
    this.shape(
      new T.TubeGeometry(path, points.length * (this.low ? 2 : 4), r, this.low ? 4 : 7),
      c,
      [0, 0, 0],
    )
  }
  build(name: string) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(this.normal, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.rgb, 3))
    g.setIndex(this.faces)
    const m = new T.Mesh(
      g,
      new T.MeshPhongMaterial({ vertexColors: true, shininess: 32, specular: 0x28202a }),
    )
    if (this.finish) {
      g.setAttribute('surfaceKind', new T.Uint8BufferAttribute(this.finish, 1))
      polish(m.material)
    }
    m.name = name
    m.castShadow = true
    m.receiveShadow = true
    return m
  }
}
