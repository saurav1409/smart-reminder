export const normalizeRoutineLists = (routineLists) => {
  if (!Array.isArray(routineLists)) return [];

  return routineLists
    .map((routineList, index) => ({
      name: String(routineList?.name || `List ${index + 1}`).trim() || `List ${index + 1}`,
      subTasks: Array.isArray(routineList?.subTasks)
        ? routineList.subTasks.map(subTask => String(subTask || '').trim()).filter(Boolean)
        : [],
    }))
    .filter(routineList => routineList.subTasks.length > 0);
};

export const getRoutineListAt = (routineLists, index = 0) => {
  const lists = normalizeRoutineLists(routineLists);
  if (lists.length === 0) return null;

  const normalizedIndex = Number.isInteger(index)
    ? ((index % lists.length) + lists.length) % lists.length
    : 0;

  return { index: normalizedIndex, list: lists[normalizedIndex] };
};

export const getNextRoutineIndex = (index, count) => {
  if (!Number.isInteger(count) || count <= 0) return 0;

  const currentIndex = Number.isInteger(index)
    ? ((index % count) + count) % count
    : 0;

  return (currentIndex + 1) % count;
};
