import * as T from 'three'
import { asset } from '../assets.ts'
import { palette } from './panorama'

/**
 * Treat the painting as a distant sky rather than a nearby cylinder. The
 * camera samples a wider area than the stage, keeping the skyline level even
 * with a wide field of view. High angles dissolve into atmospheric colour.
 */
export function landscape(scene: T.Scene, id: string) {
  const view = new T.Vector4()
  const tint = new T.Color(palette(id)[2])
  const ready = { value: 0 }
  const image = new T.TextureLoader().load(
    asset('/worlds/' + id + '.webp'),
    () => {
      ready.value = 1
    },
    undefined,
    () => {
      ready.value = 0
    },
  )
  image.colorSpace = T.SRGBColorSpace
  image.wrapS = image.wrapT = T.MirroredRepeatWrapping
  const uniforms = {
    picture: { value: image },
    view: { value: view },
    haze: { value: tint },
    ready,
    veil: { value: 0 },
    edge: { value: 0 },
  }
  const sky = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      depthWrite: false,
      depthTest: false,
      vertexShader: `
      varying vec2 coord;
      void main() {
        coord = uv;
        gl_Position = vec4(position.xy, 0.99999, 1.0);
      }
    `,
      fragmentShader: `
      uniform sampler2D picture;
      uniform vec4 view;
      uniform vec3 haze;
      uniform float ready, veil, edge;
      varying vec2 coord;
      void main() {
        vec2 st = coord * view.zw + view.xy;
        // The distant clearing goes gently out of focus behind the players.
        // Sample mip levels instead of a second full-frame postprocessing pass.
        float depth = smoothstep(.16, .6, coord.y) * (1.-smoothstep(.59,.82,coord.y));
        vec3 art = texture2D(picture, st, 1.8*depth).rgb;
        art = mix(art, haze, .4 * depth);
        float falloff = smoothstep(0., .22, st.y);
        float ground = smoothstep(edge-.13,edge+.28,coord.y);
        float contrast = (1.-veil)*ready*falloff*ground;
        gl_FragColor = vec4(mix(haze, art, contrast),1.);
        #include <colorspace_fragment>
      }
    `,
    }),
  )
  sky.frustumCulled = false
  sky.renderOrder = -10
  scene.add(sky)
  return function compose(aspect: number, yaw: number, pitch: number, zoom: number, intro: number) {
    const sourceRatio = image.image ? image.image.width / image.image.height : 16 / 9
    const width = Math.min(1, aspect / sourceRatio) * T.MathUtils.clamp(0.962 + 0.067 * (zoom - 1), 0.87, 1)
    const height = (width * sourceRatio) / aspect
    const top = 0.56 - height * (0.37 + 0.18 * intro)
    view.set(
      0.5 * (1 - width) + yaw / Math.PI + 0.035 * intro,
      1 - height - top - 0.12 * (pitch - 0.16),
      width,
      height,
    )
    uniforms.veil.value = T.MathUtils.smoothstep(pitch, 0.34, 1.16)
    uniforms.edge.value = 0.195 - 0.34 * intro
  }
}
