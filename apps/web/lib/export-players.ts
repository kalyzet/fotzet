import type { Player } from '@/lib/types/player';
import {
  footLabel,
  parseSecondaryPositions,
  positionLabel,
  resolveAge,
} from '@/lib/types/player';
import type { Club } from '@/lib/clubs';
import { dateTag } from '@/lib/i18n/dates';
import type { MessageKey } from '@/lib/i18n/language-context';
import type { MessageVars } from '@/lib/i18n/translate';

/// Utilitas ekspor daftar pemain ke CSV/XLSX — seluruhnya client-side
/// karena data pemain & klub sudah dimuat di state halaman.

export type ExportScope =
  | { kind: 'all' }
  /** Beberapa tim sekaligus; `null` di dalam `clubs` melambangkan Free Agent. */
  | { kind: 'selection'; clubs: Array<number | null> };

export type ExportFormat = 'csv' | 'xlsx';

type Translate = (key: MessageKey, vars?: MessageVars) => string;

export interface PlayerExportRow {
  no: number;
  name: string;
  club: string;
  jersey: number | null;
  position: string;
  secondary: string;
  age: number | null;
  birthday: string | null;
  foot: string;
  nationality: string | null;
  height: number | null;
  weight: number | null;
  captain: number | null;
}

const HEADER_KEYS: MessageKey[] = [
  'players.export.col.no',
  'players.export.col.name',
  'players.export.col.club',
  'players.col.number',
  'players.col.position',
  'players.export.col.secondary',
  'players.col.age',
  'players.export.col.birthday',
  'players.col.foot',
  'players.export.col.nationality',
  'players.export.col.height',
  'players.export.col.weight',
  'players.export.col.captain',
];

export function exportHeaders(t: Translate): string[] {
  return HEADER_KEYS.map((key) => t(key));
}

/// Seleksi pemain sesuai cakupan; tidak dipengaruhi filter/search tabel.
export function scopePlayers(players: Player[], scope: ExportScope): Player[] {
  switch (scope.kind) {
    case 'all':
      return players;
    case 'selection': {
      const ids = new Set(
        scope.clubs.filter((clubId): clubId is number => clubId != null)
      );
      const includeFree = scope.clubs.includes(null);
      return players.filter((player) =>
        player.club_id == null ? includeFree : ids.has(player.club_id)
      );
    }
  }
}

function displayDate(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (isNaN(date.getTime())) return value;
  return date.toLocaleDateString(dateTag(), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/// Susun baris tampilan (nilai sudah terlokalisasi + terformat) — diurutkan per nama.
export function buildExportRows(
  scoped: Player[],
  clubs: Club[],
  t: Translate
): PlayerExportRow[] {
  const clubName = (clubId: number | null | undefined): string => {
    if (clubId == null) return t('status.free');
    return clubs.find((club) => club.id === clubId)?.name ?? t('players.groupClubFallback', { id: clubId });
  };

  return [...scoped]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((player, index) => ({
      no: index + 1,
      name: player.name,
      club: clubName(player.club_id),
      jersey: player.jersey_number ?? null,
      position: positionLabel(player.primary_position, t),
      secondary: parseSecondaryPositions(player.secondary_positions).join(', '),
      age: resolveAge(player),
      birthday: displayDate(player.date_of_birth),
      foot: footLabel(player.preferred_foot, t),
      nationality: player.nationality || null,
      height: player.height_cm ?? null,
      weight: player.weight_kg ?? null,
      captain: player.captain_order ?? null,
    }));
}

function csvCell(value: string): string {
  if (/[",\r\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

function rowToCsv(row: PlayerExportRow): string {
  const cells: (string | number | null)[] = [
    row.no,
    row.name,
    row.club,
    row.jersey,
    row.position,
    row.secondary,
    row.age,
    row.birthday,
    row.foot,
    row.nationality,
    row.height,
    row.weight,
    row.captain,
  ];
  return cells.map((cell) => csvCell(cell == null ? '-' : String(cell))).join(',');
}

/// CSV UTF-8 dengan BOM + CRLF agar Excel langsung membaca dengan benar.
export function buildCsv(rows: PlayerExportRow[], t: Translate): string {
  const header = exportHeaders(t).map(csvCell).join(',');
  const body = rows.map(rowToCsv).join('\r\n');
  return `\uFEFF${header}${body ? `\r\n${body}` : ''}`;
}

function fileStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Cabut setelah unduhan dimulai (dalam task berikutnya agar tidak batal dini).
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function exportCsv(rows: PlayerExportRow[], t: Translate): void {
  const csv = buildCsv(rows, t);
  downloadBlob(
    new Blob([csv], { type: 'text/csv;charset=utf-8' }),
    `players-${fileStamp()}.csv`
  );
}

/// XLSX berformat: header tebal berlatar gelap, freeze baris 1, auto-filter,
/// dan lebar kolom otomatis. `exceljs` di-import dinamis agar tidak membebani bundle awal.
export async function exportXlsx(rows: PlayerExportRow[], t: Translate): Promise<void> {
  // Interop CJS: named export tidak selalu terbaca bundler/node — sediakan fallback `default`.
  type ExceljsModule = typeof import('exceljs');
  const mod = (await import('exceljs')) as ExceljsModule & { default?: ExceljsModule };
  const Workbook = mod.Workbook ?? mod.default?.Workbook;
  if (!Workbook) throw new Error('exceljs: Workbook tidak ditemukan');
  const workbook = new Workbook();
  const sheet = workbook.addWorksheet(t('players.title'));

  const headers = exportHeaders(t);
  const bodyCells = rows.map((row) => [
    row.no,
    row.name,
    row.club,
    row.jersey,
    row.position,
    row.secondary,
    row.age,
    row.birthday,
    row.foot,
    row.nationality,
    row.height,
    row.weight,
    row.captain,
  ]);

  // Lebar kolom: maks panjang isi + header, dibatasi agar rapi.
  const widths = headers.map((header, columnIndex) => {
    const longest = bodyCells.reduce(
      (max, cells) => Math.max(max, String(cells[columnIndex] ?? '').length),
      header.length
    );
    return Math.min(Math.max(longest + 2, 8), 40);
  });

  sheet.columns = headers.map((header, index) => ({
    header,
    key: `col${index}`,
    width: widths[index],
  }));
  for (const cells of bodyCells) sheet.addRow(cells);

  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1F2937' },
  };
  headerRow.alignment = { vertical: 'middle' };
  headerRow.height = 20;

  sheet.views = [{ state: 'frozen', ySplit: 1 }];
  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: headers.length },
  };

  const buffer = await workbook.xlsx.writeBuffer();
  downloadBlob(
    new Blob([buffer as BlobPart], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
    `players-${fileStamp()}.xlsx`
  );
}
