import { API_URL, apiFetch } from "./api";

/** Bidak pemain di tactical board. */
export interface TacticalPiece {
  playerId: string | number;
  slot: string;
  position: { x: number; y: number };
}

/** Bidak lawan di tactical board. */
export interface TacticalOpponent {
  id: string;
  position: { x: number; y: number };
}

/** State bola (posisi + visibilitas). */
export interface TacticalBall {
  visible: boolean;
  position: { x: number; y: number };
}

/** Snapshot satu Langkah (frame keyframe) pada tactical workspace. */
export interface TacticalStep {
  players: TacticalPiece[];
  opponents?: TacticalOpponent[];
  ball: TacticalBall;
}

export interface TacticalDocumentJson {
  schemaVersion: number;
  metadata: {
    name: string;
    orientation: "horizontal" | "vertical";
  };
  pitch: {
    type: string;
  };
  lineup: {
    formationId: string | null;
    snapshot: Array<{
      player_id: number | null;
      position_code: string;
      x: number;
      y: number;
    }>;
  };
  ball: TacticalBall;
  players: TacticalPiece[];
  /** Bidak lawan di tactical board (opsional — dokumen lama tidak punya field ini). */
  opponents?: TacticalOpponent[];
  movements: Array<{
    id: string;
    from: { x: number; y: number };
    to: { x: number; y: number };
    type: string;
  }>;
  annotations: Array<{
    id: string;
    type: "line" | "arrow" | "dashed" | "zone";
    points: Array<{ x: number; y: number }>;
  }>;
  instructions: Array<{
    id: string;
    target: string;
    text: string;
  }>;
  animationSteps: Array<unknown>;
  /**
   * Daftar Langkah (frame keyframe) tactical workspace — maksimal 10.
   * Dokumen lama tidak punya field ini; dinormalisasi dari top-level
   * players/opponents/bola saat dimuat. Field top-level `players`,
   * `opponents`, dan `ball` selalu mirror dari langkah aktif terakhir
   * yang disimpan (kompatibilitas mundur).
   */
  steps?: TacticalStep[];
}

export interface Scenario {
  id: number;
  tactic_id: number;
  name: string;
  sort_order: number;
  document: TacticalDocumentJson | null;
  created_at: string;
  updated_at: string;
}

export interface Tactic {
  id: number;
  club_id: number;
  name: string;
  category: string;
  description: string | null;
  scenarios: Scenario[];
  created_at: string;
  updated_at: string;
}

export interface TacticInput {
  name: string;
  category: string;
  description?: string | null;
}

export async function fetchTactics(clubId: string | number): Promise<Tactic[]> {
  return apiFetch<Tactic[]>(`/api/v1/clubs/${clubId}/tactics`);
}

export async function fetchTactic(id: string | number): Promise<Tactic> {
  return apiFetch<Tactic>(`/api/v1/tactics/${id}`);
}

export async function createTactic(clubId: string | number, input: TacticInput): Promise<Tactic> {
  return apiFetch<Tactic>(`/api/v1/clubs/${clubId}/tactics`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateTactic(id: string | number, input: Partial<TacticInput>): Promise<Tactic> {
  return apiFetch<Tactic>(`/api/v1/tactics/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export async function deleteTactic(id: string | number): Promise<void> {
  await apiFetch<void>(`/api/v1/tactics/${id}`, { method: "DELETE" });
}

export async function duplicateTactic(id: string | number): Promise<Tactic> {
  return apiFetch<Tactic>(`/api/v1/tactics/${id}/duplicate`, { method: "POST" });
}

export async function createScenario(tacticId: string | number, name: string): Promise<Scenario> {
  return apiFetch<Scenario>(`/api/v1/tactics/${tacticId}/scenarios`, {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export async function updateScenario(scenarioId: string | number, input: { name?: string; sort_order?: number }): Promise<Scenario> {
  return apiFetch<Scenario>(`/api/v1/tactical_scenarios/${scenarioId}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export async function deleteScenario(scenarioId: string | number): Promise<void> {
  await apiFetch<void>(`/api/v1/tactical_scenarios/${scenarioId}`, { method: "DELETE" });
}

export async function fetchDocument(scenarioId: string | number): Promise<TacticalDocumentJson> {
  return apiFetch<TacticalDocumentJson>(`/api/v1/tactical_scenarios/${scenarioId}/document`);
}

export async function updateDocument(scenarioId: string | number, documentJson: TacticalDocumentJson): Promise<TacticalDocumentJson> {
  return apiFetch<TacticalDocumentJson>(`/api/v1/tactical_scenarios/${scenarioId}/document`, {
    method: "PUT",
    body: JSON.stringify({ document_json: documentJson }),
  });
}
