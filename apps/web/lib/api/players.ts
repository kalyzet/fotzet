import { apiClient } from './client';
import type {
  Player,
  ClubPlayer,
  PlayerTransfer,
  CreatePlayerInput,
  UpdatePlayerInput,
  AddPlayerToSquadInput,
  TransferPlayerInput,
} from '@/lib/types/player';

// Player CRUD
export async function getPlayers(): Promise<Player[]> {
  const response = await apiClient.get('/api/v1/players');
  return response.data;
}

export async function getPlayer(id: number): Promise<Player> {
  const response = await apiClient.get(`/api/v1/players/${id}`);
  return response.data;
}

export async function createPlayer(data: CreatePlayerInput): Promise<Player> {
  const formData = new FormData();
  
  formData.append('name', data.name);
  formData.append('primary_position', data.primary_position);
  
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

  const response = await apiClient.post('/api/v1/players', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
}

export async function updatePlayer(id: number, data: UpdatePlayerInput): Promise<Player> {
  const formData = new FormData();
  
  formData.append('name', data.name);
  formData.append('primary_position', data.primary_position);
  formData.append('_method', 'PUT');
  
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

  const response = await apiClient.post(`/api/v1/players/${id}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
}

export async function deletePlayer(id: number): Promise<void> {
  await apiClient.delete(`/api/v1/players/${id}`);
}

// Squad Management
export async function getClubSquad(clubId: number): Promise<ClubPlayer[]> {
  const response = await apiClient.get(`/api/v1/clubs/${clubId}/players`);
  return response.data;
}

export async function addPlayerToSquad(
  clubId: number,
  data: AddPlayerToSquadInput
): Promise<ClubPlayer> {
  const response = await apiClient.post(`/api/v1/clubs/${clubId}/players`, data);
  return response.data;
}

export async function updateJerseyNumber(
  clubId: number,
  playerId: number,
  jerseyNumber: number | null
): Promise<ClubPlayer> {
  const response = await apiClient.patch(
    `/api/v1/clubs/${clubId}/players/${playerId}`,
    { jersey_number: jerseyNumber }
  );
  return response.data;
}

export async function removePlayerFromSquad(clubId: number, playerId: number): Promise<void> {
  await apiClient.post(`/api/v1/clubs/${clubId}/players/${playerId}/remove`);
}

// Transfer
export async function transferPlayer(
  playerId: number,
  data: TransferPlayerInput
): Promise<PlayerTransfer> {
  const response = await apiClient.post(`/api/v1/players/${playerId}/transfer`, data);
  return response.data;
}

export async function getPlayerTransferHistory(playerId: number): Promise<PlayerTransfer[]> {
  const response = await apiClient.get(`/api/v1/players/${playerId}/transfers`);
  return response.data;
}

export async function getAllTransfers(): Promise<PlayerTransfer[]> {
  const response = await apiClient.get('/api/v1/transfers');
  return response.data;
}
