import { multiply } from '../../../../scripts/utils/glb.js';
import { createQuality } from './calidad.js';
import {
  BLOOM_LEVELS, BLUR_FRAGMENT, BRIGHT_FRAGMENT, FINAL_FRAGMENT, HITS, LIGHTS, SCENE_FRAGMENT, SCENE_VERTEX, SCREEN_VERTEX,
  SHADOW_FRAGMENT, SHADOW_VERTEX, SKY_FRAGMENT, SPRITE_FRAGMENT, SPRITE_VERTEX,
} from './sombreadores.js';

export const SPRITE = { dot: 0, beam: 1, ring: 2, arrow: 3 };

const VERTEX_FLOATS = 11;
const INSTANCE_FLOATS = 16;
const SPRITE_FLOATS = 10;
const MAX_SPRITES = 512;
const MAX_PIXEL_RATIO = 1.5;
const NEAR = 1;
const FAR = 160;
const SHADOW = { shape: 0.625, half: [24.5, 15.5], depth: 40 };
const SUN = normalize([0.26, 1, 0.4]);
const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const UNIT = { shadow: 6, reflection: 7, text: 8 };

function normalize(a) {
  const size = Math.hypot(...a) || 1;

  return a.map((value) => value / size);
}

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function lookAt(eye, target, hint) {
  const forward = normalize(target.map((value, i) => value - eye[i]));
  const right = normalize(cross(forward, hint));
  const up = cross(right, forward);

  return {
    right, up, forward,
    matrix: [
      right[0], up[0], -forward[0], 0, right[1], up[1], -forward[1], 0, right[2], up[2], -forward[2], 0,
      -dot(right, eye), -dot(up, eye), dot(forward, eye), 1,
    ],
  };
}

function shadowMatrix() {
  const { matrix } = lookAt(SUN.map((value) => value * 20), [0, 0, 0], [0, 0, -1]);
  const [x, y] = SHADOW.half;

  return multiply([1 / x, 0, 0, 0, 0, 1 / y, 0, 0, 0, 0, -2 / SHADOW.depth, 0, 0, 0, -1, 1], matrix);
}

export function createCamera({ eye, target, field, aspect }) {
  const view = lookAt(eye, target, [0, 1, 0]);
  const tangent = Math.tan(field / 2);

  return {
    ...view,
    eye,
    tangent: [tangent * aspect, tangent],
    viewProjection: multiply([
      1 / (tangent * aspect), 0, 0, 0, 0, 1 / tangent, 0, 0,
      0, 0, (FAR + NEAR) / (NEAR - FAR), -1, 0, 0, (2 * FAR * NEAR) / (NEAR - FAR), 0,
    ], view.matrix),
  };
}

export function createRenderer(canvas, { text, level = 0 }) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });

  if (!gl) return null;

  const models = new Map();
  const sprites = new Float32Array(MAX_SPRITES * 6 * SPRITE_FLOATS);
  const sun = shadowMatrix();
  const quality = createQuality(level);
  let step = quality.step;
  let spriteCount = 0;
  let resources = null;
  let targets = null;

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

  function createMesh(model) {
    const vertexArray = gl.createVertexArray();
    const instances = gl.createBuffer();
    const attribute = (location, size, stride, offset, divisor = 0) => {
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride * 4, offset * 4);
      gl.vertexAttribDivisor(location, divisor);
    };

    gl.bindVertexArray(vertexArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, model.vertices, gl.STATIC_DRAW);
    [[3, 0], [3, 3], [4, 6], [1, 10]].forEach(([size, offset], i) => attribute(i, size, VERTEX_FLOATS, offset));
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, model.indices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, instances);
    gl.bufferData(gl.ARRAY_BUFFER, model.data, model.fixed ? gl.STATIC_DRAW : gl.DYNAMIC_DRAW);
    for (let i = 0; i < 4; i += 1) attribute(4 + i, 4, INSTANCE_FLOATS, i * 4, 1);
    gl.bindVertexArray(null);

    return { vertexArray, instances };
  }

  function createSprites() {
    const vertexArray = gl.createVertexArray();
    const buffer = gl.createBuffer();

    gl.bindVertexArray(vertexArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, sprites.byteLength, gl.DYNAMIC_DRAW);
    [[3, 0], [3, 3], [4, 6]].forEach(([size, offset], i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, SPRITE_FLOATS * 4, offset * 4);
    });
    gl.bindVertexArray(null);

    return { vertexArray, buffer };
  }

  function createShadow(width) {
    const texture = gl.createTexture();
    const framebuffer = gl.createFramebuffer();
    const height = width * SHADOW.shape;

    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, width, height);
    [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
    ].forEach(([name, value]) => gl.texParameteri(gl.TEXTURE_2D, name, value));
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, texture, 0);
    gl.drawBuffers([gl.NONE]);

    return { texture, framebuffer, width, height };
  }

  function createText() {
    const texture = gl.createTexture();

    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, text);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    return texture;
  }

  function setup() {
    const wide = gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float');

    resources = {
      format: wide ? gl.RGBA16F : gl.RGBA8,
      scene: createProgram(SCENE_VERTEX, SCENE_FRAGMENT),
      shadow: createProgram(SHADOW_VERTEX, SHADOW_FRAGMENT),
      sky: createProgram(SCREEN_VERTEX, SKY_FRAGMENT),
      sprite: createProgram(SPRITE_VERTEX, SPRITE_FRAGMENT),
      bright: createProgram(SCREEN_VERTEX, BRIGHT_FRAGMENT),
      blur: createProgram(SCREEN_VERTEX, BLUR_FRAGMENT),
      final: createProgram(SCREEN_VERTEX, FINAL_FRAGMENT),
      empty: gl.createVertexArray(),
      sprites: createSprites(),
      sun: createShadow(step.shadow),
      text: createText(),
    };
    targets = null;
    models.forEach((model) => { model.mesh = createMesh(model); });
  }

  function createTexture(width, height, depth = false) {
    const texture = gl.createTexture();
    const framebuffer = gl.createFramebuffer();
    let renderbuffer = null;

    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, resources.format, width, height);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);

    if (depth) {
      renderbuffer = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, renderbuffer);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, width, height);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, renderbuffer);
    }

    return { texture, framebuffer, renderbuffer, width, height };
  }

  function createTargets(width, height) {
    const allowed = gl.getInternalformatParameter(gl.RENDERBUFFER, resources.format, gl.SAMPLES) ?? [];
    const samples = Math.min(step.samples, allowed[0] ?? 0);
    const framebuffer = gl.createFramebuffer();

    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);

    const renderbuffers = [
      [resources.format, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT],
    ].map(([format, attachment]) => {
      const renderbuffer = gl.createRenderbuffer();

      gl.bindRenderbuffer(gl.RENDERBUFFER, renderbuffer);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, width, height);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, attachment, gl.RENDERBUFFER, renderbuffer);

      return renderbuffer;
    });

    return {
      scene: { framebuffer, renderbuffers, width, height },
      resolved: createTexture(width, height),
      reflection: createTexture(Math.max(1, Math.round(width / 2)), Math.max(1, Math.round(height / 2)), true),
      bloom: Array.from({ length: BLOOM_LEVELS }, (_, level) => {
        const part = Math.min(1, 540 / height) / 2 ** (level + 1);
        const size = [width, height].map((value) => Math.max(1, Math.round(value * part)));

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
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO) * step.scale;
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));

    if (targets && canvas.width === width && canvas.height === height) return;

    canvas.width = width;
    canvas.height = height;
    deleteTargets();
    targets = createTargets(width, height);
  }

  function adapt(delta) {
    quality.adapt(delta);

    const next = quality.step;

    if (next === step) return;

    if (next.samples !== step.samples) deleteTargets();
    if (next.shadow !== step.shadow) {
      gl.deleteTexture(resources.sun.texture);
      gl.deleteFramebuffer(resources.sun.framebuffer);
      resources.sun = createShadow(next.shadow);
    }

    step = next;
  }

  function use(name) {
    gl.useProgram(resources[name].program);

    return resources[name].uniforms;
  }

  function bindTexture(unit, texture) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
  }

  function drawModels(select) {
    models.forEach((model) => {
      if (!model.count || !select(model)) return;

      gl.bindVertexArray(model.mesh.vertexArray);
      gl.drawElementsInstanced(gl.TRIANGLES, model.indices.length, gl.UNSIGNED_INT, 0, model.count);
    });
  }

  function upload() {
    models.forEach((model) => {
      if (model.fixed || !model.count) return;

      gl.bindBuffer(gl.ARRAY_BUFFER, model.mesh.instances);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, model.data, 0, model.count * INSTANCE_FLOATS);
    });
  }

  function drawShadow() {
    gl.bindFramebuffer(gl.FRAMEBUFFER, resources.sun.framebuffer);
    gl.viewport(0, 0, resources.sun.width, resources.sun.height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(use('shadow').uShadowMatrix, false, sun);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.5, 2);
    drawModels((model) => model.casts);
    gl.disable(gl.POLYGON_OFFSET_FILL);
  }

  function sceneUniforms(view, frame, mirrored) {
    const uniforms = use('scene');
    const { length, width, corner, goalWidth, goalHeight, wall } = frame.pitch;

    gl.uniformMatrix4fv(uniforms.uViewProjection, false, view.viewProjection);
    gl.uniformMatrix4fv(uniforms.uShadowMatrix, false, sun);
    gl.uniform3fv(uniforms.uPrimary, frame.palettes.flatMap(({ primary }) => primary));
    gl.uniform3fv(uniforms.uSecondary, frame.palettes.flatMap(({ secondary }) => secondary));
    gl.uniform3fv(uniforms.uGlow, frame.palettes.flatMap(({ glow }) => glow));
    gl.uniform3fv(uniforms.uSides, frame.sides.flat());
    gl.uniform3fv(uniforms.uEye, mirrored ? [view.eye[0], -view.eye[1], view.eye[2]] : view.eye);
    gl.uniform3fv(uniforms.uSun, SUN);
    gl.uniform3fv(uniforms.uBall, frame.ball);
    gl.uniform1f(uniforms.uNet, frame.net);
    gl.uniform1f(uniforms.uTime, frame.time);
    gl.uniform1f(uniforms.uCheer, frame.cheer);
    gl.uniform1f(uniforms.uMirror, mirrored ? -1 : 1);
    gl.uniform4f(uniforms.uPitch, length, width, corner, !mirrored && step.reflections ? 1 : 0);
    gl.uniform3f(uniforms.uGoal, goalWidth, goalHeight, wall);
    gl.uniform2f(uniforms.uViewport, targets.scene.width, targets.scene.height);
    gl.uniform4fv(uniforms.uLight, frame.lights.slice(0, LIGHTS).flatMap(({ position, range }) => [...position, range]));
    gl.uniform3fv(uniforms.uLightColor, frame.lights.slice(0, LIGHTS).flatMap(({ color }) => color));
    gl.uniform4fv(uniforms.uHit, frame.hits.slice(0, HITS).flatMap(({ point, age }) => [...point, age]));
    gl.uniform1i(uniforms.uShadow, UNIT.shadow);
    gl.uniform1i(uniforms.uReflection, UNIT.reflection);
    gl.uniform1i(uniforms.uText, UNIT.text);
    bindTexture(UNIT.shadow, resources.sun.texture);
    bindTexture(UNIT.reflection, mirrored ? null : targets.reflection.texture);
    bindTexture(UNIT.text, resources.text);
    gl.activeTexture(gl.TEXTURE0);
  }

  function drawSky(view, mirrored) {
    const uniforms = use('sky');

    gl.uniform3fv(uniforms.uRight, view.right);
    gl.uniform3fv(uniforms.uUp, view.up);
    gl.uniform3fv(uniforms.uForward, view.forward);
    gl.uniform2fv(uniforms.uTangent, view.tangent);
    gl.uniform1f(uniforms.uMirror, mirrored ? -1 : 1);
    gl.bindVertexArray(resources.empty);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(false);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.depthMask(true);
    gl.depthFunc(gl.LESS);
  }

  function addSprite(center, across, along, shape, color, alpha) {
    if (spriteCount >= MAX_SPRITES) return;

    let offset = spriteCount * 6 * SPRITE_FLOATS;

    [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(([x, y]) => {
      for (let axis = 0; axis < 3; axis += 1) {
        sprites[offset + axis] = center[axis] + along[axis] * x + across[axis] * y;
      }

      sprites.set([x, y, shape, ...color, alpha], offset + 3);
      offset += SPRITE_FLOATS;
    });
    spriteCount += 1;
  }

  function drawSprites(view, fill) {
    spriteCount = 0;
    fill(addSprite, view);

    if (!spriteCount) return;

    gl.uniformMatrix4fv(use('sprite').uViewProjection, false, view.viewProjection);
    gl.bindVertexArray(resources.sprites.vertexArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, resources.sprites.buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, sprites, 0, spriteCount * 6 * SPRITE_FLOATS);
    gl.drawArrays(gl.TRIANGLES, 0, spriteCount * 6);
  }

  function drawScreen(target) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target?.framebuffer ?? null);
    gl.viewport(0, 0, target?.width ?? canvas.width, target?.height ?? canvas.height);
    gl.bindVertexArray(resources.empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function drawBloom() {
    let source = targets.resolved;

    gl.uniform1i(use('bright').uTexture, 0);
    bindTexture(0, source.texture);
    drawScreen(targets.bloom[0][0]);
    [source] = targets.bloom[0];

    const uniforms = use('blur');

    gl.uniform1i(uniforms.uTexture, 0);
    targets.bloom.forEach(([main, helper]) => {
      bindTexture(0, source.texture);
      gl.uniform2f(uniforms.uStep, 1 / main.width, 0);
      drawScreen(helper);
      bindTexture(0, helper.texture);
      gl.uniform2f(uniforms.uStep, 0, 1 / main.height);
      drawScreen(main);
      source = main;
    });
  }

  function drawFinal(frame) {
    const uniforms = use('final');

    [targets.resolved, ...targets.bloom.map(([main]) => main)].forEach(({ texture }, unit) => bindTexture(unit, texture));
    gl.uniform1i(uniforms.uScene, 0);
    gl.uniform1iv(uniforms.uBloom, targets.bloom.map((_, level) => level + 1));
    gl.uniform1f(uniforms.uFade, frame.fade);
    drawScreen(null);
    gl.activeTexture(gl.TEXTURE0);
  }

  function drawPass(target, view, frame, mirrored) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
    gl.viewport(0, 0, target.width, target.height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    sceneUniforms(view, frame, mirrored);
    drawModels((model) => !model.additive && !model.hidden && (model.reflects || !mirrored));
    drawSky(view, mirrored);
  }

  function render(frame, delta) {
    if (!resources || gl.isContextLost()) return;

    adapt(delta);
    resize();

    const view = createCamera({ ...frame.camera, aspect: canvas.width / canvas.height });
    const { scene, resolved, reflection } = targets;

    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    upload();
    drawShadow();
    if (step.reflections) drawPass(reflection, view, frame, true);
    drawPass(scene, view, frame, false);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.depthMask(false);
    sceneUniforms(view, frame, false);
    drawModels((model) => model.additive);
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

  function addInstance(name, matrix, team = 0, tint = 1, phase = 0, bob = 0) {
    const model = models.get(name);

    if ((model.count + 1) * INSTANCE_FLOATS > model.data.length) return;

    model.data.set([
      matrix[0], matrix[4], matrix[8], matrix[12], matrix[1], matrix[5], matrix[9], matrix[13],
      matrix[2], matrix[6], matrix[10], matrix[14], team, tint, phase, bob,
    ], model.count * INSTANCE_FLOATS);
    model.count += 1;
  }

  return {
    render,
    quality,
    addInstance,
    addModel(name, shape, { capacity = 1, fixed = false, casts = false, additive = false, hidden = false, reflects = true, instances = null } = {}) {
      const size = instances?.length ?? capacity;
      const model = {
        ...shape, fixed, casts, additive, hidden, reflects, count: 0, data: new Float32Array(size * INSTANCE_FLOATS), mesh: null,
      };

      models.set(name, model);
      if (instances) instances.forEach((instance) => addInstance(name, ...instance));
      else if (fixed) addInstance(name, IDENTITY, 0, 1, -1);
      if (resources) model.mesh = createMesh(model);
    },
    clearInstances() {
      models.forEach((model) => { if (!model.fixed) model.count = 0; });
    },
  };
}
