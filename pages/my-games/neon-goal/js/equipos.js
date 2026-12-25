export const EVEN = { speed: 1, strength: 1, shot: 1, control: 1 };

export const TEAMS = [
  {
    id: 'androides', name: 'Androides', color: '#05d9e8', traits: EVEN,
    primary: [0.36, 0.43, 0.54], secondary: [0.012, 0.13, 0.24], glow: [0.02, 0.75, 1],
    keeper: { primary: [0.03, 0.2, 0.3], secondary: [0.3, 0.36, 0.44] },
  },
  {
    id: 'hologramas', name: 'Hologramas', color: '#a97bff', traits: { speed: 1.05, strength: 0.75, shot: 1, control: 1 },
    primary: [0.12, 0.05, 0.3], secondary: [0.05, 0.02, 0.14], glow: [0.36, 0.14, 1],
    keeper: { primary: [0.3, 0.3, 0.5], secondary: [0.2, 0.18, 0.4] },
  },
  {
    id: 'robots', name: 'Robots', color: '#ff9a1f', traits: { speed: 0.94, strength: 1.45, shot: 1, control: 1 },
    primary: [0.42, 0.2, 0.03], secondary: [0.09, 0.09, 0.11], glow: [1, 0.36, 0.01],
    keeper: { primary: [0.1, 0.1, 0.12], secondary: [0.42, 0.2, 0.03] },
  },
  {
    id: 'humanos', name: 'Humanos', color: '#ff2a6d', traits: { speed: 1, strength: 1, shot: 0.82, control: 1.18 },
    primary: [0.26, 0.025, 0.1], secondary: [0.035, 0.03, 0.06], glow: [1, 0.06, 0.32],
    keeper: { primary: [0.045, 0.035, 0.075], secondary: [0.4, 0.04, 0.15] },
  },
  {
    id: 'alienigenas', name: 'Alienígenas', color: '#39ff14', traits: { speed: 1, strength: 1, shot: 1.35, control: 0.86 },
    primary: [0.07, 0.24, 0.13], secondary: [0.02, 0.07, 0.08], glow: [0.12, 1, 0.08],
    keeper: { primary: [0.03, 0.09, 0.12], secondary: [0.12, 0.34, 0.16] },
  },
];
