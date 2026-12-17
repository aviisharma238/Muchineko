const STORAGE_KEY = 'muchineko_save_v2';
const LEGACY_KEY = 'muchineko_save_v1';

export function createDefaultSave() {
  return {
    bestEndlessScore: 0,
    bestEndlessKibble: 0,
    unlockedStage: 0,
    stageStars: {},
    stageBestScore: {},
    language: 'en',
    muted: false,
  };
}

export function loadSaveData() {
  if (typeof window === 'undefined') {
    return createDefaultSave();
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        bestEndlessScore: parsed.bestEndlessScore ?? 0,
        bestEndlessKibble: parsed.bestEndlessKibble ?? 0,
        unlockedStage: parsed.unlockedStage ?? 0,
        stageStars: parsed.stageStars ?? {},
        stageBestScore: parsed.stageBestScore ?? {},
        language: parsed.language === 'jp' ? 'jp' : 'en',
        muted: Boolean(parsed.muted),
      };
    }

    // Migrate scores/unlocks from v1 if present, keeping English as default language
    const legacyRaw = localStorage.getItem(LEGACY_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      return {
        bestEndlessScore: legacy.bestEndlessScore ?? 0,
        bestEndlessKibble: legacy.bestEndlessKibble ?? 0,
        unlockedStage: legacy.unlockedStage ?? 0,
        stageStars: legacy.stageStars ?? {},
        stageBestScore: legacy.stageBestScore ?? {},
        language: 'en',
        muted: Boolean(legacy.muted),
      };
    }

    return createDefaultSave();
  } catch {
    return createDefaultSave();
  }
}

export function persistSaveData(data) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota issues
  }
}
