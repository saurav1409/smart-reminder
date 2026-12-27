import { shiftLocalDate } from './dateUtils.js';

export const MEAL_SLOTS = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
export const MEAL_TAGS = ['Balanced', 'High Protein', 'Clean', 'Treat'];
export const WATER_PRESETS_ML = [250, 500, 750];

export const DEFAULT_NUTRITION_SETTINGS = {
  waterGoalMl: 3000,
  calorieGoal: 2000,
  proteinGoalG: 120,
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const toNonNegNumber = (val, max = 100000) => {
  if (val === null || val === undefined || val === '') return null;
  const num = typeof val === 'number' ? val : parseFloat(String(val));
  if (!Number.isFinite(num) || num < 0 || num > max) return null;
  return Math.round(num);
};

export const nutritionEntryDocId = (uid, date) => `${uid}_${date}`;
export const nutritionSettingsDocId = (uid) => `${uid}_settings`;

export function normalizeNutritionSettings(raw) {
  const s = { ...DEFAULT_NUTRITION_SETTINGS, ...(raw || {}) };
  const waterGoal = toNonNegNumber(s.waterGoalMl, 10000);
  const calGoal = toNonNegNumber(s.calorieGoal, 10000);
  const proteinGoal = toNonNegNumber(s.proteinGoalG, 500);
  return {
    waterGoalMl: waterGoal && waterGoal >= 500 ? waterGoal : DEFAULT_NUTRITION_SETTINGS.waterGoalMl,
    calorieGoal: calGoal && calGoal >= 500 ? calGoal : DEFAULT_NUTRITION_SETTINGS.calorieGoal,
    proteinGoalG: proteinGoal && proteinGoal >= 10 ? proteinGoal : DEFAULT_NUTRITION_SETTINGS.proteinGoalG,
  };
}

export function normalizeMealItem(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const name = String(raw.name || '').trim().slice(0, 200);
  if (!name) return null;
  const slot = MEAL_SLOTS.includes(raw.slot) ? raw.slot : 'Snack';
  const tag = MEAL_TAGS.includes(raw.tag) ? raw.tag : '';
  const calories = toNonNegNumber(raw.calories, 10000);
  const proteinG = toNonNegNumber(raw.proteinG, 1000);
  return {
    id: String(raw.id || `meal_${raw.at || Date.now()}`).slice(0, 64),
    slot,
    name,
    calories,
    proteinG,
    tag,
    at: Number.isFinite(Number(raw.at)) ? Number(raw.at) : Date.now(),
  };
}

export function splitNutritionDocs(docs = []) {
  let rawSettings = null;
  const byDate = new Map();

  docs.forEach((d) => {
    if (!d) return;
    if (d.kind === 'settings') {
      rawSettings = d;
      return;
    }
    if (typeof d.date !== 'string' || !DATE_RE.test(d.date)) return;
    const waterMl = toNonNegNumber(d.waterMl, 20000) ?? 0;
    const meals = Array.isArray(d.meals)
      ? d.meals.map(normalizeMealItem).filter(Boolean).slice(0, 30)
      : [];
    byDate.set(d.date, {
      id: d.id,
      date: d.date,
      waterMl,
      meals,
      createdAt: d.createdAt ?? null,
      updatedAt: d.updatedAt ?? null,
    });
  });

  const entries = [...byDate.values()].sort((a, b) => b.date.localeCompare(a.date));
  return {
    entries,
    entriesByDate: byDate,
    settings: normalizeNutritionSettings(rawSettings),
    rawSettings,
  };
}

export function computeDayNutritionTotals(entry) {
  const waterMl = toNonNegNumber(entry?.waterMl, 20000) ?? 0;
  const meals = Array.isArray(entry?.meals) ? entry.meals : [];
  let calories = 0;
  let proteinG = 0;
  meals.forEach((m) => {
    if (Number.isFinite(Number(m?.calories))) calories += Number(m.calories);
    if (Number.isFinite(Number(m?.proteinG))) proteinG += Number(m.proteinG);
  });
  return {
    waterMl,
    calories: Math.round(calories),
    proteinG: Math.round(proteinG),
    mealCount: meals.length,
  };
}

export function buildNutritionEntryDoc(uid, date, waterMl, meals = [], createdAt = null) {
  const now = Date.now();
  const safeWater = Math.max(0, Math.min(20000, Math.round(Number(waterMl) || 0)));
  const safeMeals = Array.isArray(meals)
    ? meals.map(normalizeMealItem).filter(Boolean).slice(0, 30)
    : [];
  return {
    userId: uid,
    kind: 'entry',
    date,
    waterMl: safeWater,
    meals: safeMeals,
    createdAt: createdAt ?? now,
    updatedAt: now,
  };
}

export function buildNutritionSettingsDoc(uid, settings) {
  const norm = normalizeNutritionSettings(settings);
  return {
    userId: uid,
    kind: 'settings',
    waterGoalMl: norm.waterGoalMl,
    calorieGoal: norm.calorieGoal,
    proteinGoalG: norm.proteinGoalG,
    updatedAt: Date.now(),
  };
}

export function getRecentUniqueMeals(entries = [], limit = 6) {
  const seen = new Set();
  const result = [];
  for (const entry of entries) {
    const meals = Array.isArray(entry?.meals) ? [...entry.meals].reverse() : [];
    for (const m of meals) {
      const key = `${String(m.name || '').toLowerCase()}|${m.calories ?? ''}|${m.proteinG ?? ''}`;
      if (!seen.has(key) && m.name) {
        seen.add(key);
        result.push(m);
        if (result.length >= limit) return result;
      }
    }
  }
  return result;
}

export function formatWaterLiters(ml = 0) {
  const num = Number(ml) || 0;
  if (num >= 1000) {
    const l = (num / 1000).toFixed(num % 1000 === 0 ? 1 : 2).replace(/0$/, '').replace(/\.$/, '');
    return `${l} L`;
  }
  return `${Math.round(num)} ml`;
}

export function buildNutritionAiExport(entries = [], settings = DEFAULT_NUTRITION_SETTINGS, todayStr, days = 7) {
  const norm = normalizeNutritionSettings(settings);
  const cutoff = shiftLocalDate(todayStr, -(days - 1));
  const recent = entries.filter((e) => e.date >= cutoff && e.date <= todayStr);

  const lines = [
    `# Dayboard Nutrition & Hydration Log (Last ${days} Days)`,
    `Daily Goals: Water ${norm.waterGoalMl} ml | Calories ${norm.calorieGoal} kcal | Protein ${norm.proteinGoalG} g`,
    '',
  ];

  if (recent.length === 0) {
    lines.push('No food or water entries logged in this period.');
    return lines.join('\n');
  }

  recent.forEach((entry) => {
    const totals = computeDayNutritionTotals(entry);
    lines.push(
      `## ${entry.date} — Water: ${totals.waterMl} ml | Calories: ${totals.calories} kcal | Protein: ${totals.proteinG} g`
    );
    if (entry.meals.length === 0) {
      lines.push('- (No meals logged)');
    } else {
      entry.meals.forEach((m) => {
        const macros = [
          m.calories !== null ? `${m.calories} kcal` : null,
          m.proteinG !== null ? `${m.proteinG}g protein` : null,
          m.tag || null,
        ].filter(Boolean);
        lines.push(`- [${m.slot}] ${m.name}${macros.length ? ` (${macros.join(', ')})` : ''}`);
      });
    }
    lines.push('');
  });

  return lines.join('\n').trim();
}
