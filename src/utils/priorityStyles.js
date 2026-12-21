/**
 * One colour per priority, used on the checkbox and label. The hues stay clear of the ones that
 * colour whole Work rows (red / amber / yellow / teal / violet), which mean deadlines and replies.
 */
const PRIORITY_STYLES = {
  High: {
    label: '▲ High',
    check: 'border-prio-high bg-prio-high/20 hover:bg-prio-high/35',
    pill: 'border-prio-high/35 bg-prio-high/12 text-prio-high',
    dot: 'bg-prio-high',
  },
  Normal: {
    label: 'Normal',
    check: 'border-prio-normal bg-prio-normal/15 hover:bg-prio-normal/30',
    pill: 'border-prio-normal/35 bg-prio-normal/12 text-prio-normal',
    dot: 'bg-prio-normal',
  },
  Low: {
    label: '▼ Low',
    check: 'border-prio-low bg-prio-low/15 hover:bg-prio-low/30',
    pill: 'border-prio-low/35 bg-prio-low/12 text-prio-low',
    dot: 'bg-prio-low',
  },
};

/**
 * Styles for a task's priority, or null when a colour would say nothing: workouts are all created
 * as Normal, so they only get one if the priority was changed.
 */
export function getPriorityStyle(task) {
  const level = PRIORITY_STYLES[task?.priority] ? task.priority : 'Normal';
  if (level === 'Normal' && task?.column === 'workout') return null;
  return { level, ...PRIORITY_STYLES[level] };
}
