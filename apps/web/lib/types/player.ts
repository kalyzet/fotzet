import { API_URL } from '../api';
import type { MessageKey } from '../i18n/language-context';

export interface Player {
  id: number;
  user_id: number;
  name: string;
  photo_path: string | null;
  date_of_birth: string | null;
  nationality: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  preferred_foot: string | null;
  primary_position: string;
  secondary_positions: string[] | unknown | null;
  /// Bisa berupa objek, atau string JSON (data lama dari field form yang tak di-parse).
  attributes: Record<string, unknown> | string | null;
  jersey_number?: number | null;
  captain_order?: number | null;
  /// Klub aktif pemain dari daftar pemain; null/undefined = Free Agent.
  club_id?: number | null;
  status?: string;
  created_at: string;
  updated_at: string;
}

export function photoUrl(photoPath: string | null | undefined): string | null {
  if (!photoPath) return null;
  if (photoPath.startsWith('data:') || photoPath.startsWith('http')) return photoPath;
  return `${API_URL}/storage/${photoPath}`;
}

export function parseSecondaryPositions(data: unknown): string[] {
  if (!data) return [];
  let items: unknown[] = [];
  if (Array.isArray(data)) {
    items = data;
  } else if (typeof data === 'string') {
    try {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        items = parsed;
      } else if (typeof parsed === 'string') {
        try {
          const parsed2 = JSON.parse(parsed);
          if (Array.isArray(parsed2)) items = parsed2;
          else items = [parsed];
        } catch {
          items = [parsed];
        }
      } else {
        items = [data];
      }
    } catch {
      items = [data];
    }
  }

  const result: string[] = [];
  for (const item of items) {
    if (typeof item === 'string') {
      const cleaned = item.replace(/[\[\]"'\\]/g, '').trim();
      if (cleaned) {
        for (const s of cleaned.split(',')) {
          const trimmed = s.trim().replace(/[\[\]"'\\]/g, '');
          if (trimmed && !result.includes(trimmed)) {
            result.push(trimmed);
          }
        }
      }
    }
  }
  return result;
}

export function calculateAge(dateOfBirth: string | null): number | null {
  if (!dateOfBirth) return null;
  const dob = new Date(dateOfBirth);
  if (isNaN(dob.getTime())) return null;
  const diff = Date.now() - dob.getTime();
  const ageDate = new Date(diff);
  return Math.abs(ageDate.getUTCFullYear() - 1970);
}

/// Normalisasi `attributes` dari API: field form pernah tersimpan sebagai string JSON
/// (double-encoded) atau objek indeks-karakter (`{0:'{',1:'"'}`) akibat spread string.
export function parseAttributes(
  value: Record<string, unknown> | string | null | undefined
): Record<string, unknown> {
  let parsed: unknown = value;
  // Maksimal 3 tingkat: string -> objek, berjaga bila terbungkus ganda.
  for (let i = 0; i < 3 && typeof parsed === 'string'; i++) {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      return {};
    }
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
  return parsed as Record<string, unknown>;
}

/// Umur tampilan pemain: bila umur dikunci (`attributes.age_locked`),
/// gunakan `attributes.manual_age` apa adanya; selain itu hitung dari
/// tanggal lahir secara real-time.
export function resolveAge(player: {
  date_of_birth: string | null;
  attributes?: Record<string, unknown> | string | null;
}): number | null {
  const attrs = parseAttributes(player.attributes);
  if (attrs.age_locked === true) {
    const locked = Number(attrs.manual_age);
    if (Number.isFinite(locked)) return locked;
  }
  return calculateAge(player.date_of_birth);
}

/// Kunci `attributes` yang dipakai sistem (bukan atribut buatan user)
/// sehingga tidak ditampilkan sebagai "Atribut Tambahan".
export const INTERNAL_ATTRIBUTE_KEYS = ['age_locked', 'manual_age'] as const;

export function visibleAttributes(
  attributes: Record<string, unknown> | string | null | undefined
): [string, unknown][] {
  return Object.entries(parseAttributes(attributes)).filter(
    ([key]) =>
      !(INTERNAL_ATTRIBUTE_KEYS as readonly string[]).includes(key) &&
      // Buang sisa korupsi lama: objek indeks-karakter dari spread string.
      !/^\d+$/.test(key)
  );
}

export interface ClubPlayer {
  id: number;
  club_id: number;
  player_id: number;
  jersey_number: number | null;
  captain_order: number | null;
  joined_at: string;
  left_at: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface PlayerTransfer {
  id: number;
  player_id: number;
  from_club_id: number | null;
  to_club_id: number | null;
  transferred_at: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreatePlayerInput {
  name: string;
  primary_position: string;
  nationality?: string;
  photo?: File;
  date_of_birth?: string;
  height_cm?: number;
  weight_kg?: number;
  preferred_foot?: string;
  secondary_positions?: string[];
  attributes?: Record<string, unknown>;
}

export type UpdatePlayerInput = CreatePlayerInput;

export interface AddPlayerToSquadInput {
  player_id: number;
  jersey_number?: number;
}

export interface TransferPlayerInput {
  to_club_id: number | null;
  jersey_number?: number;
  notes?: string;
}

export const POSITIONS = [
  { value: 'GK', label: 'Goalkeeper', labelKey: 'position.GK' },
  { value: 'CB', label: 'Center Back', labelKey: 'position.CB' },
  { value: 'LB', label: 'Left Back', labelKey: 'position.LB' },
  { value: 'RB', label: 'Right Back', labelKey: 'position.RB' },
  { value: 'CDM', label: 'Defensive Midfielder', labelKey: 'position.CDM' },
  { value: 'CM', label: 'Central Midfielder', labelKey: 'position.CM' },
  { value: 'CAM', label: 'Attacking Midfielder', labelKey: 'position.CAM' },
  { value: 'LM', label: 'Left Midfielder', labelKey: 'position.LM' },
  { value: 'RM', label: 'Right Midfielder', labelKey: 'position.RM' },
  { value: 'LW', label: 'Left Winger', labelKey: 'position.LW' },
  { value: 'RW', label: 'Right Winger', labelKey: 'position.RW' },
  { value: 'ST', label: 'Striker', labelKey: 'position.ST' },
] as const satisfies readonly { value: string; label: string; labelKey: MessageKey }[];

export const PREFERRED_FOOT = [
  { value: 'left', label: 'Left', labelKey: 'foot.left' },
  { value: 'right', label: 'Right', labelKey: 'foot.right' },
  { value: 'both', label: 'Both', labelKey: 'foot.both' },
] as const satisfies readonly { value: string; label: string; labelKey: MessageKey }[];

// Urutan posisi standar: GK → Defender → Midfielder → Forward.
export const POSITION_ORDER = [
  'GK',
  'CB',
  'LB',
  'RB',
  'LWB',
  'RWB',
  'CDM',
  'CM',
  'CAM',
  'LM',
  'RM',
  'LW',
  'RW',
  'CF',
  'ST',
] as const;

function positionRank(position: string): number {
  const index = (POSITION_ORDER as readonly string[]).indexOf(position);
  return index === -1 ? POSITION_ORDER.length : index;
}

/// Urutkan daftar pemain berdasarkan posisi (GK → ST); pemain dengan posisi
/// sama diurutkan berdasarkan nama agar stabil.
export function sortByPosition<T extends { name: string; primary_position: string }>(
  players: T[]
): T[] {
  return [...players].sort((a, b) => {
    const diff = positionRank(a.primary_position) - positionRank(b.primary_position);
    if (diff !== 0) return diff;
    return a.name.localeCompare(b.name);
  });
}

const POSITION_CODE_SET: ReadonlySet<string> = new Set(POSITION_ORDER);
const FOOT_CODE_SET: ReadonlySet<string> = new Set(PREFERRED_FOOT.map((foot) => foot.value));

/// Kunci pesan label posisi untuk kode yang dikenal; selain itu null.
export function positionLabelKey(code: string): MessageKey | null {
  return POSITION_CODE_SET.has(code) ? (`position.${code}` as MessageKey) : null;
}

/// Kunci pesan label kaki dominan untuk nilai yang dikenal; selain itu null.
export function footLabelKey(foot: string): MessageKey | null {
  return FOOT_CODE_SET.has(foot) ? (`foot.${foot}` as MessageKey) : null;
}

/// Label tampilan posisi: terjemahan bila kode dikenal, kode mentah bila tidak.
export function positionLabel(code: string, t: (key: MessageKey) => string): string {
  const key = positionLabelKey(code);
  return key ? t(key) : code;
}

/// Label tampilan kaki dominan: terjemahan bila dikenal, nilai mentah bila tidak;
/// null/undefined tampil sebagai '-'.
export function footLabel(
  foot: string | null | undefined,
  t: (key: MessageKey) => string
): string {
  if (!foot) return '-';
  const key = footLabelKey(foot);
  return key ? t(key) : foot;
}
