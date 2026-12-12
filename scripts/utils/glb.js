const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

export function multiply(a, b) {
  const out = new Array(16);
  for (let col = 0; col < 4; col += 1) {
    for (let row = 0; row < 4; row += 1) {
      let sum = 0;
      for (let k = 0; k < 4; k += 1) {
        sum += a[k * 4 + row] * b[col * 4 + k];
      }
      out[col * 4 + row] = sum;
    }
  }
  return out;
}

export function parseGlb(input) {
  let buffer;
  if (input instanceof ArrayBuffer) {
    buffer = input;
  } else if (input.buffer instanceof ArrayBuffer) {
    buffer = input.buffer.slice(input.byteOffset, input.byteOffset + input.byteLength);
  } else {
    buffer = new Uint8Array(input).buffer.slice(0);
  }

  const data = new DataView(buffer);

  const magic = new Uint8Array(buffer, 0, 4);
  if (magic[0] !== 0x67 || magic[1] !== 0x6c || magic[2] !== 0x54 || magic[3] !== 0x46) {
    throw new Error('No es un archivo GLB válido');
  }
  const version = data.getUint32(4, true);
  if (version !== 2) {
    throw new Error(`Versión de glTF no soportada: ${version}`);
  }
  const length = data.getUint32(8, true);

  let offset = 12;
  let jsonChunk = null;
  let binChunk = null;
  let binChunkByteOffset = 0;

  while (offset < length) {
    const chunkLength = data.getUint32(offset, true);
    const chunkType = data.getUint32(offset + 4, true);
    const chunkStart = offset + 8;

    if (chunkType === 0x4e4f534a) {
      jsonChunk = new Uint8Array(buffer, chunkStart, chunkLength);
    } else if (chunkType === 0x004e4942) {
      binChunk = new Uint8Array(buffer, chunkStart, chunkLength);
      binChunkByteOffset = chunkStart;
    }

    offset += 8 + chunkLength;
  }

  if (!jsonChunk) {
    throw new Error('El GLB no contiene chunk JSON');
  }

  const json = new TextDecoder().decode(jsonChunk);
  const gltf = JSON.parse(json);

  const accessors = gltf.accessors || [];
  const bufferViews = gltf.bufferViews || [];
  const meshes = gltf.meshes || [];
  const nodes = gltf.nodes || [];
  const materials = gltf.materials || [];

  function getAccessorData(accessorIndex) {
    const accessor = accessors[accessorIndex];
    const bufferView = bufferViews[accessor.bufferView];
    const byteOffset = (accessor.byteOffset || 0) + (bufferView.byteOffset || 0) + binChunkByteOffset;
    const count = accessor.count;
    const componentType = accessor.componentType;
    const type = accessor.type;

    let componentsPerElement = 1;
    if (type === 'VEC2') componentsPerElement = 2;
    if (type === 'VEC3') componentsPerElement = 3;
    if (type === 'VEC4') componentsPerElement = 4;
    if (type === 'MAT4') componentsPerElement = 16;
    if (type === 'SCALAR') componentsPerElement = 1;

    let TypedArray;
    switch (componentType) {
      case 5120: TypedArray = Int8Array; break;
      case 5121: TypedArray = Uint8Array; break;
      case 5122: TypedArray = Int16Array; break;
      case 5123: TypedArray = Uint16Array; break;
      case 5125: TypedArray = Uint32Array; break;
      case 5126: TypedArray = Float32Array; break;
      default: throw new Error(`Componente tipo no soportado: ${componentType}`);
    }

    const byteStride = bufferView.byteStride || 0;
    const elementByteSize = componentsPerElement * TypedArray.BYTES_PER_ELEMENT;

    const result = new TypedArray(count * componentsPerElement);

    if (byteStride === 0 || byteStride === elementByteSize) {
      result.set(new TypedArray(buffer, byteOffset, count * componentsPerElement));
    } else {
      for (let i = 0; i < count; i += 1) {
        const srcOffset = byteOffset + i * byteStride;
        for (let c = 0; c < componentsPerElement; c += 1) {
          result[i * componentsPerElement + c] = new TypedArray(
            buffer, srcOffset + c * TypedArray.BYTES_PER_ELEMENT, 1
          )[0];
        }
      }
    }

    return result;
  }

  function getNodeMatrix(nodeIndex) {
    const node = nodes[nodeIndex];
    if (node.matrix) return node.matrix.slice();
    if (node.translation || node.rotation || node.scale) {
      const t = node.translation || [0, 0, 0];
      const r = node.rotation || [0, 0, 0, 1];
      const s = node.scale || [1, 1, 1];
      const [x, y, z, w] = r;
      const x2 = x + x, y2 = y + y, z2 = z + z;
      const xx = x * x2, xy = x * y2, xz = x * z2;
      const yy = y * y2, yz = y * z2, zz = z * z2;
      const wx = w * x2, wy = w * y2, wz = w * z2;
      const rot = [
        1 - (yy + zz), xy + wz, xz - wy, 0,
        xy - wz, 1 - (xx + zz), yz + wx, 0,
        xz + wy, yz - wx, 1 - (xx + yy), 0,
        0, 0, 0, 1,
      ];
      const m = IDENTITY.slice();
      for (let c = 0; c < 4; c += 1) {
        m[c * 4] *= s[0];
        m[c * 4 + 1] *= s[1];
        m[c * 4 + 2] *= s[2];
      }
      const rs = multiply(rot, m);
      rs[12] = t[0]; rs[13] = t[1]; rs[14] = t[2];
      return rs;
    }
    return IDENTITY.slice();
  }

  const primitives = [];

  function processNode(nodeIndex, parentMatrix) {
    const node = nodes[nodeIndex];
    const localMatrix = getNodeMatrix(nodeIndex);
    const worldMatrix = parentMatrix ? multiply(parentMatrix, localMatrix) : localMatrix;

    if (node.mesh !== undefined) {
      const mesh = meshes[node.mesh];
      for (const prim of mesh.primitives) {
        const attributes = prim.attributes || {};
        const positions = getAccessorData(attributes.POSITION);
        const normals = attributes.NORMAL !== undefined ? getAccessorData(attributes.NORMAL) : null;
        const colors = attributes.COLOR_0 !== undefined ? getAccessorData(attributes.COLOR_0) : null;
        const indices = prim.indices !== undefined ? getAccessorData(prim.indices) : null;

        const materialIndex = prim.material !== undefined ? prim.material : 0;
        const material = materials[materialIndex] || {};
        const pbr = material.pbrMetallicRoughness || {};

        const baseColor = pbr.baseColorFactor || [1, 1, 1, 1];
        const strength = material.extensions?.KHR_materials_emissive_strength?.emissiveStrength ?? 1;
        const emissive = (material.emissiveFactor || [0, 0, 0]).map((value) => value * strength);

        primitives.push({
          matrix: worldMatrix,
          positions,
          normals,
          indices,
          colors,
          material: {
            name: material.name || '',
            color: baseColor.slice(0, 3),
            roughness: pbr.roughnessFactor !== undefined ? pbr.roughnessFactor : 1,
            emissive: emissive.slice(0, 3),
            metallic: pbr.metallicFactor !== undefined ? pbr.metallicFactor : 0,
          },
        });
      }
    }

    if (node.children) {
      for (const child of node.children) {
        processNode(child, worldMatrix);
      }
    }
  }

  const sceneIndex = gltf.scene !== undefined ? gltf.scene : 0;
  const scenes = gltf.scenes || [];
  const rootNodes = scenes[sceneIndex] !== undefined ? scenes[sceneIndex].nodes : (nodes.map((_, i) => i));

  for (const rootNode of rootNodes) {
    processNode(rootNode, null);
  }

  return primitives;
}
