import levelData from './data/levels.json';

export type GameMode = 'grid' | 'cube';

export type Level = {
  name: string;
  rows: number;
  cols: number;
  /** Barrikaden zwischen zwei benachbarten Feldern. */
  barriers: [number, number][];
  /** [cellIndex, Zahl] – die vorgegebenen Wegpunkte. */
  clues: [number, number][];
};

/** Würfel-Level: sechs Flächen mit je n×n Feldern. */
export type CubeLevel = {
  kind: 'cube';
  name: string;
  n: number;
  rows: number;
  cols: number;
  barriers: [number, number][];
  clues: [number, number][];
  /** Der Pfad, mit dem das Level gebaut wurde. Er hilft dem Tipp. */
  solution: number[];
};

export type GameLevel = (Level & { id: string; kind?: 'grid' }) | (CubeLevel & { id: string });

export const LEVELS = (levelData as { levels: Level[] }).levels;
