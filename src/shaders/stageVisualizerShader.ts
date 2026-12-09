import * as THREE from 'three';

export const stageLedVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const stageLedFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uFailure;
  uniform float uDimmed;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;

    if (uDimmed > 0.5) {
      gl_FragColor = vec4(0.03, 0.05, 0.1, 1.0);
      return;
    }

    if (uFailure > 0.5) {
      float scan = sin(uv.y * 60.0 + uTime * 18.0) * 0.5 + 0.5;
      float flicker = step(0.35, fract(sin(uTime * 23.0) * 43758.5453));
      vec3 redAlert = mix(vec3(0.35, 0.02, 0.04), vec3(0.95, 0.15, 0.15), scan * flicker);
      gl_FragColor = vec4(redAlert, 1.0);
      return;
    }

    // Futuristic cyan + violet audio-reactive wave pattern
    float wave1 = sin(uv.x * 12.0 + uTime * 2.8) * 0.5 + 0.5;
    float wave2 = cos(uv.y * 8.0 - uTime * 2.1) * 0.5 + 0.5;
    float grid = smoothstep(0.92, 0.98, sin(uv.x * 40.0) * 0.5 + 0.5) * 0.25;

    vec3 cyan = vec3(0.02, 0.85, 0.98);
    vec3 violet = vec3(0.55, 0.25, 0.98);
    vec3 deep = vec3(0.04, 0.07, 0.18);

    vec3 col = mix(deep, cyan, wave1 * 0.65);
    col = mix(col, violet, wave2 * 0.55);
    col += vec3(0.2, 0.9, 1.0) * grid;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createStageLedMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: stageLedVertexShader,
    fragmentShader: stageLedFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uFailure: { value: 0 },
      uDimmed: { value: 0 },
    },
  });
}
