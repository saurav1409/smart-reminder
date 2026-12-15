import { ao as __vitePreload, d as db, f as formatLocalDate, ap as commitOperationsInChunks } from "./index-BsatbKzl.js";
import { D as getDocs, v as query, x as where, k as collection, j as doc } from "./firebase-vendor-DC1CDvxu.js";
import "./react-vendor-CciThgMB.js";
const EXCEL_JSON_FIELDS = {
  tasks: ["recurrenceData", "workoutMetrics", "workoutLogs", "habitLogs", "skippedDates", "completedDates", "routineLists", "tags", "progressNotes"],
  exercises: ["recurrenceData"],
  medicines: ["times", "recurrenceData"],
  templates: ["subTasks"],
  watchlist: ["seasonEpisodes"]
};
const toExcelRow = (record, jsonFields = []) => {
  const row = { ...record };
  jsonFields.forEach((field) => {
    if (row[field] !== void 0 && row[field] !== null) {
      row[field] = JSON.stringify(row[field]);
    }
  });
  return row;
};
const fromExcelRow = (row, jsonFields = []) => {
  const record = { ...row };
  jsonFields.forEach((field) => {
    if (typeof record[field] === "string" && record[field].trim()) {
      try {
        record[field] = JSON.parse(record[field]);
      } catch {
      }
    } else if (record[field] === "") {
      delete record[field];
    }
  });
  return record;
};
const makeDoseKey = (medicineId, dateStr, hhmm) => `${medicineId}_${dateStr}_${String(hhmm || "").replace(":", "")}`;
function remapImportedCollections({ tasks = [], exercises = [], links = [], watchlist = [], medicines = [], medicineLogs = [], templates = [] }, allocateId, userId) {
  const exerciseIdMap = /* @__PURE__ */ new Map();
  const remappedExercises = exercises.map((row) => {
    const { id: oldId, ...rest } = row;
    const newId = allocateId("exercises");
    if (oldId) exerciseIdMap.set(String(oldId), newId);
    return { id: newId, data: { ...rest, userId } };
  });
  const taskIdMap = /* @__PURE__ */ new Map();
  const preallocatedTasks = tasks.map((row) => {
    const { id: oldId, ...rest } = row;
    const newId = allocateId("tasks");
    if (oldId) taskIdMap.set(String(oldId), newId);
    return { id: newId, rest };
  });
  const remappedTasks = preallocatedTasks.map(({ id, rest }) => {
    const data = { ...rest, userId };
    if (data.parentId) {
      data.parentId = taskIdMap.get(String(data.parentId)) || null;
    } else if (data.parentId === "") {
      data.parentId = null;
    }
    if (data.exerciseId) {
      data.exerciseId = exerciseIdMap.get(String(data.exerciseId)) || null;
    } else if (data.exerciseId === "") {
      data.exerciseId = null;
    }
    if (data.officerId === "" || data.officerId === void 0) {
      if ("officerId" in data) data.officerId = null;
    } else if (data.officerId !== null) {
      const parsedOfficerId = Number(data.officerId);
      data.officerId = Number.isInteger(parsedOfficerId) && parsedOfficerId >= 0 ? parsedOfficerId : null;
    }
    return { id, data };
  });
  const medicineIdMap = /* @__PURE__ */ new Map();
  const remappedMedicines = medicines.map((row) => {
    const { id: oldId, ...rest } = row;
    const newId = allocateId("medicines");
    if (oldId) medicineIdMap.set(String(oldId), newId);
    return { id: newId, data: { ...rest, userId } };
  });
  const remappedMedicineLogs = medicineLogs.map((row) => {
    const { id: oldId, ...rest } = row;
    const mappedMedicineId = rest.medicineId ? medicineIdMap.get(String(rest.medicineId)) || String(rest.medicineId) : "";
    const newId = mappedMedicineId && rest.date && rest.scheduledTime ? makeDoseKey(mappedMedicineId, rest.date, rest.scheduledTime) : allocateId("medicine_logs");
    return {
      id: newId,
      data: { ...rest, medicineId: mappedMedicineId, userId }
    };
  });
  const remappedLinks = links.map((row) => {
    const { id: _oldId, ...rest } = row;
    return { id: allocateId("links_and_lists"), data: { ...rest, userId } };
  });
  const remappedWatchlist = watchlist.map((row) => {
    const { id: _oldId, ...rest } = row;
    return { id: allocateId("watchlist"), data: { ...rest, userId } };
  });
  const remappedTemplates = templates.map((row) => {
    const { id: _oldId, ...rest } = row;
    return { id: allocateId("templates"), data: { ...rest, userId } };
  });
  return {
    tasks: remappedTasks,
    exercises: remappedExercises,
    links_and_lists: remappedLinks,
    watchlist: remappedWatchlist,
    medicines: remappedMedicines,
    medicine_logs: remappedMedicineLogs,
    templates: remappedTemplates
  };
}
async function exportBackupToExcel({
  userId,
  tasks,
  linksAndLists,
  watchlist = [],
  exercisesList,
  medicines = [],
  medicineLogs = []
}) {
  const XLSX = await __vitePreload(() => import("./xlsx-CCGMQF0C.js"), true ? [] : void 0);
  const templatesSnap = await getDocs(query(collection(db, "templates"), where("userId", "==", userId)));
  const templates = templatesSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet(tasks.map((row) => toExcelRow(row, EXCEL_JSON_FIELDS.tasks))),
    "Tasks"
  );
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(linksAndLists), "Links");
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet(watchlist.map((row) => toExcelRow(row, EXCEL_JSON_FIELDS.watchlist))),
    "Watchlist"
  );
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet(exercisesList.map((row) => toExcelRow(row, EXCEL_JSON_FIELDS.exercises))),
    "Exercises"
  );
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet(medicines.map((row) => toExcelRow(row, EXCEL_JSON_FIELDS.medicines))),
    "Medicines"
  );
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(medicineLogs), "MedicineLogs");
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet(templates.map((row) => toExcelRow(row, EXCEL_JSON_FIELDS.templates))),
    "Templates"
  );
  XLSX.writeFile(workbook, `dayboard_backup_${formatLocalDate(/* @__PURE__ */ new Date())}.xlsx`);
}
async function importBackupFromExcel(file, userId, onConfirm) {
  const XLSX = await __vitePreload(() => import("./xlsx-CCGMQF0C.js"), true ? [] : void 0);
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const hasSheet = (name) => Boolean(workbook.Sheets[name]);
  const readSheet = (name, jsonFields = []) => {
    const sheet = workbook.Sheets[name];
    if (!sheet) return [];
    return XLSX.utils.sheet_to_json(sheet, { defval: "" }).map((row) => fromExcelRow(row, jsonFields));
  };
  const importedTasks = readSheet("Tasks", EXCEL_JSON_FIELDS.tasks);
  const importedLinks = readSheet("Links");
  const importedWatchlist = readSheet("Watchlist", EXCEL_JSON_FIELDS.watchlist);
  const importedExercises = readSheet("Exercises", EXCEL_JSON_FIELDS.exercises);
  const importedMedicines = readSheet("Medicines", EXCEL_JSON_FIELDS.medicines);
  const importedMedicineLogs = readSheet("MedicineLogs");
  const importedTemplates = readSheet("Templates", EXCEL_JSON_FIELDS.templates);
  if (importedTasks.length === 0 && importedLinks.length === 0 && importedWatchlist.length === 0 && importedExercises.length === 0 && importedMedicines.length === 0 && importedTemplates.length === 0) {
    return { status: "empty" };
  }
  if (onConfirm && !onConfirm()) {
    return { status: "cancelled" };
  }
  const remapped = remapImportedCollections(
    {
      tasks: importedTasks,
      exercises: importedExercises,
      links: importedLinks,
      watchlist: importedWatchlist,
      medicines: importedMedicines,
      medicineLogs: importedMedicineLogs,
      templates: importedTemplates
    },
    (collectionName) => doc(collection(db, collectionName)).id,
    userId
  );
  const sheetsToReplace = [
    { sheet: "Tasks", name: "tasks" },
    { sheet: "Links", name: "links_and_lists" },
    { sheet: "Watchlist", name: "watchlist" },
    { sheet: "Exercises", name: "exercises" },
    { sheet: "Medicines", name: "medicines" },
    { sheet: "MedicineLogs", name: "medicine_logs" },
    { sheet: "Templates", name: "templates" }
  ].filter(({ sheet }) => hasSheet(sheet));
  const deleteOps = [];
  for (const { name } of sheetsToReplace) {
    const existingSnap = await getDocs(query(collection(db, name), where("userId", "==", userId)));
    existingSnap.forEach((existingDoc) => {
      deleteOps.push((batch) => batch.delete(existingDoc.ref));
    });
  }
  const insertOps = [];
  for (const { name } of sheetsToReplace) {
    const records = remapped[name] || [];
    records.forEach(({ id, data }) => {
      insertOps.push((batch) => batch.set(doc(db, name, id), data));
    });
  }
  await commitOperationsInChunks(deleteOps);
  await commitOperationsInChunks(insertOps);
  return { status: "ok", counts: Object.fromEntries(sheetsToReplace.map(({ name }) => [name, remapped[name].length])) };
}
export {
  exportBackupToExcel,
  importBackupFromExcel
};
