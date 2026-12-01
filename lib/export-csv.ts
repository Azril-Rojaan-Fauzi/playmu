export interface ReportCsvMeta {
  schoolName: string;
  className: string;
  gradeLevel: string;
  gateLabel: string;
  exportedAt: string;
}

export interface ReportCsvRow {
  no: number;
  studentName: string;
  gradeLevel: string;
  totalPoints: number;
  totalXp: number;
  totalAttempts: number;
  completionDuration: string;
  missionStatus: string;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadClassReportCsv(
  meta: ReportCsvMeta,
  rows: ReportCsvRow[]
): void {
  const lines: string[] = [
    ["LAPORAN REKAPITULASI NILAI PLAYMU"].map(escapeCsvCell).join(","),
    ["Sekolah", meta.schoolName].map(escapeCsvCell).join(","),
    ["Kelas", `${meta.className} (Jenjang ${meta.gradeLevel})`].map(escapeCsvCell).join(","),
    ["Filter Gerbang", meta.gateLabel].map(escapeCsvCell).join(","),
    ["Tanggal Ekspor", meta.exportedAt].map(escapeCsvCell).join(","),
    "",
    [
      "No",
      "Nama Siswa",
      "Jenjang",
      "Total Poin",
      "Akumulasi XP",
      "Jumlah Percobaan",
      "Waktu Penyelesaian",
      "Status Kelulusan Misi",
    ]
      .map(escapeCsvCell)
      .join(","),
    ...rows.map((r) =>
      [
        r.no,
        r.studentName,
        r.gradeLevel,
        r.totalPoints,
        r.totalXp,
        r.totalAttempts,
        r.completionDuration,
        r.missionStatus,
      ]
        .map(escapeCsvCell)
        .join(",")
    ),
  ];

  // UTF-8 with BOM agar langsung terbaca rapi di Microsoft Excel & Google Sheets
  const csvContent = "\uFEFF" + lines.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const safeClass = meta.className.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const dateTag = new Date().toISOString().slice(0, 10);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `rekap-nilai-${safeClass}-${dateTag}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
