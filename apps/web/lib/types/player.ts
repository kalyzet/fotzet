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
  secondary_positions: string[] | null;
  attributes: Record<string, unknown> | null;
  jersey_number?: number | null;
  status?: string;
  created_at: string;
  updated_at: string;
}

export function calculateAge(dateOfBirth: string | null): number | null {
  if (!dateOfBirth) return null;
  const dob = new Date(dateOfBirth);
  if (isNaN(dob.getTime())) return null;
  const diff = Date.now() - dob.getTime();
  const ageDate = new Date(diff);
  return Math.abs(ageDate.getUTCFullYear() - 1970);
}

export interface ClubPlayer {
  id: number;
  club_id: number;
  player_id: number;
  jersey_number: number | null;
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
  to_club_id: number;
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
  from_club_id: number;
  to_club_id: number;
  jersey_number?: number;
  notes?: string;
}

export const POSITIONS = [
  { value: 'GK', label: 'Goalkeeper' },
  { value: 'CB', label: 'Center Back' },
  { value: 'LB', label: 'Left Back' },
  { value: 'RB', label: 'Right Back' },
  { value: 'CDM', label: 'Defensive Midfielder' },
  { value: 'CM', label: 'Central Midfielder' },
  { value: 'CAM', label: 'Attacking Midfielder' },
  { value: 'LM', label: 'Left Midfielder' },
  { value: 'RM', label: 'Right Midfielder' },
  { value: 'LW', label: 'Left Winger' },
  { value: 'RW', label: 'Right Winger' },
  { value: 'ST', label: 'Striker' },
] as const;

export const PREFERRED_FOOT = [
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
  { value: 'both', label: 'Both' },
] as const;
