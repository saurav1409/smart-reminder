import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildNutritionAiExport,
  buildNutritionEntryDoc,
  buildNutritionSettingsDoc,
  computeDayNutritionTotals,
  formatWaterLiters,
  getRecentUniqueMeals,
  splitNutritionDocs,
} from './nutritionUtils.js';

test('splitNutritionDocs separates settings and sorts daily entries newest first', () => {
  const { entries, entriesByDate, settings } = splitNutritionDocs([
    { id: 'u1_settings', kind: 'settings', waterGoalMl: 3500, calorieGoal: 2200, proteinGoalG: 140 },
    {
      id: 'u1_2026-12-26',
      kind: 'entry',
      date: '2026-12-26',
      waterMl: 2000,
      meals: [{ id: 'm1', slot: 'Breakfast', name: '3 Eggs + Oats', calories: 450, proteinG: 28, tag: 'High Protein', at: 100 }],
    },
    {
      id: 'u1_2026-12-27',
      kind: 'entry',
      date: '2026-12-27',
      waterMl: 1250,
      meals: [
        { id: 'm2', slot: 'Lunch', name: 'Chicken Rice Bowl', calories: 650, proteinG: 45, tag: 'Balanced', at: 200 },
        { id: 'm3', slot: 'Snack', name: 'Whey Shake', calories: 140, proteinG: 24, tag: 'High Protein', at: 300 },
      ],
    },
  ]);

  assert.equal(settings.waterGoalMl, 3500);
  assert.equal(settings.proteinGoalG, 140);
  assert.equal(entries.length, 2);
  assert.equal(entries[0].date, '2026-12-27');
  assert.equal(entriesByDate.get('2026-12-27').meals.length, 2);

  const totals = computeDayNutritionTotals(entries[0]);
  assert.deepEqual(totals, { waterMl: 1250, calories: 790, proteinG: 69, mealCount: 2 });
});

test('buildNutritionEntryDoc, recent meals, water formatting, and AI export work cleanly', () => {
  const doc = buildNutritionEntryDoc('u1', '2026-12-27', 2500, [
    { id: '1', slot: 'Breakfast', name: 'Paneer Bhurji', calories: 420, proteinG: 30, tag: 'High Protein', at: 10 },
  ]);
  assert.equal(doc.waterMl, 2500);
  assert.equal(doc.meals.length, 1);

  const settingsDoc = buildNutritionSettingsDoc('u1', { waterGoalMl: 3200, calorieGoal: 2100, proteinGoalG: 130 });
  assert.equal(settingsDoc.kind, 'settings');
  assert.equal(settingsDoc.waterGoalMl, 3200);

  assert.equal(formatWaterLiters(750), '750 ml');
  assert.equal(formatWaterLiters(2500), '2.5 L');

  const recent = getRecentUniqueMeals([doc, doc], 5);
  assert.equal(recent.length, 1);

  const md = buildNutritionAiExport([doc], settingsDoc, '2026-12-27', 7);
  assert.equal(md.includes('Paneer Bhurji (420 kcal, 30g protein, High Protein)'), true);
  assert.equal(md.includes('Water: 2500 ml'), true);
});
