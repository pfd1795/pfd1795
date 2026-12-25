export const KIND = { plain: 0, floor: 1, board: 2, glass: 3, net: 4, ball: 5, primary: 6, secondary: 7, glow: 8, side: 9, hologram: 10 };

export const translation = ([x, y, z]) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
export const scaling = ([x, y, z]) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];

export function rotateX(a) {
  const [c, s] = [Math.cos(a), Math.sin(a)];

  return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1];
}

export function rotateY(a) {
  const [c, s] = [Math.cos(a), Math.sin(a)];

  return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1];
}

export function rotateZ(a) {
  const [c, s] = [Math.cos(a), Math.sin(a)];

  return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
}

export function move(shape, [x = 0, y = 0, z = 0]) {
  return { ...shape, positions: shape.positions.map((value, i) => value + [x, y, z][i % 3]) };
}

export function rotate(shape, matrix) {
  const turn = (list) => {
    const result = [];

    for (let i = 0; i < list.length; i += 3) {
      for (let axis = 0; axis < 3; axis += 1) {
        result.push(matrix[axis] * list[i] + matrix[4 + axis] * list[i + 1] + matrix[8 + axis] * list[i + 2]);
      }
    }

    return result;
  };

  return { ...shape, positions: turn(shape.positions), normals: turn(shape.normals) };
}

export function stretch(shape, size) {
  const normals = [];

  for (let i = 0; i < shape.normals.length; i += 3) {
    const normal = size.map((value, axis) => shape.normals[i + axis] / value);
    const length = Math.hypot(...normal) || 1;

    normals.push(...normal.map((value) => value / length));
  }

  return { ...shape, positions: shape.positions.map((value, i) => value * size[i % 3]), normals };
}

export function taper(shape, bottom, top) {
  const heights = shape.positions.filter((_, i) => i % 3 === 1);
  const low = heights.reduce((a, b) => Math.min(a, b));
  const high = heights.reduce((a, b) => Math.max(a, b));

  return {
    ...shape,
    positions: shape.positions.map((value, i) => {
      if (i % 3 === 1) return value;

      const part = (shape.positions[i - (i % 3) + 1] - low) / (high - low || 1);

      return value * (bottom + (top - bottom) * part);
    }),
  };
}

export function rounded(width, height, depth, radius, detail = 2) {
  const half = [width / 2, height / 2, depth / 2];
  const r = Math.min(radius, ...half);
  const positions = [];
  const normals = [];
  const indices = [];
  const steps = (size) => {
    const inner = size - r;
    const ramp = Array.from({ length: detail + 1 }, (_, i) => (i / detail) * r);

    return [...ramp.map((value) => -size + value), ...ramp.map((value) => inner + value)];
  };

  for (let axis = 0; axis < 3; axis += 1) {
    const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
    const [across, along] = [steps(half[u]), steps(half[v])];

    [-1, 1].forEach((side) => {
      const base = positions.length / 3;

      along.forEach((b) => across.forEach((a) => {
        const point = [];

        point[axis] = half[axis] * side;
        point[u] = a;
        point[v] = b;

        const inner = point.map((value, i) => Math.min(half[i] - r, Math.max(r - half[i], value)));
        const away = point.map((value, i) => value - inner[i]);
        const size = Math.hypot(...away) || 1;

        positions.push(...inner.map((value, i) => value + (away[i] / size) * r));
        normals.push(...away.map((value) => value / size));
      }));

      for (let j = 0; j < along.length - 1; j += 1) {
        for (let i = 0; i < across.length - 1; i += 1) {
          const corner = base + j * across.length + i;

          indices.push(
            corner, corner + 1, corner + across.length, corner + 1, corner + across.length + 1, corner + across.length
          );
        }
      }
    });
  }

  return { positions, normals, indices };
}

export function lathe(profile, sides = 12) {
  const positions = [];
  const normals = [];
  const indices = [];

  for (let j = 0; j < profile.length - 1; j += 1) {
    const [[r0, y0], [r1, y1]] = [profile[j], profile[j + 1]];
    const size = Math.hypot(y1 - y0, r1 - r0) || 1;
    const slope = [(y1 - y0) / size, (r0 - r1) / size];
    const base = positions.length / 3;

    for (let i = 0; i <= sides; i += 1) {
      const angle = (i / sides) * Math.PI * 2;
      const [c, s] = [Math.cos(angle), Math.sin(angle)];

      positions.push(c * r0, y0, s * r0, c * r1, y1, s * r1);
      normals.push(c * slope[0], slope[1], s * slope[0], c * slope[0], slope[1], s * slope[0]);
      if (i < sides) {
        const corner = base + i * 2;

        indices.push(corner, corner + 1, corner + 2, corner + 1, corner + 3, corner + 2);
      }
    }
  }

  return { positions, normals, indices };
}

export function cylinder(bottom, top, height, sides = 10) {
  return lathe([[0, 0], [bottom, 0], [top, height], [0, height]], sides);
}

export function sphere(radius, rings = 8, sides = 12) {
  const positions = [];
  const normals = [];
  const indices = [];

  for (let j = 0; j <= rings; j += 1) {
    for (let i = 0; i <= sides; i += 1) {
      const [up, around] = [(j / rings) * Math.PI, (i / sides) * Math.PI * 2];
      const normal = [Math.sin(up) * Math.cos(around), Math.cos(up), Math.sin(up) * Math.sin(around)];

      normals.push(...normal);
      positions.push(...normal.map((value) => value * radius));
      if (i < sides && j < rings) {
        const corner = j * (sides + 1) + i;

        indices.push(corner, corner + 1, corner + sides + 1, corner + 1, corner + sides + 2, corner + sides + 1);
      }
    }
  }

  return { positions, normals, indices };
}

export function patch(origin, across, along, columns = 1, rows = 1) {
  const normal = [
    along[1] * across[2] - along[2] * across[1],
    along[2] * across[0] - along[0] * across[2],
    along[0] * across[1] - along[1] * across[0],
  ];
  const size = Math.hypot(...normal);
  const positions = [];
  const normals = [];
  const indices = [];

  for (let j = 0; j <= rows; j += 1) {
    for (let i = 0; i <= columns; i += 1) {
      positions.push(...origin.map((value, axis) => value + (across[axis] * i) / columns + (along[axis] * j) / rows));
      normals.push(...normal.map((value) => value / size));
      if (i < columns && j < rows) {
        const corner = j * (columns + 1) + i;

        indices.push(corner, corner + 1, corner + columns + 1, corner + 1, corner + columns + 2, corner + columns + 1);
      }
    }
  }

  return { positions, normals, indices };
}

export function paint(shape, kind, color = [1, 1, 1], emissive = 0) {
  return { ...shape, kind, color: [...color, emissive] };
}

export function build(shapes) {
  const vertexCount = shapes.reduce((sum, { positions }) => sum + positions.length / 3, 0);
  const vertices = new Float32Array(vertexCount * 11);
  const indices = new Uint32Array(shapes.reduce((sum, shape) => sum + shape.indices.length, 0));
  let vertex = 0;
  let index = 0;

  shapes.forEach((shape) => {
    const base = vertex;

    for (let i = 0; i < shape.positions.length; i += 3, vertex += 1) {
      const color = shape.colors ? shape.colors.slice((i / 3) * 4, (i / 3) * 4 + 4) : shape.color;

      vertices.set([
        shape.positions[i], shape.positions[i + 1], shape.positions[i + 2],
        shape.normals[i], shape.normals[i + 1], shape.normals[i + 2], ...color, shape.kind,
      ], vertex * 11);
    }

    shape.indices.forEach((value) => {
      indices[index] = base + value;
      index += 1;
    });
  });

  return { vertices, indices };
}
