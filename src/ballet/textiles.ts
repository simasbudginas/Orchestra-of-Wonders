import * as T from 'three'

// One mipmapped swatch for all of the dancers. Project the fibres in local
// space so a turn carries the fabric with it. Mipmaps avoid sparkle at a distance.
function felt() {
  const size = 256
  const pixels = new Uint8Array(size * size)
  let seed = 552
  for (let i = 0; i < pixels.length; i++) {
    seed = Math.imul(seed, 1664525) + 1013904223
    pixels[i] = seed >>> 24
  }
  const map = new T.DataTexture(pixels, size, size, T.RedFormat)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}
const swatch = felt()

// A soft nap catches backlight at grazing angles. Satin has more sheen and
// less nap. The mask for the gilt thread follows the vertex colours.
export function fabric(material: T.MeshPhongMaterial, satin = false) {
  material.shininess = satin ? 47 : 20
  material.specular.setHex(satin ? 0x695161 : 0x281e28)
  material.map = swatch
  material.onBeforeCompile = (shader) => {
    shader.uniforms.satin = { value: satin ? 1 : 0 }
    shader.vertexShader =
      'varying vec3 textile;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
       textile = position;`,
      )
    shader.fragmentShader =
      `
      varying vec3 textile;
      uniform float satin;
    ` +
      shader.fragmentShader
        .replace('#include <map_fragment>', '')
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
       float nap = texture2D(map, textile.xy).r - .5;
       float fibre = texture2D(map, (textile.yx + textile.z * vec2(.52,-.72)) * .39).r - .5;
       float gilt = smoothstep(.18,.31,diffuseColor.g - diffuseColor.b) * smoothstep(.52,.9,diffuseColor.r);
       diffuseColor.rgb *= 1. + (.36 * nap + .155 * fibre) * (1. - .68 * max(satin, gilt));`,
        )
        .replace(
          '#include <lights_phong_fragment>',
          `#include <lights_phong_fragment>
       material.specularColor += gilt * vec3(.63,.39,.19);
       material.specularShininess += gilt * 58.;`,
        )
        .replace(
          '#include <opaque_fragment>',
          `float edge = 1. - abs(normal.z);
       vec3 rim = mix(vec3(1.,.51,.34), vec3(.59,.62,1.), smoothstep(.2,.82,normal.x));
       outgoingLight += rim * (edge * edge) * (.5 + .37 * nap + .44 * satin) *
                        (.18 + .82 * smoothstep(-.71,.42,normal.y));
       #include <opaque_fragment>`,
        )
  }
}
