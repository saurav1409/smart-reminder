import { db } from '../firebase';
import { collection, doc, getDocs, query, where } from 'firebase/firestore';
import { commitOperationsInChunks } from '../services/firestoreUtils';
import { formatLocalDate } from './dateUtils';
import {
  EXCEL_JSON_FIELDS,
  fromExcelRow,
  remapImportedCollections,
  toExcelRow,
} from './excelSerialization';

export async function exportBackupToExcel({
  userId,
  tasks,
  linksAndLists,
  watchlist = [],
  exercisesList,
  medicines = [],
  medicineLogs = [],
  projects = [],
  projectItems = [],
}) {
  const XLSX = await import('xlsx');

  const templatesSnap = await getDocs(query(collection(db, 'templates'), where('userId', '==', userId)));
  const templates = templatesSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet(tasks.map((row) => toExcelRow(row, EXCEL_JSON_FIELDS.tasks))),
    'Tasks'
  );
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(linksAndLists), 'Links');
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet(watchlist.map((row) => toExcelRow(row, EXCEL_JSON_FIELDS.watchlist))),
    'Watchlist'
  );
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet(exercisesList.map((row) => toExcelRow(row, EXCEL_JSON_FIELDS.exercises))),
    'Exercises'
  );
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet(medicines.map((row) => toExcelRow(row, EXCEL_JSON_FIELDS.medicines))),
    'Medicines'
  );
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(medicineLogs), 'MedicineLogs');
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet(templates.map((row) => toExcelRow(row, EXCEL_JSON_FIELDS.templates))),
    'Templates'
  );
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(projects), 'Projects');
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(projectItems), 'ProjectItems');

  XLSX.writeFile(workbook, `dayboard_backup_${formatLocalDate(new Date())}.xlsx`);
}

export async function importBackupFromExcel(file, userId, onConfirm) {
  const XLSX = await import('xlsx');
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });

  const hasSheet = (name) => Boolean(workbook.Sheets[name]);
  const readSheet = (name, jsonFields = []) => {
    const sheet = workbook.Sheets[name];
    if (!sheet) return [];
    return XLSX.utils.sheet_to_json(sheet, { defval: '' }).map((row) => fromExcelRow(row, jsonFields));
  };

  const importedTasks = readSheet('Tasks', EXCEL_JSON_FIELDS.tasks);
  const importedLinks = readSheet('Links');
  const importedWatchlist = readSheet('Watchlist', EXCEL_JSON_FIELDS.watchlist);
  const importedExercises = readSheet('Exercises', EXCEL_JSON_FIELDS.exercises);
  const importedMedicines = readSheet('Medicines', EXCEL_JSON_FIELDS.medicines);
  const importedMedicineLogs = readSheet('MedicineLogs');
  const importedTemplates = readSheet('Templates', EXCEL_JSON_FIELDS.templates);
  const importedProjects = readSheet('Projects');
  const importedProjectItems = readSheet('ProjectItems');

  if (
    importedTasks.length === 0 &&
    importedLinks.length === 0 &&
    importedWatchlist.length === 0 &&
    importedExercises.length === 0 &&
    importedMedicines.length === 0 &&
    importedTemplates.length === 0 &&
    importedProjects.length === 0
  ) {
    return { status: 'empty' };
  }

  if (onConfirm && !onConfirm()) {
    return { status: 'cancelled' };
  }

  const remapped = remapImportedCollections(
    {
      tasks: importedTasks,
      exercises: importedExercises,
      links: importedLinks,
      watchlist: importedWatchlist,
      medicines: importedMedicines,
      medicineLogs: importedMedicineLogs,
      templates: importedTemplates,
      projects: importedProjects,
      projectItems: importedProjectItems,
    },
    (collectionName) => doc(collection(db, collectionName)).id,
    userId
  );

  // Only replace collections that are actually present as sheets in this backup file
  // so older backups (Tasks/Links/Exercises only) never wipe Medicines or Templates.
  const sheetsToReplace = [
    { sheet: 'Tasks', name: 'tasks' },
    { sheet: 'Links', name: 'links_and_lists' },
    { sheet: 'Watchlist', name: 'watchlist' },
    { sheet: 'Exercises', name: 'exercises' },
    { sheet: 'Medicines', name: 'medicines' },
    { sheet: 'MedicineLogs', name: 'medicine_logs' },
    { sheet: 'Templates', name: 'templates' },
    { sheet: 'Projects', name: 'projects' },
    { sheet: 'ProjectItems', name: 'project_items' },
  ].filter(({ sheet }) => hasSheet(sheet));

  const deleteOps = [];
  for (const { name } of sheetsToReplace) {
    const existingSnap = await getDocs(query(collection(db, name), where('userId', '==', userId)));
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

  return { status: 'ok', counts: Object.fromEntries(sheetsToReplace.map(({ name }) => [name, remapped[name].length])) };
}
