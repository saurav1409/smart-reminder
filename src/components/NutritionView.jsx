import { useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Droplets,
  Flame,
  Minus,
  Plus,
  RotateCcw,
  Settings2,
  Sparkles,
  Trash2,
  Utensils,
  X,
  Zap,
} from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import ModalShell from './ModalShell';
import { formatLocalDate, shiftLocalDate } from '../utils/dateUtils';
import {
  MEAL_SLOTS,
  MEAL_TAGS,
  WATER_PRESETS_ML,
  buildNutritionAiExport,
  buildNutritionEntryDoc,
  buildNutritionSettingsDoc,
  computeDayNutritionTotals,
  formatWaterLiters,
  getRecentUniqueMeals,
  normalizeMealItem,
  nutritionEntryDocId,
  nutritionSettingsDocId,
  splitNutritionDocs,
} from '../utils/nutritionUtils';

const TAG_STYLE = {
  'High Protein': 'bg-violet-soft text-violet',
  Clean: 'bg-teal-soft text-teal-dark',
  Balanced: 'bg-mist text-ink-soft',
  Treat: 'bg-amber-soft text-amber-dark',
};

const getDefaultSlot = () => {
  const hr = new Date().getHours();
  if (hr < 11) return 'Breakfast';
  if (hr < 15) return 'Lunch';
  if (hr < 18) return 'Snack';
  return 'Dinner';
};

export default function NutritionView({ user, nutritionDocs = [] }) {
  const todayStr = formatLocalDate(new Date());
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [slot, setSlot] = useState(getDefaultSlot);
  const [mealName, setMealName] = useState('');
  const [calories, setCalories] = useState('');
  const [proteinG, setProteinG] = useState('');
  const [tag, setTag] = useState('Balanced');
  const [saving, setSaving] = useState(false);
  const [copiedAi, setCopiedAi] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [flash, setFlash] = useState('');
  const flashTimer = useRef(null);

  const { entries, entriesByDate, settings } = useMemo(
    () => splitNutritionDocs(nutritionDocs),
    [nutritionDocs]
  );

  const [draftWaterGoal, setDraftWaterGoal] = useState(String(settings.waterGoalMl));
  const [draftCalGoal, setDraftCalGoal] = useState(String(settings.calorieGoal));
  const [draftProteinGoal, setDraftProteinGoal] = useState(String(settings.proteinGoalG));

  const activeEntry = entriesByDate.get(selectedDate) || null;
  const totals = useMemo(() => computeDayNutritionTotals(activeEntry), [activeEntry]);
  const recentMeals = useMemo(() => getRecentUniqueMeals(entries, 6), [entries]);

  const showFlash = (msg) => {
    setFlash(msg);
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash(''), 2600);
  };

  const persistDayEntry = async (nextWaterMl, nextMeals) => {
    if (!user) return;
    const payload = buildNutritionEntryDoc(
      user.uid,
      selectedDate,
      nextWaterMl,
      nextMeals,
      activeEntry?.createdAt ?? null
    );
    const write = setDoc(doc(db, 'nutrition_logs', nutritionEntryDocId(user.uid, selectedDate)), payload);
    if (navigator.onLine === false) {
      write.catch((err) => console.error('nutrition save:', err));
    } else {
      await write;
    }
  };

  const handleAdjustWater = async (deltaMl) => {
    const currentWater = activeEntry?.waterMl || 0;
    const nextWater = Math.max(0, Math.min(20000, currentWater + deltaMl));
    if (nextWater === currentWater) return;
    try {
      await persistDayEntry(nextWater, activeEntry?.meals || []);
    } catch (err) {
      console.error('water adjust failed:', err);
      showFlash('Could not save water intake');
    }
  };

  const handleAddMeal = async (e) => {
    e?.preventDefault?.();
    const cleanName = mealName.trim();
    if (!cleanName || saving || !user) return;
    if ((activeEntry?.meals?.length || 0) >= 30) {
      showFlash('Daily limit of 30 meals reached');
      return;
    }

    const newMeal = normalizeMealItem({
      id: `meal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      slot,
      name: cleanName,
      calories: calories === '' ? null : Number(calories),
      proteinG: proteinG === '' ? null : Number(proteinG),
      tag,
      at: Date.now(),
    });
    if (!newMeal) return;

    setSaving(true);
    try {
      const nextMeals = [...(activeEntry?.meals || []), newMeal];
      await persistDayEntry(activeEntry?.waterMl || 0, nextMeals);
      setMealName('');
      setCalories('');
      setProteinG('');
      showFlash(`Added ${newMeal.name}`);
    } catch (err) {
      console.error('add meal failed:', err);
      showFlash('Could not save meal');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickRepeatMeal = async (templateMeal) => {
    if (!templateMeal || saving || !user) return;
    if ((activeEntry?.meals?.length || 0) >= 30) {
      showFlash('Daily limit of 30 meals reached');
      return;
    }
    const newMeal = normalizeMealItem({
      ...templateMeal,
      id: `meal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      slot,
      at: Date.now(),
    });
    if (!newMeal) return;
    setSaving(true);
    try {
      const nextMeals = [...(activeEntry?.meals || []), newMeal];
      await persistDayEntry(activeEntry?.waterMl || 0, nextMeals);
      showFlash(`Logged ${newMeal.name}`);
    } catch (err) {
      console.error('quick repeat meal failed:', err);
      showFlash('Could not save meal');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMeal = async (mealId) => {
    if (!activeEntry) return;
    const nextMeals = activeEntry.meals.filter((m) => m.id !== mealId);
    try {
      await persistDayEntry(activeEntry.waterMl || 0, nextMeals);
    } catch (err) {
      console.error('delete meal failed:', err);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    if (!user) return;
    const payload = buildNutritionSettingsDoc(user.uid, {
      waterGoalMl: Number(draftWaterGoal),
      calorieGoal: Number(draftCalGoal),
      proteinGoalG: Number(draftProteinGoal),
    });
    try {
      await setDoc(doc(db, 'nutrition_logs', nutritionSettingsDocId(user.uid)), payload);
      setSettingsOpen(false);
      showFlash('Nutrition goals updated');
    } catch (err) {
      console.error('save nutrition settings failed:', err);
      showFlash('Could not save goals');
    }
  };

  const handleCopyAi = async () => {
    const text = buildNutritionAiExport(entries, settings, todayStr, 7);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAi(true);
      window.setTimeout(() => setCopiedAi(false), 2200);
    } catch {
      window.prompt('Copy nutrition log:', text);
    }
  };

  const waterPct = Math.min(100, Math.round((totals.waterMl / settings.waterGoalMl) * 100));
  const calPct = Math.min(100, Math.round((totals.calories / settings.calorieGoal) * 100));
  const proteinPct = Math.min(100, Math.round((totals.proteinG / settings.proteinGoalG) * 100));

  const openSettings = () => {
    setDraftWaterGoal(String(settings.waterGoalMl));
    setDraftCalGoal(String(settings.calorieGoal));
    setDraftProteinGoal(String(settings.proteinGoalG));
    setSettingsOpen(true);
  };

  return (
    <div className="space-y-5">
      {/* Top Bar: Date Nav + Goals + Copy for AI */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="inline-flex items-center gap-1 rounded-xl bg-mist p-1">
          <button
            type="button"
            onClick={() => setSelectedDate(shiftLocalDate(selectedDate, -1))}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-soft hover:bg-paper hover:text-ink transition cursor-pointer"
            aria-label="Previous day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <input
            type="date"
            value={selectedDate}
            max={todayStr}
            onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
            aria-label="Selected date"
            className="bg-transparent text-xs sm:text-sm font-bold text-ink px-2 py-1 outline-none cursor-pointer"
          />
          <button
            type="button"
            disabled={selectedDate >= todayStr}
            onClick={() => setSelectedDate(shiftLocalDate(selectedDate, 1))}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-soft hover:bg-paper hover:text-ink transition cursor-pointer disabled:opacity-35"
            aria-label="Next day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          {selectedDate !== todayStr && (
            <button
              type="button"
              onClick={() => setSelectedDate(todayStr)}
              className="px-2.5 h-8 rounded-lg bg-paper text-teal-dark text-xs font-bold shadow-2xs cursor-pointer"
            >
              Today
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyAi}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-violet-soft text-violet text-xs font-bold hover:brightness-95 transition cursor-pointer"
          >
            {copiedAi ? <Check className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
            {copiedAi ? 'Copied!' : 'Copy for AI'}
          </button>
          <button
            type="button"
            onClick={openSettings}
            className="h-9 w-9 rounded-xl bg-mist text-ink-soft hover:bg-line hover:text-ink transition flex items-center justify-center cursor-pointer"
            title="Daily water, calorie & protein goals"
            aria-label="Nutrition goals"
          >
            <Settings2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Hydration + Macros Overview */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-3.5">
        {/* Water Card */}
        <div className="rounded-2xl border border-line bg-paper p-4 shadow-2xs flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-teal-soft text-teal-dark flex items-center justify-center">
                <Droplets className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-ink-faint">Hydration</p>
                <p className="font-display text-lg font-extrabold text-ink tabular-nums leading-tight">
                  {formatWaterLiters(totals.waterMl)}{' '}
                  <span className="text-xs font-semibold text-ink-faint">/ {formatWaterLiters(settings.waterGoalMl)}</span>
                </p>
              </div>
            </div>
            <span className="font-mono text-xs font-bold text-teal-dark tabular-nums">{waterPct}%</span>
          </div>

          <div className="h-2 rounded-full bg-mist overflow-hidden">
            <div
              className="h-full rounded-full bg-teal transition-all duration-300"
              style={{ width: `${waterPct}%` }}
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {WATER_PRESETS_ML.map((ml) => (
              <button
                key={ml}
                type="button"
                onClick={() => handleAdjustWater(ml)}
                className="flex-1 min-w-[64px] h-9 rounded-xl bg-teal-soft/70 text-teal-dark hover:bg-teal hover:text-white text-xs font-bold transition active:scale-95 cursor-pointer"
              >
                +{ml} ml
              </button>
            ))}
            <button
              type="button"
              disabled={totals.waterMl <= 0}
              onClick={() => handleAdjustWater(-250)}
              className="w-9 h-9 rounded-xl bg-mist text-ink-soft hover:bg-line transition flex items-center justify-center cursor-pointer disabled:opacity-35"
              title="Undo 250 ml"
              aria-label="Subtract 250 ml"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Calories Card */}
        <div className="rounded-2xl border border-line bg-paper p-4 shadow-2xs flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-amber-soft text-amber-dark flex items-center justify-center">
                <Flame className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-ink-faint">Calories</p>
                <p className="font-display text-lg font-extrabold text-ink tabular-nums leading-tight">
                  {totals.calories}{' '}
                  <span className="text-xs font-semibold text-ink-faint">/ {settings.calorieGoal} kcal</span>
                </p>
              </div>
            </div>
            <span className="font-mono text-xs font-bold text-amber-dark tabular-nums">{calPct}%</span>
          </div>
          <div className="h-2 rounded-full bg-mist overflow-hidden">
            <div
              className="h-full rounded-full bg-amber transition-all duration-300"
              style={{ width: `${calPct}%` }}
            />
          </div>
          <p className="text-[11px] text-ink-faint">
            {totals.calories <= settings.calorieGoal
              ? `${settings.calorieGoal - totals.calories} kcal remaining`
              : `${totals.calories - settings.calorieGoal} kcal over target`}
          </p>
        </div>

        {/* Protein Card */}
        <div className="rounded-2xl border border-line bg-paper p-4 shadow-2xs flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-violet-soft text-violet flex items-center justify-center">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-ink-faint">Protein</p>
                <p className="font-display text-lg font-extrabold text-ink tabular-nums leading-tight">
                  {totals.proteinG}g{' '}
                  <span className="text-xs font-semibold text-ink-faint">/ {settings.proteinGoalG}g</span>
                </p>
              </div>
            </div>
            <span className="font-mono text-xs font-bold text-violet tabular-nums">{proteinPct}%</span>
          </div>
          <div className="h-2 rounded-full bg-mist overflow-hidden">
            <div
              className="h-full rounded-full bg-violet transition-all duration-300"
              style={{ width: `${proteinPct}%` }}
            />
          </div>
          <p className="text-[11px] text-ink-faint">
            {totals.proteinG >= settings.proteinGoalG
              ? 'Protein goal hit!'
              : `${settings.proteinGoalG - totals.proteinG}g to reach daily target`}
          </p>
        </div>
      </div>

      {/* Quick Meal Logger */}
      <form
        onSubmit={handleAddMeal}
        className="rounded-2xl border border-line bg-mist/40 p-4 sm:p-5 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Utensils className="w-4 h-4 text-teal-dark" />
            <span className="font-display font-bold text-sm text-ink">Log Food / Meal</span>
          </div>
          <div className="inline-flex rounded-xl bg-mist p-1 gap-0.5">
            {MEAL_SLOTS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSlot(s)}
                className={`px-2.5 h-7 rounded-lg text-xs font-bold transition cursor-pointer ${
                  slot === s ? 'bg-paper text-ink shadow-2xs' : 'text-ink-faint hover:text-ink'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1.8fr)_110px_110px_auto] gap-2.5">
          <input
            type="text"
            required
            maxLength={200}
            value={mealName}
            onChange={(e) => setMealName(e.target.value)}
            placeholder="What did you eat? (e.g. 3 boiled eggs + oats)"
            className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-teal"
          />
          <input
            type="number"
            min="0"
            max="10000"
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
            placeholder="kcal (opt)"
            aria-label="Estimated calories"
            className="w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-teal"
          />
          <input
            type="number"
            min="0"
            max="1000"
            value={proteinG}
            onChange={(e) => setProteinG(e.target.value)}
            placeholder="Protein g"
            aria-label="Protein in grams"
            className="w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-teal"
          />
          <button
            type="submit"
            disabled={saving || !mealName.trim()}
            className="h-10 sm:h-auto px-4 rounded-xl bg-teal text-white text-xs sm:text-sm font-bold hover:brightness-105 active:scale-95 transition cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-mono uppercase tracking-wider text-ink-faint mr-1">Tag:</span>
            {MEAL_TAGS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTag(t)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                  tag === t ? 'bg-ink text-paper' : 'bg-paper border border-line text-ink-soft hover:text-ink'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          {flash && <span className="text-xs font-semibold text-teal-dark">{flash}</span>}
        </div>

        {recentMeals.length > 0 && (
          <div className="pt-2 border-t border-line/70 flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-faint mr-1">
              <RotateCcw className="w-3 h-3" />
              Quick repeat:
            </span>
            {recentMeals.map((m) => (
              <button
                key={m.id}
                type="button"
                disabled={saving}
                onClick={() => handleQuickRepeatMeal(m)}
                className="px-2.5 py-1 rounded-full bg-paper border border-line text-[11px] font-semibold text-ink-soft hover:border-teal hover:text-teal-dark transition cursor-pointer"
                title={`Tap to log again under ${slot}`}
              >
                + {m.name}
                {m.proteinG ? ` (${m.proteinG}g P)` : ''}
              </button>
            ))}
          </div>
        )}
      </form>

      {/* Meals List */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-bold text-base text-ink m-0">
            Meals Logged ({totals.mealCount})
          </h3>
          {entries.length > 0 && (
            <span className="text-xs text-ink-faint">
              {entries.length} day{entries.length === 1 ? '' : 's'} tracked
            </span>
          )}
        </div>

        {!activeEntry || activeEntry.meals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-mist/30 py-8 px-4 text-center text-xs text-ink-faint">
            No meals logged for {selectedDate === todayStr ? 'today' : selectedDate} yet. Add a quick meal above!
          </div>
        ) : (
          <ul className="space-y-2">
            {activeEntry.meals.map((meal) => (
              <li
                key={meal.id}
                className="hover-lift rounded-2xl border border-line bg-paper px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-0.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-mist text-ink-soft font-bold">
                      {meal.slot}
                    </span>
                    {meal.tag && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          TAG_STYLE[meal.tag] || 'bg-mist text-ink-soft'
                        }`}
                      >
                        {meal.tag}
                      </span>
                    )}
                    <span className="font-semibold text-sm text-ink truncate">{meal.name}</span>
                  </div>
                  {(meal.calories !== null || meal.proteinG !== null) && (
                    <div className="flex items-center gap-3 text-xs text-ink-faint font-mono mt-0.5">
                      {meal.calories !== null && <span>{meal.calories} kcal</span>}
                      {meal.proteinG !== null && <span className="text-violet font-semibold">{meal.proteinG}g protein</span>}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteMeal(meal.id)}
                  className="w-8 h-8 rounded-lg text-ink-faint hover:text-coral hover:bg-coral-soft/70 transition flex items-center justify-center flex-none cursor-pointer"
                  aria-label={`Delete ${meal.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Goals Settings Modal */}
      <ModalShell
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        ariaLabel="Daily nutrition goals"
        maxWidthClass="max-w-sm"
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-line">
          <h3 className="font-display font-bold text-lg text-ink m-0">Daily Nutrition Goals</h3>
          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            className="w-8 h-8 rounded-full bg-mist text-ink-faint hover:text-ink flex items-center justify-center cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSaveSettings} className="space-y-3.5">
          <div>
            <label className="block font-mono text-[10.5px] uppercase tracking-wider text-ink-faint mb-1">
              Water Goal (ml)
            </label>
            <input
              type="number"
              min="500"
              max="10000"
              step="250"
              value={draftWaterGoal}
              onChange={(e) => setDraftWaterGoal(e.target.value)}
              className="w-full rounded-xl border border-line bg-mist px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-teal"
            />
          </div>
          <div>
            <label className="block font-mono text-[10.5px] uppercase tracking-wider text-ink-faint mb-1">
              Calorie Target (kcal)
            </label>
            <input
              type="number"
              min="500"
              max="10000"
              step="50"
              value={draftCalGoal}
              onChange={(e) => setDraftCalGoal(e.target.value)}
              className="w-full rounded-xl border border-line bg-mist px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-teal"
            />
          </div>
          <div>
            <label className="block font-mono text-[10.5px] uppercase tracking-wider text-ink-faint mb-1">
              Protein Target (g)
            </label>
            <input
              type="number"
              min="10"
              max="500"
              step="5"
              value={draftProteinGoal}
              onChange={(e) => setDraftProteinGoal(e.target.value)}
              className="w-full rounded-xl border border-line bg-mist px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-teal"
            />
          </div>
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className="flex-1 py-2.5 rounded-xl bg-mist text-ink-soft text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-teal text-white text-sm font-bold cursor-pointer"
            >
              Save Goals
            </button>
          </div>
        </form>
      </ModalShell>
    </div>
  );
}
