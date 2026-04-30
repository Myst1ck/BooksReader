export interface IAdaptiveSpeedPolicy {
  getNextSpeed: (currentWpm: number, recentScores: number[]) => number;
};