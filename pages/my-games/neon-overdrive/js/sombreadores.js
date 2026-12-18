export const MAX_LIGHTS = 8;
export const MAX_ANIMATIONS = 15;
export const BLOOM_LEVELS = 4;

const NOISE = `
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}`;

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
uniform vec3 uSkyHigh;
uniform vec3 uSkyHorizon;
uniform float uTime;
uniform float uMotion;
uniform int uLightCount;
uniform vec4 uLightPosition[${MAX_LIGHTS}];
uniform vec3 uLightColor[${MAX_LIGHTS}];
uniform float uMirror;
uniform float uClip;
uniform sampler2D uReflection;
uniform vec2 uViewport;
uniform float uReflect;
uniform float uRain;
uniform vec4 uGlowPosition;
uniform vec3 uGlowColor;
uniform vec4 uHeadPosition;
uniform vec3 uHeadDirection;
uniform vec3 uHeadColor;
uniform vec4 uShadow;
uniform vec4 uShadowAxis;
uniform float uBrake;
out vec4 outColor;
${NOISE}

float windows(vec3 normal) {
  if (abs(normal.y) > 0.5 || vPosition.y < 4.6) return 0.0;
  bool sideways = abs(normal.x) > 0.5;
  vec2 uv = vec2(sideways ? vPosition.z : vPosition.x, vPosition.y - 4.6) / vec2(3.1, 3.5);
  vec2 cell = floor(uv);
  vec2 f = fract(uv);
  float plane = floor((sideways ? vPosition.x : vPosition.z) * 0.5);
  float seed = hash(cell + vec2(plane * 1.73, plane * 0.37));
  float lit = step(0.56, seed);
  float flip = step(0.992, hash(cell * 1.31 + floor(uTime * 0.05 + seed * 17.0))) * uMotion;
  lit = mix(lit, 1.0 - lit, flip);
  vec2 box = smoothstep(vec2(0.12, 0.18), vec2(0.2, 0.26), f) * (1.0 - smoothstep(vec2(0.8, 0.74), vec2(0.88, 0.82), f));
  vec2 width = fwidth(uv);
  float blend = clamp(max(width.x, width.y) * 2.5 - 0.4, 0.0, 1.0);
  float tone = 0.45 + 0.55 * hash(cell * 3.7 + plane);
  return lit * mix(box.x * box.y, 0.36, blend) * tone;
}

float effect(vec3 normal) {
  if (vEffect == 1) return 0.75 + 0.35 * sin(uTime * 2.6) * uMotion;
  if (vEffect == 2) {
    vec3 cell = floor(vPosition * 8.83 + vec3(0.317, 0.171, 0.433));
    float seed = hash(cell.xy + cell.z * 3.7);
    float beat = hash(vec2(floor(uTime * (2.0 + seed * 5.0)), seed * 31.0));
    return mix(1.0, beat > 0.22 ? 1.0 : 0.25, uMotion);
  }
  if (vEffect == 3) {
    float lines = 0.86 + 0.14 * sin(vPosition.y * 60.0);
    float sweep = smoothstep(0.1, 0.0, abs(fract(vPosition.y * 0.12 + uTime * 0.16 * uMotion) - 0.5) - 0.02);
    return lines + sweep * 0.45;
  }
  if (vEffect == 4) {
    float along = fract((vPosition.x + vPosition.y + vPosition.z) * 0.16 - uTime * 0.45 * uMotion);
    return 0.3 + 1.3 * smoothstep(0.75, 1.0, along);
  }
  if (vEffect == 5) return windows(normal);
  if (vEffect == 7) return 0.3 + 0.9 * uBrake;
  return 1.0;
}

float highlight(float nh, float roughness) {
  float a = roughness * roughness;
  float k = nh * nh * (a * a - 1.0) + 1.0;
  return a * a / (4.0 * k * k);
}

vec3 environment(vec3 direction) {
  float height = direction.y;
  vec3 sky = mix(uSkyHorizon * 1.8, uSkyHigh, smoothstep(-0.05, 0.6, height));
  float around = atan(direction.z, direction.x);
  float band = smoothstep(0.22, 0.0, abs(height - 0.06)) * (0.5 + 0.5 * sin(around * 9.0 + 1.3));
  vec3 neon = mix(vec3(0.05, 0.85, 1.0), vec3(1.0, 0.16, 0.45), 0.5 + 0.5 * sin(around * 4.0));
  return sky + neon * band * 0.4;
}

void main() {
  if (vPosition.y < uClip) discard;

  vec3 normal = normalize((gl_FrontFacing == (uMirror > 0.0)) ? vNormal : -vNormal);
  vec3 toEye = uEye - vPosition;
  float distanceToEye = length(toEye);
  toEye /= distanceToEye;

  vec3 albedo = vAlbedo.rgb;
  float roughness = clamp(vAlbedo.a, 0.05, 1.0);
  float metallic = vEmissive.a;
  float wet = 0.0;

  if (vEffect == 6 && normal.y > 0.5) {
    if (roughness > 0.3) {
      float puddle = smoothstep(0.48, 0.7, noise(vPosition.xz * 0.09) * 0.7 + noise(vPosition.xz * 0.37) * 0.3);
      wet = mix(0.32, 0.9, puddle) * uRain;
      roughness = mix(roughness, 0.06, wet);
      albedo *= 1.0 - 0.5 * wet;
    } else {
      wet = 0.6;
    }
  }

  vec3 light = mix(uAmbient * (0.65 + 0.35 * normal.y), vLight + uAmbient * 0.12, vBaked);
  vec3 reflectance = mix(vec3(0.04), albedo, metallic);
  float ndv = max(dot(normal, toEye), 0.0);
  float fresnel = pow(1.0 - ndv, 5.0) * (1.0 - roughness);
  vec3 color = albedo * light * (1.0 - 0.6 * metallic);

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

  vec3 toGlow = uGlowPosition.xyz - vPosition;
  float glowRange = length(toGlow);
  float glow = clamp(1.0 - glowRange / uGlowPosition.w, 0.0, 1.0);
  glow *= glow * (0.3 + 0.7 * max(dot(normal, toGlow / max(glowRange, 0.01)), 0.0));
  color += uGlowColor * glow * (albedo + 0.05 + wet * 0.3);

  vec3 toHead = uHeadPosition.xyz - vPosition;
  float headRange = length(toHead);
  vec3 headDirection = toHead / max(headRange, 0.01);
  float cone = smoothstep(0.84, 0.96, dot(-headDirection, uHeadDirection));
  float reach = clamp(1.0 - headRange / uHeadPosition.w, 0.0, 1.0);
  float lambert = max(dot(normal, headDirection), 0.0);
  float headShine = highlight(max(dot(normal, normalize(headDirection + toEye)), 0.0), roughness);
  color += uHeadColor * cone * reach * reach * lambert * ((albedo + 0.03) * 3.0 + min(headShine, 6.0) * (reflectance + fresnel));

  if (uShadow.w > 0.0 && normal.y > 0.5 && abs(vPosition.y - uShadow.z) < 0.7) {
    vec2 offset = vPosition.xz - uShadow.xy;
    vec2 local = vec2(dot(offset, uShadowAxis.xy), dot(offset, vec2(-uShadowAxis.y, uShadowAxis.x)));
    vec2 outside = abs(local) - uShadowAxis.zw;
    color *= 1.0 - uShadow.w * (1.0 - smoothstep(-0.6, 0.7, max(outside.x, outside.y)));
  }

  if (roughness < 0.45 && vEffect != 6) {
    color += environment(reflect(-toEye, normal)) * (reflectance + fresnel) * (1.0 - roughness / 0.45);
  }

  float mirrorGlow = 0.0;
  if (wet > 0.0 && uReflect > 0.0) {
    vec2 uv = gl_FragCoord.xy / uViewport;
    vec2 ripple = vec2(noise(vPosition.xz * 2.3 + uTime * 1.7), noise(vPosition.zx * 2.1 - uTime * 1.3)) - 0.5;
    uv += ripple * 0.008 * uMotion * (vAlbedo.a > 0.3 ? uRain : 0.15);
    vec4 mirror = texture(uReflection, uv);
    vec3 reflected = -log(1.0 - min(pow(mirror.rgb, vec3(2.2)), vec3(0.96))) / 1.5;
    float amount = wet * (0.35 + 0.65 * pow(1.0 - ndv, 2.0)) * uReflect;
    color = color * (1.0 - 0.4 * amount) + reflected * amount;
    mirrorGlow = mirror.a * amount;
  }

  vec3 emissive = vEmissive.rgb * effect(normal);
  color += emissive;

  float fog = 1.0 - exp(-distanceToEye * uFogDensity);
  color = mix(color, uFogColor, fog);

  float peak = max(emissive.r, max(emissive.g, emissive.b));
  color = 1.0 - exp(-color * 1.5);
  outColor = vec4(pow(color, vec3(1.0 / 2.2)), max(smoothstep(0.25, 1.3, peak), mirrorGlow) * (1.0 - fog * 0.75));
}`;

export const SCREEN_VERTEX = `#version 300 es
out vec2 vUv;

void main() {
  vUv = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(vUv * 2.0 - 1.0, 0.0, 1.0);
}`;

export const SKY_VERTEX = `#version 300 es
out vec2 vUv;

void main() {
  vUv = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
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
uniform float uMirror;
uniform float uTime;
out vec4 outColor;
${NOISE}

void main() {
  vec2 p = (vUv * 2.0 - 1.0) * uTangent;
  vec3 direction = normalize(uForward + uRight * p.x + uUp * p.y);
  direction.y *= uMirror;
  float height = direction.y;
  vec3 color = mix(uHorizon, uHigh, smoothstep(-0.02, 0.5, height));

  if (height > 0.0) {
    vec2 q = direction.xz / (height + 0.12) * 0.6 + vec2(uTime * 0.004, uTime * 0.002);
    float clouds = noise(q * 2.0) * 0.6 + noise(q * 5.3) * 0.4;
    color += uHorizon * 0.9 * smoothstep(0.45, 0.85, clouds) * smoothstep(0.6, 0.05, height);
  }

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
uniform float uFollow;
uniform vec3 uShelterMin;
uniform vec3 uShelterMax;
out float vAcross;
out float vAlong;
out float vFade;

float hash(float n) {
  return fract(sin(n) * 43758.5453);
}

bool sheltered(vec3 point) {
  return all(greaterThan(point, uShelterMin)) && all(lessThan(point, uShelterMax));
}

void main() {
  float id = float(gl_InstanceID);
  vec3 seed = vec3(hash(id * 12.71 + 1.0), hash(id * 7.13 + 2.0), hash(id * 3.97 + 3.0));
  vec3 base = uFollow > 0.5 ? uEye - uSize * 0.5 : uOrigin;
  vec3 travel = seed * uSize + uVelocity * uTime * (0.8 + 0.4 * seed.x);
  vec3 center = base + mod(travel - base, uSize);
  vec3 direction = normalize(uVelocity);
  vec3 reach = direction * uShape.x * 0.5;
  if (sheltered(center - reach) || sheltered(center + reach)) {
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
    return;
  }
  vec3 edge = abs(center - base - uSize * 0.5) / uSize;
  vFade = uFollow > 0.5 ? 1.0 - smoothstep(0.3, 0.5, max(edge.x, max(edge.y, edge.z))) : 1.0;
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
in float vFade;
uniform vec3 uColor;
out vec4 outColor;

void main() {
  float shape = (1.0 - abs(vAcross)) * vAlong * vFade;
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
uniform float uSpeed;
out vec4 outColor;

float noise(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

vec3 scene(vec2 uv, vec2 shift) {
  return vec3(texture(uScene, uv - shift).r, texture(uScene, uv).g, texture(uScene, uv + shift).b);
}

void main() {
  vec2 uv = vUv;
  vec2 centered = uv - 0.5;
  float edge = dot(centered, centered);
  float speed = uSpeed * uMotion;
  vec2 shift = centered * edge * (0.012 + 0.03 * speed);
  vec3 color = scene(uv, shift);

  if (speed > 0.02) {
    vec2 pull = centered * speed * 0.03;
    color = (color + scene(uv - pull, shift) + scene(uv - pull * 2.0, shift)) / 3.0;
  }

  color += texture(uBloom[0], uv).rgb * 0.25 + texture(uBloom[1], uv).rgb * 0.3
    + texture(uBloom[2], uv).rgb * 0.35 + texture(uBloom[3], uv).rgb * 0.45;

  float line = 0.94 + 0.06 * cos(gl_FragCoord.y * 6.2831853 / max(3.0, floor(uResolution.y / 300.0)));
  float grain = (noise(gl_FragCoord.xy + fract(uTime * uMotion) * 91.0) - 0.5) * 0.022;
  color = color * line * (1.0 - edge * (0.85 + 0.5 * speed)) + grain;
  outColor = vec4(color * (1.0 - uFade), 1.0);
}`;
