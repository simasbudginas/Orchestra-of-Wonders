import type { MeshPhongMaterial } from 'three'

// One finish index per vertex keeps all the moving parts batched. The grain
// lives in instrument space, while reflected light moves with the viewer.
export function polish(material: MeshPhongMaterial) {
  material.customProgramCacheKey = () => 'instrument-polish'
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'attribute float surfaceKind; varying vec4 vSurface;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n vSurface = vec4(position, surfaceKind);',
      )
    shader.fragmentShader =
      'varying vec4 vSurface;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        vec3 p = vSurface.xyz;
        vec3 reflection = reflect(-normalize(vViewPosition), normal);
        float glancing = pow(1.0 - clamp(dot(normalize(vViewPosition), normal),0.,1.), 3.);
        // Soft light from the vaulted roof and two narrow side lights.
        float roof = smoothstep(.44, .73, reflection.y);
        float strip = 1. - smoothstep(.015,.15,abs(abs(reflection.x+.16*reflection.y)-.56));
        if (vSurface.w > 1.5) {
          vec3 metal = mix(diffuseColor.rgb, vec3(1.,.92,.8),.33);
          outgoingLight = outgoingLight * (.54 + .23*roof)
            + metal*(.06 + .84*strip + .32*roof + .47*glancing);
        } else if (vSurface.w > .5) {
          float width = length(fwidth(p));
          float burl = p.x + .012*sin(p.y*10.) + .009*sin(p.x*24.+p.y*6.);
          float flame = sin(116.*p.y + 2.8*sin(burl*26.) + 3.*burl);
          float lines = sin(457.*burl + 1.9*sin(burl*94.)) + .38*sin(715.*burl);
          float shade = 1. + .11 * flame * (1.-smoothstep(.007,.03,width))
            + .12 * lines * (1.-smoothstep(.002,.009,width));
          outgoingLight *= shade;
          outgoingLight += vec3(.98,.66,.28) * (.11*strip + .065*roof + .21*glancing);
        }
        #include <opaque_fragment>
      `,
      )
  }
}
