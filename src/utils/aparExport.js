import { formatLocalDate } from './dateUtils';
import { formatAparExcelRows, formatAparMarkdown } from './aparReportUtils';

export async function exportAparToExcel(
  reportData,
  { periodLabel = 'All Time', generatedDate = formatLocalDate(new Date()) } = {}
) {
  const XLSX = await import('xlsx');
  const workbook = XLSX.utils.book_new();

  const summaryRows = [
    { Field: 'Report', Value: 'APAR Report — Work Tasks & Remarks' },
    { Field: 'Period', Value: periodLabel },
    { Field: 'Generated Date', Value: generatedDate },
    { Field: 'Total Work Tasks', Value: reportData.stats.total },
    { Field: 'Completed Tasks', Value: reportData.stats.completed },
    { Field: 'In Progress Tasks', Value: reportData.stats.inProgress },
    { Field: 'Tasks with Remarks', Value: reportData.stats.withRemarks },
  ];

  const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
  summarySheet['!cols'] = [{ wch: 22 }, { wch: 46 }];
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'APAR Summary');

  const taskRows = formatAparExcelRows(reportData.items);
  const tasksSheet = XLSX.utils.json_to_sheet(
    taskRows.length > 0
      ? taskRows
      : [{ 'S.No': '', Task: 'No work tasks found for this period.', Officer: '', 'File No.': '', Tags: '', Status: '', Priority: '', 'Due Date': '', Remarks: '', Subtasks: '', Frequency: '', 'Created Date': '', 'Last Action Date': '', 'Completed Date': '' }]
  );
  tasksSheet['!cols'] = [
    { wch: 6 },  // S.No
    { wch: 34 }, // Task
    { wch: 24 }, // Officer
    { wch: 20 }, // File No.
    { wch: 20 }, // Tags
    { wch: 13 }, // Status
    { wch: 10 }, // Priority
    { wch: 13 }, // Due Date
    { wch: 52 }, // Remarks
    { wch: 40 }, // Subtasks
    { wch: 13 }, // Frequency
    { wch: 13 }, // Created Date
    { wch: 16 }, // Last Action Date
    { wch: 15 }, // Completed Date
  ];
  XLSX.utils.book_append_sheet(workbook, tasksSheet, 'Work Tasks');

  const safePeriod = periodLabel.replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '');
  XLSX.writeFile(workbook, `APAR_Report_${safePeriod || 'All'}_${generatedDate}.xlsx`);
}

export function exportAparToMarkdown(
  reportData,
  { periodLabel = 'All Time', generatedDate = formatLocalDate(new Date()), groupBy = 'status' } = {}
) {
  const markdown = formatAparMarkdown(reportData, { periodLabel, generatedDate, groupBy });
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safePeriod = periodLabel.replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '');
  link.href = url;
  link.download = `APAR_Report_${safePeriod || 'All'}_${generatedDate}.md`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
