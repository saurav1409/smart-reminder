// Pure serialization and ID-remapping helpers for Excel backups (unit-testable without Firebase).

export const EXCEL_JSON_FIELDS = {
  tasks: ['recurrenceData', 'workoutMetrics', 'workoutLogs', 'habitLogs', 'skippedDates', 'completedDates', 'routineLists', 'tags', 'progressNotes', 'attachments'],
  exercises: ['recurrenceData'],
  medicines: ['times', 'recurrenceData'],
  templates: ['subTasks'],
  watchlist: ['seasonEpisodes'],
};

export const toExcelRow = (record, jsonFields = []) => {
  const row = { ...record };
  jsonFields.forEach((field) => {
    if (row[field] !== undefined && row[field] !== null) {
      row[field] = JSON.stringify(row[field]);
    }
  });
  return row;
};

export const fromExcelRow = (row, jsonFields = []) => {
  const record = { ...row };
  jsonFields.forEach((field) => {
    if (typeof record[field] === 'string' && record[field].trim()) {
      try {
        record[field] = JSON.parse(record[field]);
      } catch {
        // Keep raw string if it wasn't JSON (e.g., plain string recurrenceData like "Monday")
      }
    } else if (record[field] === '') {
      delete record[field];
    }
  });
  return record;
};

const makeDoseKey = (medicineId, dateStr, hhmm) =>
  `${medicineId}_${dateStr}_${String(hhmm || '').replace(':', '')}`;

/**
 * Remaps foreign keys (`parentId`, `exerciseId`, `medicineId`) when importing backup rows
 * into fresh Firestore documents so subtasks, workouts, and medicine logs stay linked.
 */
export function remapImportedCollections(
  { tasks = [], exercises = [], links = [], watchlist = [], medicines = [], medicineLogs = [], templates = [], projects = [], projectItems = [] },
  allocateId,
  userId
) {
  const exerciseIdMap = new Map();
  const remappedExercises = exercises.map((row) => {
    const { id: oldId, ...rest } = row;
    const newId = allocateId('exercises');
    if (oldId) exerciseIdMap.set(String(oldId), newId);
    return { id: newId, data: { ...rest, userId } };
  });

  const taskIdMap = new Map();
  const preallocatedTasks = tasks.map((row) => {
    const { id: oldId, ...rest } = row;
    const newId = allocateId('tasks');
    if (oldId) taskIdMap.set(String(oldId), newId);
    return { id: newId, rest };
  });

  const remappedTasks = preallocatedTasks.map(({ id, rest }) => {
    const data = { ...rest, userId };
    if (data.parentId) {
      data.parentId = taskIdMap.get(String(data.parentId)) || null;
    } else if (data.parentId === '') {
      data.parentId = null;
    }
    if (data.exerciseId) {
      data.exerciseId = exerciseIdMap.get(String(data.exerciseId)) || null;
    } else if (data.exerciseId === '') {
      data.exerciseId = null;
    }
    if (data.officerId === '' || data.officerId === undefined) {
      if ('officerId' in data) data.officerId = null;
    } else if (data.officerId !== null) {
      const parsedOfficerId = Number(data.officerId);
      data.officerId = Number.isInteger(parsedOfficerId) && parsedOfficerId >= 0 ? parsedOfficerId : null;
    }
    return { id, data };
  });

  const medicineIdMap = new Map();
  const remappedMedicines = medicines.map((row) => {
    const { id: oldId, ...rest } = row;
    const newId = allocateId('medicines');
    if (oldId) medicineIdMap.set(String(oldId), newId);
    return { id: newId, data: { ...rest, userId } };
  });

  const remappedMedicineLogs = medicineLogs.map((row) => {
    const { id: oldId, ...rest } = row;
    const mappedMedicineId = rest.medicineId
      ? (medicineIdMap.get(String(rest.medicineId)) || String(rest.medicineId))
      : '';
    const newId = (mappedMedicineId && rest.date && rest.scheduledTime)
      ? makeDoseKey(mappedMedicineId, rest.date, rest.scheduledTime)
      : allocateId('medicine_logs');
    return {
      id: newId,
      data: { ...rest, medicineId: mappedMedicineId, userId },
    };
  });

  const remappedLinks = links.map((row) => {
    const { id: _oldId, ...rest } = row;
    return { id: allocateId('links_and_lists'), data: { ...rest, userId } };
  });

  const remappedWatchlist = watchlist.map((row) => {
    const { id: _oldId, ...rest } = row;
    return { id: allocateId('watchlist'), data: { ...rest, userId } };
  });

  const remappedTemplates = templates.map((row) => {
    const { id: _oldId, ...rest } = row;
    return { id: allocateId('templates'), data: { ...rest, userId } };
  });

  const projectIdMap = new Map();
  const remappedProjects = projects.map((row) => {
    const { id: oldId, ...rest } = row;
    const newId = allocateId('projects');
    if (oldId) projectIdMap.set(String(oldId), newId);
    return { id: newId, data: { ...rest, userId } };
  });

  // Items whose project isn't in the backup would be unreachable, so they are left out.
  const remappedProjectItems = projectItems
    .filter((row) => projectIdMap.has(String(row.projectId)))
    .map((row) => {
      const { id: _oldId, ...rest } = row;
      return {
        id: allocateId('project_items'),
        data: { ...rest, projectId: projectIdMap.get(String(rest.projectId)), userId },
      };
    });

  return {
    projects: remappedProjects,
    project_items: remappedProjectItems,
    tasks: remappedTasks,
    exercises: remappedExercises,
    links_and_lists: remappedLinks,
    watchlist: remappedWatchlist,
    medicines: remappedMedicines,
    medicine_logs: remappedMedicineLogs,
    templates: remappedTemplates,
  };
}
