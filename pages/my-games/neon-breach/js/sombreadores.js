export const MAX_LIGHTS = 8;
export const MAX_ANIMATIONS = 15;
export const BLOOM_LEVELS = 4;

export const SCENE_VERTEX = `#version 300 es
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec4 aNormal;
layout(location = 2) in vec4 aLight;
layout(location = 3) in vec4 aAlbedo;
layout(location = 4) in vec4 aEmissive;
uniform mat4 uModel;
uniform mat4 uViewProjection;
uniform float uTime;
uniform float uMotion;
uniform vec4 uAnimCenter[${MAX_ANIMATIONS}];
uniform vec4 uAnimAxis[${MAX_ANIMATIONS}];
out vec3 vPosition;
out vec3 vNormal;
out vec3 vLight;
flat out float vBaked;
flat out vec4 vAlbedo;
flat out vec4 vEmissive;
flat out int vEffect;

vec3 turn(vec3 v, vec3 axis, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
}

void main() {
  int code = int(aNormal.w * 127.0 + 0.5);
  int animation = (code >> 3) - 1;
  vec3 position = aPosition;
  vec3 normal = aNormal.xyz;

  if (animation >= 0) {
    vec4 center = uAnimCenter[animation];
    vec4 axis = uAnimAxis[animation];
    float angle = uTime * center.w * uMotion;
    position = center.xyz + turn(position - center.xyz, axis.xyz, angle);
    normal = turn(normal, axis.xyz, angle);
    position.y += axis.w * sin(uTime * 1.3 + float(animation) * 1.7) * uMotion;
  }

  vec4 world = uModel * vec4(position, 1.0);
  vPosition = world.xyz;
  vNormal = mat3(uModel) * normal;
  vLight = aLight.rgb * aLight.rgb * 4.0;
  vBaked = aLight.a;
  vAlbedo = vec4(aAlbedo.rgb * aAlbedo.rgb, aAlbedo.a);
  vEmissive = vec4(aEmissive.rgb * aEmissive.rgb * 4.0, aEmissive.a);
  vEffect = code & 7;
  gl_Position = uViewProjection * world;
}`;

export const SCENE_FRAGMENT = `#version 300 es
precision highp float;
in vec3 vPosition;
in vec3 vNormal;
in vec3 vLight;
flat in float vBaked;
flat in vec4 vAlbedo;
flat in vec4 vEmissive;
flat in int vEffect;
uniform vec3 uEye;
uniform vec3 uAmbient;
uniform vec3 uFogColor;
uniform float uFogDensity;
uniform float uTime;
uniform float uMotion;
uniform int uLightCount;
uniform vec4 uLightPosition[${MAX_LIGHTS}];
uniform vec3 uLightColor[${MAX_LIGHTS}];
uniform vec4 uFlashPosition;
uniform vec3 uFlashColor;
out vec4 outColor;

float hash(float n) {
  return fract(sin(n * 91.345) * 47453.5453);
}

float effect() {
  if (vEffect == 1) return 0.75 + 0.35 * sin(uTime * 2.6) * uMotion;
  if (vEffect == 2) {
    vec3 cell = floor(vPosition * 8.83 + vec3(0.317, 0.171, 0.433));
    float seed = hash(dot(cell, vec3(1.0, 7.3, 3.7)));
    float beat = hash(floor(uTime * (2.0 + seed * 5.0)) + seed * 31.0);
    return mix(1.0, beat > 0.22 ? 1.0 : 0.25, uMotion);
  }
  if (vEffect == 3) {
    float lines = 0.86 + 0.14 * sin(vPosition.y * 900.0);
    float sweep = smoothstep(0.1, 0.0, abs(fract(vPosition.y * 0.9 + uTime * 0.16 * uMotion) - 0.5) - 0.02);
    return lines + sweep * 0.45;
  }
  if (vEffect == 4) {
    float along = fract((vPosition.x + vPosition.y + vPosition.z) * 0.16 - uTime * 0.45 * uMotion);
    return 0.3 + 1.3 * smoothstep(0.75, 1.0, along);
  }
  return 1.0;
}

float highlight(float nh, float roughness) {
  float a = roughness * roughness;
  float k = nh * nh * (a * a - 1.0) + 1.0;
  return a * a / (4.0 * k * k);
}

void main() {
  vec3 normal = normalize(gl_FrontFacing ? vNormal : -vNormal);
  vec3 toEye = uEye - vPosition;
  float distanceToEye = length(toEye);
  toEye /= distanceToEye;

  float roughness = clamp(vAlbedo.a, 0.16, 1.0);
  float metallic = vEmissive.a;
  vec3 light = mix(uAmbient * (0.65 + 0.35 * normal.y), vLight + uAmbient * 0.12, vBaked);
  vec3 reflectance = mix(vec3(0.05), vAlbedo.rgb, metallic);
  float fresnel = pow(1.0 - max(dot(normal, toEye), 0.0), 5.0) * (1.0 - roughness);
  vec3 color = vAlbedo.rgb * light * (1.0 - 0.6 * metallic);

  for (int i = 0; i < uLightCount; i++) {
    vec3 toLight = uLightPosition[i].xyz - vPosition;
    float range = length(toLight);
    float fade = clamp(1.0 - range / uLightPosition[i].w, 0.0, 1.0);
    if (fade <= 0.0) continue;
    toLight /= range;
    float lit = max(dot(normal, toLight), 0.0);
    float shine = highlight(max(dot(normal, normalize(toLight + toEye)), 0.0), roughness);
    color += uLightColor[i] * fade * fade * lit * min(shine, 9.0) * (reflectance + fresnel * 0.6);
  }

  vec3 toFlash = uFlashPosition.xyz - vPosition;
  float flashRange = length(toFlash);
  float flash = max(dot(normal, toFlash / max(flashRange, 0.01)), 0.0) * 0.8 + 0.2;
  color += (vAlbedo.rgb + 0.02) * uFlashColor * flash * uFlashPosition.w / (0.35 + flashRange * flashRange);

  vec3 emissive = vEmissive.rgb * effect();
  color += emissive;

  float fog = 1.0 - exp(-distanceToEye * uFogDensity);
  color = mix(color, uFogColor, fog);

  float peak = max(emissive.r, max(emissive.g, emissive.b));
  color = 1.0 - exp(-color * 1.5);
  outColor = vec4(pow(color, vec3(1.0 / 2.2)), smoothstep(0.25, 1.3, peak) * (1.0 - fog * 0.75));
}`;

export const SCREEN_VERTEX = `#version 300 es
out vec2 vUv;

void main() {
  vUv = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(vUv * 2.0 - 1.0, 0.0, 1.0);
}`;

export const SKY_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
uniform vec3 uRight;
uniform vec3 uUp;
uniform vec3 uForward;
uniform vec2 uTangent;
uniform vec3 uHigh;
uniform vec3 uHorizon;
out vec4 outColor;

float hash(vec3 p) {
  return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
}

void main() {
  vec2 p = (vUv * 2.0 - 1.0) * uTangent;
  vec3 direction = normalize(uForward + uRight * p.x + uUp * p.y);
  float height = direction.y;
  vec3 color = mix(uHorizon, uHigh, smoothstep(-0.02, 0.55, height));
  float star = step(0.9975, hash(floor(direction * 190.0))) * smoothstep(0.15, 0.5, height);
  color += vec3(0.5, 0.45, 0.8) * star;
  color = 1.0 - exp(-color * 1.5);
  outColor = vec4(pow(color, vec3(1.0 / 2.2)), 0.0);
}`;

export const PARTICLE_VERTEX = `#version 300 es
uniform mat4 uViewProjection;
uniform vec3 uEye;
uniform vec3 uOrigin;
uniform vec3 uSize;
uniform vec3 uVelocity;
uniform float uTime;
uniform vec2 uShape;
out float vAcross;
out float vAlong;

float hash(float n) {
  return fract(sin(n) * 43758.5453);
}

void main() {
  float id = float(gl_InstanceID);
  vec3 seed = vec3(hash(id * 12.71 + 1.0), hash(id * 7.13 + 2.0), hash(id * 3.97 + 3.0));
  vec3 center = uOrigin + mod(seed * uSize + uVelocity * uTime * (0.8 + 0.4 * seed.x), uSize);
  vec3 direction = normalize(uVelocity);
  vec3 side = normalize(cross(direction, uEye - center));
  vAcross = float(gl_VertexID & 1) * 2.0 - 1.0;
  vAlong = float(gl_VertexID >> 1);
  float width = max(uShape.y, distance(uEye, center) * 0.0009);
  vec3 position = center + direction * (vAlong - 0.5) * uShape.x + side * vAcross * width;
  gl_Position = uViewProjection * vec4(position, 1.0);
}`;

export const PARTICLE_FRAGMENT = `#version 300 es
precision highp float;
in float vAcross;
in float vAlong;
uniform vec3 uColor;
out vec4 outColor;

void main() {
  float shape = (1.0 - abs(vAcross)) * vAlong;
  outColor = vec4(uColor * shape * 0.5, 0.0);
}`;

export const SPRITE_VERTEX = `#version 300 es
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aCoordinate;
layout(location = 2) in vec4 aColor;
uniform mat4 uViewProjection;
out vec3 vCoordinate;
out vec4 vColor;

void main() {
  vCoordinate = aCoordinate;
  vColor = aColor;
  gl_Position = uViewProjection * vec4(aPosition, 1.0);
}`;

export const SPRITE_FRAGMENT = `#version 300 es
precision highp float;
in vec3 vCoordinate;
in vec4 vColor;
out vec4 outColor;

void main() {
  vec2 p = vCoordinate.xy;
  float shape;

  if (vCoordinate.z < 0.5) {
    shape = pow(max(1.0 - length(p), 0.0), 1.6);
  } else if (vCoordinate.z < 1.5) {
    float r = length(p);
    shape = smoothstep(0.16, 0.0, abs(r - 0.62)) + 0.9 * smoothstep(0.34, 0.0, r);
  } else if (vCoordinate.z < 2.5) {
    shape = pow(max(1.0 - abs(p.y), 0.0), 1.5);
  } else {
    float angle = atan(p.y, p.x);
    float ray = 0.45 + 0.55 * pow(abs(cos(angle * 3.0)), 5.0);
    shape = pow(max(1.0 - length(p) / ray, 0.0), 1.1) * 1.4;
  }

  vec3 color = mix(vColor.rgb, vec3(1.0), clamp(shape - 0.65, 0.0, 1.0)) * shape * vColor.a;
  outColor = vec4(color, shape * vColor.a * 0.8);
}`;

export const BRIGHT_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTexture;
out vec4 outColor;

void main() {
  vec4 color = texture(uTexture, vUv);
  outColor = vec4(color.rgb * color.rgb * min(color.a, 1.0), 1.0);
}`;

export const BLUR_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTexture;
uniform vec2 uStep;
out vec4 outColor;

void main() {
  vec3 color = texture(uTexture, vUv).rgb * 0.227027;
  color += (texture(uTexture, vUv + uStep * 1.384615).rgb + texture(uTexture, vUv - uStep * 1.384615).rgb) * 0.316216;
  color += (texture(uTexture, vUv + uStep * 3.230769).rgb + texture(uTexture, vUv - uStep * 3.230769).rgb) * 0.070270;
  outColor = vec4(color, 1.0);
}`;

export const FINAL_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uScene;
uniform sampler2D uBloom[${BLOOM_LEVELS}];
uniform vec2 uResolution;
uniform float uTime;
uniform float uMotion;
uniform float uFade;
uniform float uGlitch;
uniform vec3 uGlitchColor;
out vec4 outColor;

float noise(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec2 uv = vUv;
  float tick = floor(uTime * 24.0);

  if (uGlitch > 0.0) {
    float band = floor(uv.y * mix(10.0, 46.0, noise(vec2(tick, 7.0))));
    float jump = noise(vec2(band, tick));
    uv.x += (jump - 0.5) * 0.3 * uGlitch * step(1.0 - uGlitch * 0.75, jump);
    uv.y += (noise(vec2(tick, 3.0)) - 0.5) * 0.03 * uGlitch * uGlitch;
  }

  vec2 centered = uv - 0.5;
  float edge = dot(centered, centered);
  vec2 shift = centered * edge * 0.012 + vec2(0.025 * uGlitch * uGlitch, 0.0);
  vec3 color = vec3(
    texture(uScene, uv - shift).r,
    texture(uScene, uv).g,
    texture(uScene, uv + shift).b
  );

  color += texture(uBloom[0], uv).rgb * 0.25 + texture(uBloom[1], uv).rgb * 0.3
    + texture(uBloom[2], uv).rgb * 0.35 + texture(uBloom[3], uv).rgb * 0.45;

  if (uGlitch > 0.0) {
    vec2 block = floor(gl_FragCoord.xy / vec2(56.0, 14.0));
    float lit = noise(block + tick * 0.37);
    float scan = step(0.5, fract(gl_FragCoord.y / 4.0 + uTime * 5.0));
    color = mix(color, uGlitchColor * (0.7 + 0.6 * lit), step(1.0 - uGlitch * 0.5, lit) * 0.85);
    color = mix(color, uGlitchColor * (0.25 + 0.9 * lit) * (0.75 + 0.25 * scan), smoothstep(0.7, 1.0, uGlitch));
    color *= 1.0 - 0.3 * scan * uGlitch;
  }

  float line = 0.93 + 0.07 * cos(gl_FragCoord.y * 6.2831853 / max(3.0, floor(uResolution.y / 300.0)));
  float grain = (noise(gl_FragCoord.xy + fract(uTime * uMotion) * 91.0) - 0.5) * 0.022;
  color = color * line * (1.0 - edge * 0.85) + grain;
  outColor = vec4(color * (1.0 - uFade), 1.0);
}`;
