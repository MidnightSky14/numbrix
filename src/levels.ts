import levelData from './data/levels.json';

export type Level = {
  name: string;
  rows: number;
  cols: number;
  /** Barrikaden zwischen zwei benachbarten Feldern. */
  barriers: [number, number][];
  /** [cellIndex, Zahl] – die vorgegebenen Wegpunkte. */
  clues: [number, number][];
};

export type GameLevel = Level & { id: string };

export const LEVELS = (levelData as { levels: Level[] }).levels;
