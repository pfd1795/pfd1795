import { multiply } from '../../../../scripts/utils/glb.js';
import {
  BLOOM_LEVELS, BLUR_FRAGMENT, BRIGHT_FRAGMENT, FINAL_FRAGMENT, MAX_ANIMATIONS, MAX_LIGHTS, PARTICLE_FRAGMENT,
  PARTICLE_VERTEX, SCENE_FRAGMENT, SCENE_VERTEX, SCREEN_VERTEX, SKY_FRAGMENT, SKY_VERTEX, SPRITE_FRAGMENT, SPRITE_VERTEX,
} from './sombreadores.js';

const EFFECTS = { pulso: 1, parpadeo: 2, pantalla: 3, flujo: 4, ventanas: 5, mojado: 6, freno: 7 };
const VERTEX_BYTES = 28;
const SPRITE_FLOATS = 10;
const MAX_SPRITES = 768;
const MAX_PIXEL_RATIO = 1.5;
const MIN_SCALE = 0.5;
const QUALITY = [
  { samples: 4, scale: 1, reflections: true },
  { samples: 2, scale: 1, reflections: true },
  { samples: 2, scale: 0.85, reflections: true },
  { samples: 2, scale: 0.7, reflections: true },
  { samples: 2, scale: 0.55, reflections: true },
  { samples: 2, scale: 0.5, reflections: true },
  { samples: 2, scale: 0.5, reflections: false },
];
const SLOW_FRAME = 1 / 45;
const SAMPLE_TIME = 1.5;
const CALM_SAMPLES = 4;
const USEFUL_GAIN = 0.9;
const WORSE_FRAME = 1.2;
const NEAR = 0.2;
const FAR = 1800;
const REFLECTION_UNIT = 5;
const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const NO_GLOW = { position: [0, -1000, 0], range: 1, color: [0, 0, 0] };
const NO_SHELTER = [[0, 0, 0], [0, 0, 0]];

export const SPRITE = { dot: 0, ring: 1, beam: 2, star: 3 };

function perspective(fieldOfView, aspect, near, far) {
  const f = 1 / Math.tan(fieldOfView / 2);

  return [
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) / (near - far), -1,
    0, 0, (2 * far * near) / (near - far), 0,
  ];
}

function toByte(value) {
  return Math.round(Math.min(1, Math.max(0, value)) * 255);
}

function pack(primitives) {
  const vertexCount = primitives.reduce((sum, { positions }) => sum + positions.length / 3, 0);
  const indexCount = primitives.reduce((sum, { indices }) => sum + indices.length, 0);
  const buffer = new ArrayBuffer(vertexCount * VERTEX_BYTES);
  const floats = new Float32Array(buffer);
  const bytes = new Uint8Array(buffer);
  const signed = new Int8Array(buffer);
  const packed = new Uint32Array(indexCount);
  let vertex = 0;
  let index = 0;

  primitives.forEach(({ matrix: m, positions: p, normals: n, indices, colors, material }) => {
    const base = vertex;
    const tags = material.name.split('@').slice(1).map((tag) => tag.split('.')[0]);
    const glow = tags.reduce((found, tag) => found || (EFFECTS[tag] ?? 0), 0);
    const animation = tags.find((tag) => /^a\d+$/.test(tag));
    const effect = glow | (animation ? (Number(animation.slice(1)) + 1) << 3 : 0);
    const albedo = [...material.color.map((value) => toByte(Math.sqrt(value))), toByte(material.roughness)];
    const emissive = [...material.emissive.map((value) => toByte(Math.sqrt(value / 4))), toByte(material.metallic)];

    for (let i = 0; i < p.length; i += 3, vertex += 1) {
      const f = vertex * (VERTEX_BYTES / 4);
      const b = vertex * VERTEX_BYTES;
      const color = (i / 3) * 4;

      for (let axis = 0; axis < 3; axis += 1) {
        floats[f + axis] = m[axis] * p[i] + m[4 + axis] * p[i + 1] + m[8 + axis] * p[i + 2] + m[12 + axis];
        signed[b + 12 + axis] = Math.round((m[axis] * n[i] + m[4 + axis] * n[i + 1] + m[8 + axis] * n[i + 2]) * 127);
        bytes[b + 16 + axis] = colors ? colors[color + axis] >> 8 : 0;
      }

      signed[b + 15] = effect;
      bytes[b + 19] = colors ? 255 : 0;
      bytes.set(albedo, b + 20);
      bytes.set(emissive, b + 24);
    }

    for (let i = 0; i < indices.length; i += 1, index += 1) packed[index] = base + indices[i];
  });

  return { vertices: bytes, indices: packed };
}

function packAnimations(list) {
  const used = list.slice(0, MAX_ANIMATIONS);

  return {
    count: used.length,
    center: new Float32Array(used.flatMap(({ centro, giro }) => [...centro, giro])),
    axis: new Float32Array(used.flatMap(({ eje, flota }) => [...eje, flota])),
  };
}

function mirror(height) {
  return [1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 2 * height, 0, 1];
}

export function createQuality() {
  const last = QUALITY.length - 1;
  let level = 0;
  let elapsed = 0;
  let frames = 0;
  let calm = 0;
  let patience = CALM_SAMPLES;
  let doubt = CALM_SAMPLES;
  let tolerated = 0;
  let fastest = 0;
  let raised = 0;
  let probe = 0;
  let descent = null;

  function settle() {
    const averages = descent.averages.slice(descent.start);
    const best = Math.min(...averages);
    const chosen = averages.findIndex((average) => average * USEFUL_GAIN <= best);

    level = descent.start + chosen;
    tolerated = (chosen ? averages[chosen] : Math.max(...averages)) * WORSE_FRAME;
    fastest = best;
    descent = null;
  }

  function lower(average) {
    calm = 0;
    raised = 0;

    if (!descent) {
      tolerated = 0;
      descent = { start: level, averages: [] };
    }

    descent.averages[level] = average;

    if (level < last) level += 1;
    else settle();
  }

  function measure(average) {
    const slow = average > SLOW_FRAME;

    if (tolerated && average < fastest * USEFUL_GAIN) tolerated = 0;

    if (probe) {
      const helped = !slow || average < probe * USEFUL_GAIN;

      probe = 0;

      if (!helped) {
        level -= 1;
        doubt *= 2;
        return;
      }

      tolerated = 0;
      doubt = CALM_SAMPLES;
    }

    if (slow && raised && (average >= tolerated || average > raised / USEFUL_GAIN)) {
      raised = 0;
      calm = 0;
      level += 1;
      patience *= 2;
      return;
    }

    if (slow && average >= tolerated) {
      lower(average);
      return;
    }

    descent = null;
    calm += 1;

    if (level === 0 && slow) {
      if (calm < doubt) return;

      calm = 0;
      raised = 0;
      probe = average;
      level = 1;
      return;
    }

    if (calm < patience) return;

    calm = 0;

    if (!slow) tolerated = 0;

    if (level > 0) {
      raised = average;
      level -= 1;
    } else {
      raised = 0;
      patience = Math.max(CALM_SAMPLES, patience / 2);
    }
  }

  return {
    get step() { return QUALITY[level]; },
    adapt(delta) {
      if (!delta) return;

      elapsed += delta;
      frames += 1;

      if (elapsed < SAMPLE_TIME) return;

      const average = elapsed / frames;

      elapsed = 0;
      frames = 0;
      measure(average);
    },
  };
}

export function createRenderer(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });

  if (!gl) return null;

  const sprites = new Float32Array(MAX_SPRITES * 6 * SPRITE_FLOATS);
  const lightPositions = new Float32Array(MAX_LIGHTS * 4);
  const lightColors = new Float32Array(MAX_LIGHTS * 3);
  const models = new Map();
  let spriteCount = 0;
  let resources = null;
  let targets = null;
  let world = null;
  const quality = createQuality();
  let scale = 1;
  let reflections = true;
  let adaptive = true;
  let samples = 4;

  function createProgram(vertexSource, fragmentSource) {
    const program = gl.createProgram();

    [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]].forEach(([type, source]) => {
      const shader = gl.createShader(type);

      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
        throw new Error(`No se pudo preparar el motor: ${gl.getShaderInfoLog(shader)}`);
      }
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    });

    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
      throw new Error(`No se pudo preparar el motor: ${gl.getProgramInfoLog(program)}`);
    }

    const uniforms = {};
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) ?? 0;

    for (let i = 0; i < count; i += 1) {
      const { name } = gl.getActiveUniform(program, i);

      uniforms[name.replace('[0]', '')] = gl.getUniformLocation(program, name);
    }

    return { program, uniforms };
  }

  function createSprites() {
    const vertexArray = gl.createVertexArray();
    const buffer = gl.createBuffer();

    gl.bindVertexArray(vertexArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, sprites.byteLength, gl.DYNAMIC_DRAW);
    [[3, 0], [3, 12], [4, 24]].forEach(([size, offset], location) => {
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, SPRITE_FLOATS * 4, offset);
    });
    gl.bindVertexArray(null);

    return { vertexArray, buffer };
  }

  function createMesh({ vertices, indices }) {
    const vertexArray = gl.createVertexArray();
    const buffers = [gl.createBuffer(), gl.createBuffer()];

    gl.bindVertexArray(vertexArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[0]);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, VERTEX_BYTES, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.BYTE, true, VERTEX_BYTES, 12);
    [16, 20, 24].forEach((offset, i) => {
      gl.enableVertexAttribArray(2 + i);
      gl.vertexAttribPointer(2 + i, 4, gl.UNSIGNED_BYTE, true, VERTEX_BYTES, offset);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers[1]);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    gl.bindVertexArray(null);

    return { vertexArray, buffers, count: indices.length };
  }

  function deleteMesh(mesh) {
    if (!mesh) return;

    gl.deleteVertexArray(mesh.vertexArray);
    mesh.buffers.forEach((buffer) => gl.deleteBuffer(buffer));
  }

  function setup() {
    resources = {
      scene: createProgram(SCENE_VERTEX, SCENE_FRAGMENT),
      sky: createProgram(SKY_VERTEX, SKY_FRAGMENT),
      particle: createProgram(PARTICLE_VERTEX, PARTICLE_FRAGMENT),
      sprite: createProgram(SPRITE_VERTEX, SPRITE_FRAGMENT),
      bright: createProgram(SCREEN_VERTEX, BRIGHT_FRAGMENT),
      blur: createProgram(SCREEN_VERTEX, BLUR_FRAGMENT),
      final: createProgram(SCREEN_VERTEX, FINAL_FRAGMENT),
      empty: gl.createVertexArray(),
      sprites: createSprites(),
    };
    targets = null;
    if (world) world.mesh = createMesh(world.packed);
    models.forEach((model) => { model.mesh = createMesh(model.packed); });
  }

  function createTexture(width, height, depth = false) {
    const texture = gl.createTexture();
    const framebuffer = gl.createFramebuffer();

    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, width, height);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);

    let renderbuffer = null;

    if (depth) {
      renderbuffer = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, renderbuffer);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, width, height);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, renderbuffer);
    }

    return { texture, framebuffer, renderbuffer, width, height };
  }

  function createTargets(width, height) {
    const count = Math.min(samples, gl.getParameter(gl.MAX_SAMPLES));
    const framebuffer = gl.createFramebuffer();
    const renderbuffers = [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]];

    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);

    const created = renderbuffers.map(([format, attachment]) => {
      const renderbuffer = gl.createRenderbuffer();

      gl.bindRenderbuffer(gl.RENDERBUFFER, renderbuffer);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, count, format, width, height);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, attachment, gl.RENDERBUFFER, renderbuffer);

      return renderbuffer;
    });

    return {
      scene: { framebuffer, renderbuffers: created, width, height },
      resolved: createTexture(width, height),
      reflection: createTexture(Math.max(1, Math.round(width / 2)), Math.max(1, Math.round(height / 2)), true),
      bloom: Array.from({ length: BLOOM_LEVELS }, (_, level) => {
        const base = Math.min(1, 540 / height) / 2 ** level;
        const size = [width, height].map((value) => Math.max(1, Math.round(value * base * 0.5)));

        return [createTexture(...size), createTexture(...size)];
      }),
    };
  }

  function deleteTargets() {
    if (!targets) return;

    [targets.resolved, targets.reflection, ...targets.bloom.flat()].forEach(({ texture, framebuffer, renderbuffer }) => {
      gl.deleteTexture(texture);
      gl.deleteFramebuffer(framebuffer);
      if (renderbuffer) gl.deleteRenderbuffer(renderbuffer);
    });
    targets.scene.renderbuffers.forEach((renderbuffer) => gl.deleteRenderbuffer(renderbuffer));
    gl.deleteFramebuffer(targets.scene.framebuffer);
    targets = null;
  }

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO) * scale;
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));

    if (targets && canvas.width === width && canvas.height === height) return;

    canvas.width = width;
    canvas.height = height;
    deleteTargets();
    targets = createTargets(width, height);
  }

  function adapt(delta) {
    if (!adaptive) return;

    quality.adapt(delta);

    const { step } = quality;

    if (step.samples !== samples) {
      samples = step.samples;
      deleteTargets();
    }

    scale = step.scale;
    reflections = step.reflections;
  }

  function use(name) {
    gl.useProgram(resources[name].program);

    return resources[name].uniforms;
  }

  function drawScreen(target) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target?.framebuffer ?? null);
    gl.viewport(0, 0, target?.width ?? canvas.width, target?.height ?? canvas.height);
    gl.bindVertexArray(resources.empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function camera({ eye, yaw, pitch, roll = 0, field }) {
    const [cy, sy, cp, sp, cr, sr] = [
      Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch), Math.cos(roll), Math.sin(roll),
    ];
    const forward = [-sy * cp, sp, -cy * cp];
    const flatRight = [cy, 0, -sy];
    const flatUp = [sy * sp, cp, cy * sp];
    const right = flatRight.map((value, i) => value * cr + flatUp[i] * sr);
    const up = flatUp.map((value, i) => value * cr - flatRight[i] * sr);
    const dot = (a) => a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2];
    const view = [
      right[0], up[0], -forward[0], 0,
      right[1], up[1], -forward[1], 0,
      right[2], up[2], -forward[2], 0,
      -dot(right), -dot(up), dot(forward), 1,
    ];
    const aspect = canvas.width / canvas.height;
    const vertical = aspect < 1 ? Math.min(field * 1.25, 1.7) : field;

    return {
      eye, right, up, forward,
      tangent: [Math.tan(vertical / 2) * aspect, Math.tan(vertical / 2)],
      viewProjection: multiply(perspective(vertical, aspect, NEAR, FAR), view),
    };
  }

  function pickLights(focus) {
    const list = world.data.luces;
    const order = list.map((light, i) => {
      const [x, y, z] = light.posicion;

      return [(x - focus[0]) ** 2 + (y - focus[1]) ** 2 + (z - focus[2]) ** 2 - light.alcance ** 2, i];
    }).sort((a, b) => a[0] - b[0]).slice(0, MAX_LIGHTS);

    order.forEach(([, i], slot) => {
      const { posicion, alcance, color } = list[i];

      lightPositions.set([...posicion, alcance], slot * 4);
      lightColors.set(color, slot * 3);
    });

    return order.length;
  }

  function drawSky(view, mirrored, time) {
    const uniforms = use('sky');

    gl.uniform3fv(uniforms.uRight, view.right);
    gl.uniform3fv(uniforms.uUp, view.up);
    gl.uniform3fv(uniforms.uForward, view.forward);
    gl.uniform2fv(uniforms.uTangent, view.tangent);
    gl.uniform3fv(uniforms.uHigh, world.data.cielo.alto);
    gl.uniform3fv(uniforms.uHorizon, world.data.cielo.horizonte);
    gl.uniform1f(uniforms.uMirror, mirrored ? -1 : 1);
    gl.uniform1f(uniforms.uTime, time);
    gl.bindVertexArray(resources.empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function drawBackground(view, mirrored, time) {
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(false);
    drawSky(view, mirrored, time);
    gl.depthMask(true);
    gl.depthFunc(gl.LESS);
  }

  function sceneUniforms(view, frame, lightCount, pass) {
    const uniforms = use('scene');
    const { ambiente, niebla, cielo } = world.data;
    const { glow = NO_GLOW, head = NO_GLOW, shadow = null } = frame.car ?? {};
    const height = frame.reflectHeight ?? 0;
    const mirrored = pass === 'reflection';
    const eye = mirrored ? [view.eye[0], 2 * height - view.eye[1], view.eye[2]] : view.eye;

    gl.uniform3fv(uniforms.uEye, eye);
    gl.uniform3fv(uniforms.uAmbient, ambiente);
    gl.uniform3fv(uniforms.uFogColor, niebla.color);
    gl.uniform1f(uniforms.uFogDensity, niebla.densidad);
    gl.uniform3fv(uniforms.uSkyHigh, cielo.alto);
    gl.uniform3fv(uniforms.uSkyHorizon, cielo.horizonte);
    gl.uniform1f(uniforms.uTime, frame.time);
    gl.uniform1f(uniforms.uMotion, frame.motion);
    gl.uniform1i(uniforms.uLightCount, lightCount);
    gl.uniform4fv(uniforms.uLightPosition, lightPositions);
    gl.uniform3fv(uniforms.uLightColor, lightColors);

    if (world.animations.count) {
      gl.uniform4fv(uniforms.uAnimCenter, world.animations.center);
      gl.uniform4fv(uniforms.uAnimAxis, world.animations.axis);
    }

    gl.uniform1f(uniforms.uMirror, mirrored ? -1 : 1);
    gl.uniform1f(uniforms.uClip, mirrored ? height + 0.03 : -1e9);
    gl.uniform1f(uniforms.uReflect, !mirrored && reflections ? 1 : 0);
    gl.uniform1f(uniforms.uRain, frame.rain ?? 1);
    gl.uniform2f(uniforms.uViewport, targets.scene.width, targets.scene.height);
    gl.uniform1i(uniforms.uReflection, REFLECTION_UNIT);
    gl.activeTexture(gl.TEXTURE0 + REFLECTION_UNIT);
    gl.bindTexture(gl.TEXTURE_2D, mirrored ? null : targets.reflection.texture);
    gl.activeTexture(gl.TEXTURE0);

    gl.uniform4fv(uniforms.uGlowPosition, [...glow.position, glow.range]);
    gl.uniform3fv(uniforms.uGlowColor, glow.color);
    gl.uniform4fv(uniforms.uHeadPosition, [...head.position, head.range]);
    gl.uniform3fv(uniforms.uHeadDirection, head.direction ?? [0, 0, -1]);
    gl.uniform3fv(uniforms.uHeadColor, head.color);
    gl.uniform4fv(uniforms.uShadow, shadow ? [...shadow.center, shadow.strength] : [0, 0, 0, 0]);
    gl.uniform4fv(uniforms.uShadowAxis, shadow ? [...shadow.axis, ...shadow.half] : [1, 0, 1, 1]);
    gl.uniformMatrix4fv(uniforms.uViewProjection, false,
      mirrored ? multiply(view.viewProjection, mirror(height)) : view.viewProjection);

    return uniforms;
  }

  function drawMeshes(uniforms, frame) {
    gl.uniformMatrix4fv(uniforms.uModel, false, IDENTITY);
    gl.uniform1f(uniforms.uBrake, 0);
    gl.bindVertexArray(world.mesh.vertexArray);
    gl.drawElements(gl.TRIANGLES, world.mesh.count, gl.UNSIGNED_INT, 0);

    (frame.objects ?? []).forEach(({ model, matrix, brake = 0 }) => {
      const mesh = models.get(model)?.mesh;

      if (!mesh) return;

      gl.uniformMatrix4fv(uniforms.uModel, false, matrix);
      gl.uniform1f(uniforms.uBrake, brake);
      gl.bindVertexArray(mesh.vertexArray);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_INT, 0);
    });
  }

  function drawReflection(view, frame, lightCount) {
    const target = targets.reflection;

    gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
    gl.viewport(0, 0, target.width, target.height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    drawMeshes(sceneUniforms(view, frame, lightCount, 'reflection'), frame);
    drawBackground(view, true, frame.time);
  }

  function drawParticles(view, time, shelter = NO_SHELTER) {
    if (!world.data.particulas.length) return;

    const uniforms = use('particle');

    gl.uniformMatrix4fv(uniforms.uViewProjection, false, view.viewProjection);
    gl.uniform3fv(uniforms.uEye, view.eye);
    gl.uniform1f(uniforms.uTime, time);
    gl.uniform3fv(uniforms.uShelterMin, shelter[0]);
    gl.uniform3fv(uniforms.uShelterMax, shelter[1]);
    gl.bindVertexArray(resources.empty);
    world.data.particulas.forEach(({ origen, tam, velocidad, color, cantidad, largo, grosor, sigue }) => {
      gl.uniform3fv(uniforms.uOrigin, origen);
      gl.uniform3fv(uniforms.uSize, tam);
      gl.uniform3fv(uniforms.uVelocity, velocidad);
      gl.uniform3fv(uniforms.uColor, color);
      gl.uniform2f(uniforms.uShape, largo, grosor);
      gl.uniform1f(uniforms.uFollow, sigue ? 1 : 0);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, cantidad);
    });
  }

  function addSprite(center, across, along, shape, color, alpha) {
    if (spriteCount >= MAX_SPRITES) return;

    let offset = spriteCount * 6 * SPRITE_FLOATS;

    [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(([x, y]) => {
      for (let axis = 0; axis < 3; axis += 1) {
        sprites[offset + axis] = center[axis] + along[axis] * x + across[axis] * y;
      }

      sprites[offset + 3] = x;
      sprites[offset + 4] = y;
      sprites[offset + 5] = shape;
      sprites.set(color, offset + 6);
      sprites[offset + 9] = alpha;
      offset += SPRITE_FLOATS;
    });
    spriteCount += 1;
  }

  function drawSprites(view, fill) {
    spriteCount = 0;
    if (fill) fill(addSprite, view);

    if (!spriteCount) return;

    const uniforms = use('sprite');

    gl.uniformMatrix4fv(uniforms.uViewProjection, false, view.viewProjection);
    gl.bindVertexArray(resources.sprites.vertexArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, resources.sprites.buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, sprites, 0, spriteCount * 6 * SPRITE_FLOATS);
    gl.drawArrays(gl.TRIANGLES, 0, spriteCount * 6);
  }

  function drawBloom() {
    let source = targets.resolved;

    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(use('bright').uTexture, 0);
    gl.bindTexture(gl.TEXTURE_2D, source.texture);
    drawScreen(targets.bloom[0][0]);
    [source] = targets.bloom[0];

    const uniforms = use('blur');

    gl.uniform1i(uniforms.uTexture, 0);
    targets.bloom.forEach(([main, helper]) => {
      gl.bindTexture(gl.TEXTURE_2D, source.texture);
      gl.uniform2f(uniforms.uStep, 1 / main.width, 0);
      drawScreen(helper);
      gl.bindTexture(gl.TEXTURE_2D, helper.texture);
      gl.uniform2f(uniforms.uStep, 0, 1 / main.height);
      drawScreen(main);
      source = main;
    });
  }

  function drawFinal(frame) {
    const uniforms = use('final');

    [targets.resolved, ...targets.bloom.map(([main]) => main)].forEach(({ texture }, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
    });
    gl.uniform1i(uniforms.uScene, 0);
    gl.uniform1iv(uniforms.uBloom, targets.bloom.map((_, level) => level + 1));
    gl.uniform2f(uniforms.uResolution, canvas.width, canvas.height);
    gl.uniform1f(uniforms.uTime, frame.time);
    gl.uniform1f(uniforms.uMotion, frame.motion);
    gl.uniform1f(uniforms.uFade, frame.fade);
    gl.uniform1f(uniforms.uSpeed, frame.speed ?? 0);
    drawScreen(null);
    gl.activeTexture(gl.TEXTURE0);
  }

  function render(frame, delta) {
    if (!resources || !world?.mesh || gl.isContextLost()) return;

    adapt(delta);
    resize();

    const view = camera(frame.camera);
    const { scene, resolved } = targets;
    const lightCount = pickLights(frame.focus ?? view.eye);

    gl.disable(gl.BLEND);
    if (reflections) drawReflection(view, frame, lightCount);

    gl.bindFramebuffer(gl.FRAMEBUFFER, scene.framebuffer);
    gl.viewport(0, 0, scene.width, scene.height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    drawMeshes(sceneUniforms(view, frame, lightCount, 'main'), frame);
    drawBackground(view, false, frame.time);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.depthMask(false);
    drawParticles(view, frame.time, frame.shelter);
    drawSprites(view, frame.drawSprites);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);

    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, scene.framebuffer);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, resolved.framebuffer);
    gl.blitFramebuffer(
      0, 0, scene.width, scene.height, 0, 0, scene.width, scene.height, gl.COLOR_BUFFER_BIT, gl.NEAREST
    );
    gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);

    drawBloom();
    drawFinal(frame);
  }

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    resources = null;
  });
  canvas.addEventListener('webglcontextrestored', setup);
  setup();

  return {
    render,
    quality: {
      get scale() { return scale; },
      set scale(value) { scale = Math.min(1, Math.max(MIN_SCALE, value)); },
      get reflections() { return reflections; },
      set reflections(value) { reflections = Boolean(value); },
      get samples() { return samples; },
      set samples(value) {
        samples = value;
        deleteTargets();
      },
      get adaptive() { return adaptive; },
      set adaptive(value) { adaptive = Boolean(value); },
    },
    setWorld(primitives, data) {
      if (resources) deleteMesh(world?.mesh);
      world = { packed: pack(primitives), data, animations: packAnimations(data.animaciones ?? []) };
      if (resources) world.mesh = createMesh(world.packed);
    },
    addModel(name, primitives) {
      const model = { packed: pack(primitives) };

      if (resources) model.mesh = createMesh(model.packed);
      models.set(name, model);
    },
  };
}
