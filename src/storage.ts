import type { PlayerState } from './types';

const STORAGE_KEY = 'learning-rpg-player-v1';

export const initialPlayer: PlayerState = {
  profile: null,
  coins: 120,
  exp: 0,
  completed: [],
  inventory: ['traveler-cloak'],
  equipped: 'traveler-cloak',
  history: [],
  clears: [],
  claimedQuests: [],
  createdAt: new Date().toISOString()
};

export function loadPlayer(): PlayerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialPlayer;
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    return {
      ...initialPlayer,
      ...parsed,
      completed: Array.isArray(parsed.completed) ? parsed.completed : [],
      inventory: Array.isArray(parsed.inventory) ? parsed.inventory : ['traveler-cloak'],
      history: Array.isArray(parsed.history) ? parsed.history : [],
      clears: Array.isArray(parsed.clears) ? parsed.clears : [],
      claimedQuests: Array.isArray(parsed.claimedQuests) ? parsed.claimedQuests : []
    };
  } catch {
    return initialPlayer;
  }
}

export function savePlayer(player: PlayerState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(player));
  } catch {
    // Storage may be unavailable in private browsing or when the quota is full.
  }
}

export function resetPlayer(): void {
  localStorage.removeItem(STORAGE_KEY);
}
