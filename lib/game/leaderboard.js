import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DATA_DIR = path.join(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'leaderboard.json');
const MAX_ENTRIES = 25;

const SEED_DATA = {
  endless: [
    { id: 'seed-e1', name: 'Mochi', score: 4250, kibble: 48, distance: 680, createdAt: '2026-12-01T10:00:00.000Z' },
    { id: 'seed-e2', name: 'Sora', score: 3120, kibble: 35, distance: 510, createdAt: '2026-12-02T10:00:00.000Z' },
    { id: 'seed-e3', name: 'Tama', score: 2480, kibble: 28, distance: 390, createdAt: '2026-12-03T10:00:00.000Z' },
    { id: 'seed-e4', name: 'Nori', score: 1750, kibble: 21, distance: 265, createdAt: '2026-12-04T10:00:00.000Z' },
  ],
  stages: [
    { id: 'seed-s1', name: 'Mochi', score: 18400, kibble: 210, stage: 10, createdAt: '2026-12-01T10:00:00.000Z' },
    { id: 'seed-s2', name: 'Kuro', score: 14200, kibble: 165, stage: 8, createdAt: '2026-12-02T10:00:00.000Z' },
    { id: 'seed-s3', name: 'Yuzu', score: 9600, kibble: 112, stage: 6, createdAt: '2026-12-03T10:00:00.000Z' },
  ],
};

let memoryStore = null;

function cloneSeed() {
  return {
    endless: SEED_DATA.endless.map((e) => ({ ...e })),
    stages: SEED_DATA.stages.map((e) => ({ ...e })),
  };
}

export function sanitizePlayerName(raw) {
  const cleaned = String(raw ?? '')
    .replace(/[<>`"'&\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 16);
  return cleaned || 'Mochi';
}

export function validateLeaderboardEntry(payload) {
  if (!payload || typeof payload !== 'object') {
    return { valid: false, error: 'Invalid request body' };
  }

  const board = payload.board === 'stages' ? 'stages' : payload.board === 'endless' ? 'endless' : null;
  if (!board) {
    return { valid: false, error: 'Board must be endless or stages' };
  }

  const score = Math.floor(Number(payload.score));
  const kibble = Math.floor(Number(payload.kibble ?? 0));
  const distance = Math.floor(Number(payload.distance ?? 0));
  const stage = Math.floor(Number(payload.stage ?? 1));

  if (!Number.isFinite(score) || score <= 0 || score > 500000) {
    return { valid: false, error: 'Score out of valid range' };
  }
  if (!Number.isFinite(kibble) || kibble < 0 || kibble > 10000) {
    return { valid: false, error: 'Kibble count out of valid range' };
  }
  if (!Number.isFinite(distance) || distance < 0 || distance > 100000) {
    return { valid: false, error: 'Distance out of valid range' };
  }
  if (!Number.isFinite(stage) || stage < 1 || stage > 10) {
    return { valid: false, error: 'Stage out of valid range' };
  }

  const entry = {
    id: `run_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: sanitizePlayerName(payload.name),
    score,
    kibble,
    createdAt: new Date().toISOString(),
  };

  if (board === 'endless') {
    entry.distance = distance;
  } else {
    entry.stage = stage;
  }

  return { valid: true, board, entry };
}

function sortBoard(entries) {
  return [...entries]
    .sort((a, b) => b.score - a.score || b.kibble - a.kibble)
    .slice(0, MAX_ENTRIES);
}

export async function readLeaderboard() {
  if (memoryStore) {
    return {
      endless: sortBoard(memoryStore.endless),
      stages: sortBoard(memoryStore.stages),
    };
  }

  try {
    const raw = await readFile(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    memoryStore = {
      endless: Array.isArray(parsed.endless) ? parsed.endless : cloneSeed().endless,
      stages: Array.isArray(parsed.stages) ? parsed.stages : cloneSeed().stages,
    };
  } catch {
    memoryStore = cloneSeed();
  }

  return {
    endless: sortBoard(memoryStore.endless),
    stages: sortBoard(memoryStore.stages),
  };
}

export async function addLeaderboardEntry(board, entry) {
  const store = await readLeaderboard();
  const nextList = sortBoard([...store[board], entry]);
  const updated = {
    ...store,
    [board]: nextList,
  };
  memoryStore = updated;

  try {
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(STORE_PATH, JSON.stringify(updated, null, 2), 'utf8');
  } catch {
    // Graceful in-memory fallback on read-only serverless filesystems
  }

  const rank = nextList.findIndex((item) => item.id === entry.id) + 1;
  return { leaderboard: updated, rank: rank > 0 ? rank : null };
}
