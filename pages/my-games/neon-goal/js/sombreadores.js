export const PALETTES = 6;
export const LIGHTS = 4;
export const HITS = 4;
export const BLOOM_LEVELS = 4;

export const SCENE_VERTEX = `#version 300 es
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec4 aColor;
layout(location = 3) in float aKind;
layout(location = 4) in vec4 aRow0;
layout(location = 5) in vec4 aRow1;
layout(location = 6) in vec4 aRow2;
layout(location = 7) in vec4 aData;
uniform mat4 uViewProjection;
uniform vec3 uPrimary[${PALETTES}];
uniform vec3 uSecondary[${PALETTES}];
uniform vec3 uGlow[${PALETTES}];
uniform vec3 uSides[2];
uniform vec3 uBall;
uniform float uNet;
uniform float uTime;
uniform float uCheer;
uniform float uMirror;
out vec3 vWorld;
out vec3 vNormal;
out vec3 vLocal;
out vec4 vColor;
flat out int vKind;
flat out vec3 vRim;

void main() {
  vec4 local = vec4(aPosition, 1.0);
  vec3 world = vec3(dot(aRow0, local), dot(aRow1, local), dot(aRow2, local));
  vec3 normal = vec3(dot(aRow0.xyz, aNormal), dot(aRow1.xyz, aNormal), dot(aRow2.xyz, aNormal));
  int kind = int(aKind + 0.5);
  int team = int(aData.x + 0.5);

  world.y += max(0.0, sin(uTime * (5.0 + uCheer * 5.0) + aData.z)) * aData.w * (0.25 + uCheer);

  if (kind == 4) {
    vec3 away = world - uBall;

    world += normal * sign(dot(normal, vec3(sign(world.x), 1.0, sign(world.z)))) * uNet * 0.55 * exp(-dot(away, away) * 0.9);
  }

  vec3 side = world.x < 0.0 ? uSides[0] : uSides[1];

  vColor = aColor;
  if (kind == 3) vColor = vec4(side, 1.0);
  if (kind == 4) vColor = vec4(0.35 + side * 0.65, 1.0);
  if (kind == 9) vColor = vec4(side * aColor.rgb, aColor.a);
  if (kind == 6) vColor = vec4(uPrimary[team] * aColor.rgb * aData.y, 0.0);
  if (kind == 7) vColor = vec4(uSecondary[team] * aColor.rgb * aData.y, 0.0);
  if (kind == 8 || kind == 10) vColor = vec4(uGlow[team] * aColor.rgb, aColor.a * aData.y);
  vRim = aData.z < 0.0 || aData.w > 0.0 ? vec3(0.0) : uGlow[team];
  vKind = kind;
  vWorld = world;
  vNormal = normal;
  vLocal = aPosition;
  gl_Position = uViewProjection * vec4(world.x, world.y * uMirror, world.z, 1.0);
}`;

export const SCENE_FRAGMENT = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 vWorld;
in vec3 vNormal;
in vec3 vLocal;
in vec4 vColor;
flat in int vKind;
flat in vec3 vRim;
uniform vec3 uEye;
uniform vec3 uSun;
uniform mat4 uShadowMatrix;
uniform sampler2DShadow uShadow;
uniform sampler2D uReflection;
uniform sampler2D uText;
uniform vec2 uViewport;
uniform vec4 uLight[${LIGHTS}];
uniform vec3 uLightColor[${LIGHTS}];
uniform vec4 uHit[${HITS}];
uniform vec4 uPitch;
uniform vec3 uGoal;
uniform float uTime;
uniform float uMirror;
uniform float uCheer;
uniform vec3 uSides[2];
out vec4 outColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float edge(vec2 p) {
  vec2 q = abs(p) - uPitch.xy + uPitch.z;

  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uPitch.z;
}

float shadow(vec3 world, vec3 normal) {
  vec4 position = uShadowMatrix * vec4(world + normal * 0.05, 1.0);
  vec3 p = position.xyz * 0.5 + 0.5;

  if (any(lessThan(p, vec3(0.0))) || any(greaterThan(p, vec3(1.0)))) return 1.0;

  vec2 texel = 0.8 / vec2(textureSize(uShadow, 0));
  float lit = 0.0;

  for (int i = 0; i < 4; i += 1) {
    vec2 offset = vec2(i % 2 == 0 ? -1.0 : 1.0, i < 2 ? -1.0 : 1.0) * texel;

    lit += texture(uShadow, vec3(p.xy + offset, p.z - 0.0012));
  }

  return lit * 0.25;
}

vec3 light(vec3 albedo, vec3 normal, vec3 view, float gloss, float lit) {
  vec3 color = albedo * mix(vec3(0.09, 0.05, 0.16), vec3(0.2, 0.24, 0.38), normal.y * 0.5 + 0.5);
  vec3 middle = normalize(uSun + view);

  color += albedo * vec3(1.45, 1.55, 1.8) * max(0.0, dot(normal, uSun)) * lit;
  color += vec3(1.2, 1.3, 1.5) * pow(max(0.0, dot(normal, middle)), 48.0) * gloss * lit;
  color += albedo * vec3(0.55, 0.12, 0.65) * max(0.0, dot(normal, normalize(vec3(-0.3, 0.35, -0.9))));

  for (int i = 0; i < ${LIGHTS}; i += 1) {
    vec3 away = uLight[i].xyz - vWorld;
    float size = length(away);
    float reach = max(0.0, 1.0 - size / uLight[i].w);

    color += albedo * uLightColor[i] * reach * reach * (0.25 + 0.75 * max(0.0, dot(normal, away / max(size, 0.01))));
  }

  return color;
}

float stroke(float distance, float width, float soft) {
  return 1.0 - smoothstep(width - soft, width + soft, abs(distance));
}

vec3 floorColor(vec3 normal, vec3 view) {
  vec2 p = vWorld.xz;
  float border = edge(p);
  float soft = max(0.012, length(fwidth(p)) * 0.6);

  if (border > 0.35) {
    float ring = exp(-(border - 0.35) * 1.4);

    return vec3(0.006, 0.005, 0.016) + mix(uSides[0], uSides[1], smoothstep(-6.0, 6.0, p.x)) * ring * 0.05;
  }

  vec3 side = mix(uSides[0], uSides[1], smoothstep(-5.0, 5.0, p.x));
  float band = step(0.5, fract((p.x + 21.0) / 6.0));
  vec3 albedo = mix(vec3(0.0065, 0.008, 0.024), vec3(0.013, 0.016, 0.042), band);

  vec2 hexSize = vec2(1.0, 1.7320508) * 1.1;
  vec2 a = mod(p, hexSize) - hexSize * 0.5;
  vec2 b = mod(p - hexSize * 0.5, hexSize) - hexSize * 0.5;
  vec2 cell = dot(a, a) < dot(b, b) ? a : b;
  vec2 q = abs(cell);
  float hex = hexSize.x * 0.5 - max(q.x, dot(q, vec2(0.5, 0.8660254)));
  float grid = 1.0 - smoothstep(0.0, 0.02 + soft, hex);
  float cellNoise = hash(floor((p - cell) * 4.0 + 0.5));

  albedo *= 0.85 + cellNoise * 0.3;

  float lines = min(abs(border + 0.55), abs(p.x));
  float circle = abs(length(p) - 3.2);

  lines = min(lines, circle);
  lines = min(lines, max(0.0, length(p) - 0.16));

  vec2 fromGoal = vec2(uPitch.x - 0.55 - abs(p.x), max(0.0, abs(p.y) - uGoal.x));

  if (border < -0.55) {
    lines = min(lines, abs(length(fromGoal) - 4.6));
    lines = min(lines, max(0.0, length(vec2(fromGoal.x - 6.6, p.y)) - 0.13));
  }

  float core = stroke(lines, 0.055, soft);
  float halo = exp(-lines * 5.5);
  float lit = shadow(vWorld, normal);
  vec3 color = light(albedo, normal, view, 0.05, lit);

  color += side * grid * 0.022;
  color += (side * 1.15 + 0.12) * core * (0.55 + 0.45 * lit) + side * halo * 0.05;

  float facing = 1.0 - max(0.0, view.y);
  vec2 screen = gl_FragCoord.xy / uViewport;
  vec3 mirrored = vec3(0.0);

  for (int i = 0; i < 5; i += 1) {
    vec2 offset = vec2(i % 2 == 0 ? 0.0009 : -0.0009, (float(i) - 2.0) * 0.0035);

    mirrored += min(texture(uReflection, screen + offset).rgb, vec3(2.0)) * 0.2;
  }

  return color + mirrored * (0.16 + 0.6 * pow(facing, 3.0)) * uPitch.w;
}

vec3 boardColor() {
  float side = smoothstep(-8.0, 8.0, vColor.z);
  vec3 tint = mix(uSides[0], uSides[1], side);
  vec2 uv = vec2(vColor.x + uTime * 0.018, 1.0 - vColor.y);
  float text = texture(uText, uv).a;
  vec2 dots = abs(fract(vec2(vColor.x * 480.0, vColor.y * 19.0)) - 0.5);
  float led = smoothstep(0.55, 0.3, max(dots.x, dots.y));
  float detail = clamp(1.0 - fwidth(vColor.y * 19.0) * 1.2, 0.0, 1.0);

  led = mix(0.75, led, detail);

  float wave = 0.5 + 0.5 * sin(vColor.x * 40.0 - uTime * 2.0);

  return tint * (0.045 + 0.05 * wave + uCheer * 0.35 * (0.5 + 0.5 * sin(vColor.x * 90.0 - uTime * 16.0))) * led
    + (tint * 0.7 + 0.35) * text * led * 1.5;
}

vec4 glassColor() {
  float along = abs(vNormal.z) > 0.7 ? vWorld.x : vWorld.z;
  vec2 p = vec2(along, vWorld.y);
  vec2 hexSize = vec2(1.0, 1.7320508) * 0.7;
  vec2 a = mod(p, hexSize) - hexSize * 0.5;
  vec2 b = mod(p - hexSize * 0.5, hexSize) - hexSize * 0.5;
  vec2 q = abs(dot(a, a) < dot(b, b) ? a : b);
  float hex = hexSize.x * 0.5 - max(q.x, dot(q, vec2(0.5, 0.8660254)));
  float grid = 1.0 - smoothstep(0.0, 0.03, hex);
  float height = vWorld.y / uGoal.z;
  float base = 0.012 + 0.03 * smoothstep(0.75, 1.0, height) + grid * 0.018;
  float flash = 0.0;

  for (int i = 0; i < ${HITS}; i += 1) {
    float age = uHit[i].w;
    float size = distance(vWorld, uHit[i].xyz);
    float ring = exp(-pow((size - age * 9.0) * 1.6, 2.0));

    flash += (ring + exp(-size * 1.4) * 1.5) * max(0.0, 1.0 - age * 1.7) * step(age, 0.6);
  }

  return vec4(vColor.rgb * (base + flash * (0.1 + grid * 1.4)), 1.0);
}

vec4 netColor() {
  vec3 n = abs(vNormal);
  vec2 p = n.x > 0.5 ? vWorld.zy : n.y > 0.5 ? vWorld.xz : vWorld.xy;
  vec2 cell = abs(fract(p / 0.19) - 0.5);
  vec2 soft = fwidth(p / 0.19);
  vec2 thread = smoothstep(vec2(0.44) - soft, vec2(0.47) + soft, cell) * clamp(0.35 / max(soft, vec2(0.001)), 0.15, 1.0);

  return vec4(vColor.rgb * max(thread.x, thread.y) * 0.4, 1.0);
}

vec4 hologramColor(vec3 normal, vec3 view) {
  float rim = pow(1.0 - abs(dot(normal, view)), 1.6);
  float soft = clamp(fwidth(vWorld.y) * 9.0, 0.0, 1.0);
  float line = mix(0.55 + 0.45 * sin(vWorld.y * 58.0 - uTime * 5.0), 0.6, soft);
  float sweep = exp(-pow((fract(vWorld.y * 0.4 - uTime * 0.35) - 0.5) * 9.0, 2.0));

  return vec4(mix(vColor.rgb, vec3(0.75, 0.8, 1.0), rim * 0.3) * vColor.a * (0.1 + rim * 0.85) * (0.45 + line * 0.8 + sweep * 0.7), 1.0);
}

vec3 ballColor(vec3 normal, vec3 view, float lit) {
  vec3 p = normalize(vLocal);
  vec3 q = abs(p);
  const float a = 0.5257311;
  const float b = 0.8506508;
  float near = max(max(q.x * a + q.y * b, q.y * a + q.z * b), q.z * a + q.x * b);
  float spot = smoothstep(0.925, 0.935, near);
  float seam = 1.0 - smoothstep(0.0, 0.016, abs(near - 0.925));
  vec3 color = light(mix(vec3(0.92), vec3(0.03, 0.03, 0.08), spot), normal, view, 0.8, lit);

  return color + vec3(0.22, 0.24, 0.3) * (1.0 - spot) + vec3(0.1, 0.9, 1.0) * seam * 1.6;
}

void main() {
  if (uMirror < 0.0 && vWorld.y < 0.02) discard;

  vec3 view = normalize(uEye - vWorld);
  vec3 normal = normalize(vNormal);

  if (dot(normal, view) < 0.0) normal = -normal;

  if (vKind == 3) {
    outColor = glassColor();
    return;
  }

  if (vKind == 4) {
    outColor = netColor();
    return;
  }

  if (vKind == 10) {
    outColor = hologramColor(normal, view);
    return;
  }

  vec3 color;

  if (vKind == 1) {
    color = floorColor(vec3(0.0, 1.0, 0.0), view);
  } else if (vKind == 2) {
    color = boardColor();
  } else {
    float lit = shadow(vWorld, normal);

    if (vKind == 5) {
      color = ballColor(normal, view, lit);
    } else if (vColor.a > 0.0) {
      color = vColor.rgb * vColor.a + vec3(0.12) * vColor.a * vColor.rgb;
    } else {
      color = light(vColor.rgb, normal, view, vKind == 6 ? 0.55 : 0.3, lit);
      if (vKind > 5 || dot(vRim, vec3(1.0)) > 0.0) color += vRim * pow(1.0 - max(0.0, dot(normal, view)), 3.0) * 0.55;
    }
  }

  float far = smoothstep(26.0, 62.0, distance(vWorld, uEye));

  outColor = vec4(mix(color, vec3(0.03, 0.008, 0.07), far * 0.65), 1.0);
}`;

export const SHADOW_VERTEX = `#version 300 es
layout(location = 0) in vec3 aPosition;
layout(location = 4) in vec4 aRow0;
layout(location = 5) in vec4 aRow1;
layout(location = 6) in vec4 aRow2;
uniform mat4 uShadowMatrix;

void main() {
  vec4 local = vec4(aPosition, 1.0);

  gl_Position = uShadowMatrix * vec4(dot(aRow0, local), dot(aRow1, local), dot(aRow2, local), 1.0);
}`;

export const SHADOW_FRAGMENT = `#version 300 es
precision mediump float;

void main() {}`;

export const SCREEN_VERTEX = `#version 300 es
out vec2 vUv;

void main() {
  vUv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
}`;

export const SKY_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
uniform vec3 uRight;
uniform vec3 uUp;
uniform vec3 uForward;
uniform vec2 uTangent;
uniform float uMirror;
out vec4 outColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 p = (vUv * 2.0 - 1.0) * uTangent;
  vec3 ray = normalize(uForward + uRight * p.x + uUp * p.y * uMirror);

  ray.y *= uMirror;

  float height = max(0.0, ray.y);
  float around = atan(ray.x, -ray.z);
  vec3 color = mix(vec3(0.16, 0.02, 0.2), vec3(0.008, 0.006, 0.035), smoothstep(0.0, 0.45, height));

  color += vec3(0.6, 0.06, 0.3) * exp(-height * 9.0) * 0.4;

  for (int i = 0; i < 2; i += 1) {
    float scale = 26.0 + float(i) * 17.0;
    float column = floor(around * scale);
    float top = (0.06 + hash(vec2(column, float(i))) * 0.17) * (1.0 - float(i) * 0.35);

    if (ray.y < top) {
      vec2 window = vec2(around * scale * 5.0, ray.y * 150.0);
      float on = step(0.72, hash(floor(window) + float(i) * 31.0)) * step(0.25, fract(window.x)) * step(0.35, fract(window.y));
      vec3 tint = hash(vec2(column, 9.0)) > 0.5 ? vec3(0.05, 0.6, 0.9) : vec3(0.9, 0.12, 0.5);

      color = vec3(0.012, 0.008, 0.035) * (1.0 + float(i)) + tint * on * 0.35;
    }
  }

  outColor = vec4(color, 1.0);
}`;

export const SPRITE_VERTEX = `#version 300 es
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aShape;
layout(location = 2) in vec4 aColor;
uniform mat4 uViewProjection;
out vec3 vShape;
out vec4 vColor;

void main() {
  vShape = aShape;
  vColor = aColor;
  gl_Position = uViewProjection * vec4(aPosition, 1.0);
}`;

export const SPRITE_FRAGMENT = `#version 300 es
precision highp float;
in vec3 vShape;
in vec4 vColor;
out vec4 outColor;

void main() {
  float size = length(vShape.xy);
  float shape;

  if (vShape.z < 0.5) shape = pow(max(0.0, 1.0 - size), 2.2);
  else if (vShape.z < 1.5) shape = pow(max(0.0, 1.0 - abs(vShape.y)), 1.6);
  else if (vShape.z < 2.5) shape = smoothstep(0.7, 0.78, size) * (1.0 - smoothstep(0.88, 0.98, size)) + (1.0 - smoothstep(0.0, 0.8, size)) * 0.12;
  else shape = step(abs(vShape.x), 0.5 - vShape.y * 0.5);

  outColor = vec4(vColor.rgb * vColor.a * shape, 1.0);
}`;

export const BRIGHT_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTexture;
out vec4 outColor;

void main() {
  vec3 color = min(texture(uTexture, vUv).rgb, vec3(6.0));
  float power = max(color.r, max(color.g, color.b));

  outColor = vec4(color * smoothstep(0.65, 1.4, power), 1.0);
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
uniform float uFade;
out vec4 outColor;

void main() {
  vec2 away = vUv - 0.5;
  vec2 shift = away * dot(away, away) * 0.006;
  vec3 color = vec3(
    texture(uScene, vUv + shift).r, texture(uScene, vUv).g, texture(uScene, vUv - shift).b
  );

  color += texture(uBloom[0], vUv).rgb * 0.3 + texture(uBloom[1], vUv).rgb * 0.28;
  color += texture(uBloom[2], vUv).rgb * 0.24 + texture(uBloom[3], vUv).rgb * 0.22;
  color *= 1.15;
  color = clamp((color * (2.51 * color + 0.03)) / (color * (2.43 * color + 0.59) + 0.14), 0.0, 1.0);
  color = pow(color, vec3(1.0 / 2.2));
  color *= 1.0 - dot(away, away) * 0.55;
  color *= 0.975 + 0.025 * sin(gl_FragCoord.y * 2.0944);
  outColor = vec4(color * (1.0 - uFade), 1.0);
}`;
