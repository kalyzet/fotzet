import { apiFetch } from '../api';
import type {
  Player,
  ClubPlayer,
  PlayerTransfer,
  CreatePlayerInput,
  UpdatePlayerInput,
  AddPlayerToSquadInput,
  TransferPlayerInput,
} from '@/lib/types/player';

function playerPayload(data: CreatePlayerInput): FormData {
  const formData = new FormData();

  formData.append('name', data.name);
  formData.append('primary_position', data.primary_position);

  if (data.nationality) formData.append('nationality', data.nationality);
  if (data.photo) formData.append('photo', data.photo);
  if (data.date_of_birth) formData.append('date_of_birth', data.date_of_birth);
  if (data.height_cm) formData.append('height_cm', data.height_cm.toString());
  if (data.weight_kg) formData.append('weight_kg', data.weight_kg.toString());
  if (data.preferred_foot) formData.append('preferred_foot', data.preferred_foot);
  if (data.secondary_positions) {
    formData.append('secondary_positions', JSON.stringify(data.secondary_positions));
  }
  if (data.attributes) {
    formData.append('attributes', JSON.stringify(data.attributes));
  }

  return formData;
}

// Player CRUD
export async function getPlayers(): Promise<Player[]> {
  return apiFetch<Player[]>('/api/v1/players');
}

export async function getPlayer(id: number): Promise<Player> {
  return apiFetch<Player>(`/api/v1/players/${id}`);
}

export async function createPlayer(data: CreatePlayerInput): Promise<Player> {
  return apiFetch<Player>('/api/v1/players', {
    method: 'POST',
    body: playerPayload(data),
  });
}

export async function updatePlayer(id: number, data: UpdatePlayerInput): Promise<Player> {
  return apiFetch<Player>(`/api/v1/players/${id}`, {
    method: 'PUT',
    body: playerPayload(data),
  });
}

export async function deletePlayer(id: number): Promise<void> {
  await apiFetch<void>(`/api/v1/players/${id}`, { method: 'DELETE' });
}

// Squad Management
export async function getClubSquad(clubId: number): Promise<ClubPlayer[]> {
  return apiFetch<ClubPlayer[]>(`/api/v1/clubs/${clubId}/players`);
}

export async function getClubPlayers(clubId: number): Promise<Player[]> {
  const [squad, allPlayers] = await Promise.all([getClubSquad(clubId), getPlayers()]);
  const playerMap = new Map(allPlayers.map((p) => [p.id, p]));
  return squad
    .map((cp) => {
      const p = playerMap.get(cp.player_id);
      if (!p) return null;
      return {
        ...p,
        jersey_number: cp.jersey_number,
        captain_order: cp.captain_order,
      };
    })
    .filter(Boolean) as Player[];
}

export async function addPlayerToSquad(
  clubId: number,
  data: AddPlayerToSquadInput
): Promise<ClubPlayer> {
  return apiFetch<ClubPlayer>(`/api/v1/clubs/${clubId}/players`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateJerseyNumber(
  clubId: number,
  playerId: number,
  jerseyNumber: number | null
): Promise<ClubPlayer> {
  return apiFetch<ClubPlayer>(`/api/v1/clubs/${clubId}/players/${playerId}`, {
    method: 'PATCH',
    body: JSON.stringify({ jersey_number: jerseyNumber }),
  });
}

export interface SquadEntryInput {
  player_id: number;
  jersey_number: number | null;
  captain_order: number | null;
}

export async function updateSquad(
  clubId: number,
  entries: SquadEntryInput[]
): Promise<ClubPlayer[]> {
  return apiFetch<ClubPlayer[]>(`/api/v1/clubs/${clubId}/squad`, {
    method: 'PUT',
    body: JSON.stringify({ entries }),
  });
}

export async function removePlayerFromSquad(clubId: number, playerId: number): Promise<void> {
  await apiFetch<void>(`/api/v1/clubs/${clubId}/players/${playerId}/remove`, {
    method: 'POST',
  });
}

// Transfer
export async function transferPlayer(
  playerId: number,
  data: TransferPlayerInput
): Promise<PlayerTransfer> {
  return apiFetch<PlayerTransfer>(`/api/v1/players/${playerId}/transfer`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getPlayerTransferHistory(playerId: number): Promise<PlayerTransfer[]> {
  return apiFetch<PlayerTransfer[]>(`/api/v1/players/${playerId}/transfers`);
}

export async function getAllTransfers(): Promise<PlayerTransfer[]> {
  return apiFetch<PlayerTransfer[]>('/api/v1/transfers');
}
