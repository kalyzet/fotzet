import { apiFetch } from "./api";
import type { MessageKey } from "./i18n/language-context";

export interface FormationPosition {
  id?: number;
  player_id: number | null;
  position_code: string;
  x: number; // 0 - 100
  y: number; // 0 - 100
}

export interface Formation {
  id: number;
  club_id: number;
  name: string;
  formation_code: string;
  description: string | null;
  is_default: boolean;
  positions: FormationPosition[];
  created_at: string;
  updated_at: string;
}

export interface FormationInput {
  name: string;
  formation_code: string;
  description?: string | null;
  is_default?: boolean;
  positions?: {
    player_id?: number | null;
    position_code: string;
    x: number;
    y: number;
  }[];
}

export interface FormationTemplate {
  code: string;
  name: string;
  descriptionKey: MessageKey;
  positions: { position_code: string; x: number; y: number }[];
}

export const DEFAULT_FORMATION_TEMPLATES: FormationTemplate[] = [
  {
    code: "4-3-3",
    name: "4-3-3 Attacking",
    descriptionKey: "formationTpl.4-3-3",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "RB", x: 85, y: 72 },
      { position_code: "CB", x: 62, y: 75 },
      { position_code: "CB", x: 38, y: 75 },
      { position_code: "LB", x: 15, y: 72 },
      { position_code: "CDM", x: 50, y: 56 },
      { position_code: "CM", x: 68, y: 44 },
      { position_code: "CM", x: 32, y: 44 },
      { position_code: "RW", x: 82, y: 24 },
      { position_code: "ST", x: 50, y: 18 },
      { position_code: "LW", x: 18, y: 24 },
    ],
  },
  {
    code: "4-4-2",
    name: "4-4-2 Classic",
    descriptionKey: "formationTpl.4-4-2",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "RB", x: 85, y: 72 },
      { position_code: "CB", x: 62, y: 75 },
      { position_code: "CB", x: 38, y: 75 },
      { position_code: "LB", x: 15, y: 72 },
      { position_code: "RM", x: 85, y: 45 },
      { position_code: "CM", x: 62, y: 48 },
      { position_code: "CM", x: 38, y: 48 },
      { position_code: "LM", x: 15, y: 45 },
      { position_code: "ST", x: 60, y: 22 },
      { position_code: "ST", x: 40, y: 22 },
    ],
  },
  {
    code: "4-2-3-1",
    name: "4-2-3-1 Modern",
    descriptionKey: "formationTpl.4-2-3-1",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "RB", x: 85, y: 72 },
      { position_code: "CB", x: 62, y: 75 },
      { position_code: "CB", x: 38, y: 75 },
      { position_code: "LB", x: 15, y: 72 },
      { position_code: "CDM", x: 62, y: 58 },
      { position_code: "CDM", x: 38, y: 58 },
      { position_code: "RM", x: 82, y: 38 },
      { position_code: "CAM", x: 50, y: 36 },
      { position_code: "LM", x: 18, y: 38 },
      { position_code: "ST", x: 50, y: 20 },
    ],
  },
  {
    code: "3-5-2",
    name: "3-5-2 Wingback",
    descriptionKey: "formationTpl.3-5-2",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "CB", x: 75, y: 75 },
      { position_code: "CB", x: 50, y: 78 },
      { position_code: "CB", x: 25, y: 75 },
      { position_code: "RWB", x: 88, y: 50 },
      { position_code: "CM", x: 65, y: 48 },
      { position_code: "CDM", x: 50, y: 60 },
      { position_code: "CM", x: 35, y: 48 },
      { position_code: "LWB", x: 12, y: 50 },
      { position_code: "ST", x: 60, y: 22 },
      { position_code: "ST", x: 40, y: 22 },
    ],
  },
  {
    code: "3-4-3",
    name: "3-4-3 Diamond",
    descriptionKey: "formationTpl.3-4-3",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "CB", x: 75, y: 75 },
      { position_code: "CB", x: 50, y: 78 },
      { position_code: "CB", x: 25, y: 75 },
      { position_code: "RM", x: 85, y: 45 },
      { position_code: "CM", x: 62, y: 50 },
      { position_code: "CM", x: 38, y: 50 },
      { position_code: "LM", x: 15, y: 45 },
      { position_code: "RW", x: 80, y: 24 },
      { position_code: "ST", x: 50, y: 18 },
      { position_code: "LW", x: 20, y: 24 },
    ],
  },
  {
    code: "5-3-2",
    name: "5-3-2 Defensive",
    descriptionKey: "formationTpl.5-3-2",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "RWB", x: 90, y: 65 },
      { position_code: "CB", x: 72, y: 75 },
      { position_code: "CB", x: 50, y: 78 },
      { position_code: "CB", x: 28, y: 75 },
      { position_code: "LWB", x: 10, y: 65 },
      { position_code: "CM", x: 65, y: 48 },
      { position_code: "CDM", x: 50, y: 58 },
      { position_code: "CM", x: 35, y: 48 },
      { position_code: "ST", x: 60, y: 22 },
      { position_code: "ST", x: 40, y: 22 },
    ],
  },
  {
    code: "4-1-4-1",
    name: "4-1-4-1 Control",
    descriptionKey: "formationTpl.4-1-4-1",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "RB", x: 85, y: 72 },
      { position_code: "CB", x: 62, y: 75 },
      { position_code: "CB", x: 38, y: 75 },
      { position_code: "LB", x: 15, y: 72 },
      { position_code: "CDM", x: 50, y: 62 },
      { position_code: "RM", x: 85, y: 42 },
      { position_code: "CM", x: 62, y: 45 },
      { position_code: "CM", x: 38, y: 45 },
      { position_code: "LM", x: 15, y: 42 },
      { position_code: "ST", x: 50, y: 20 },
    ],
  },
  {
    code: "4-3-2-1",
    name: "4-3-2-1 Christmas Tree",
    descriptionKey: "formationTpl.4-3-2-1",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "RB", x: 85, y: 72 },
      { position_code: "CB", x: 62, y: 75 },
      { position_code: "CB", x: 38, y: 75 },
      { position_code: "LB", x: 15, y: 72 },
      { position_code: "CM", x: 70, y: 52 },
      { position_code: "CDM", x: 50, y: 58 },
      { position_code: "CM", x: 30, y: 52 },
      { position_code: "CAM", x: 62, y: 35 },
      { position_code: "CAM", x: 38, y: 35 },
      { position_code: "ST", x: 50, y: 18 },
    ],
  },
  {
    code: "4-1-2-1-2",
    name: "4-1-2-1-2 Diamond Narrow",
    descriptionKey: "formationTpl.4-1-2-1-2",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "RB", x: 85, y: 72 },
      { position_code: "CB", x: 62, y: 75 },
      { position_code: "CB", x: 38, y: 75 },
      { position_code: "LB", x: 15, y: 72 },
      { position_code: "CDM", x: 50, y: 62 },
      { position_code: "CM", x: 72, y: 48 },
      { position_code: "CM", x: 28, y: 48 },
      { position_code: "CAM", x: 50, y: 35 },
      { position_code: "ST", x: 60, y: 20 },
      { position_code: "ST", x: 40, y: 20 },
    ],
  },
  {
    code: "3-2-4-1",
    name: "3-2-4-1 Positional",
    descriptionKey: "formationTpl.3-2-4-1",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "CB", x: 75, y: 75 },
      { position_code: "CB", x: 50, y: 78 },
      { position_code: "CB", x: 25, y: 75 },
      { position_code: "CDM", x: 62, y: 58 },
      { position_code: "CDM", x: 38, y: 58 },
      { position_code: "RW", x: 85, y: 38 },
      { position_code: "CAM", x: 62, y: 35 },
      { position_code: "CAM", x: 38, y: 35 },
      { position_code: "LW", x: 15, y: 38 },
      { position_code: "ST", x: 50, y: 18 },
    ],
  },
  {
    code: "5-4-1",
    name: "5-4-1 Flat",
    descriptionKey: "formationTpl.5-4-1",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "RWB", x: 90, y: 65 },
      { position_code: "CB", x: 72, y: 75 },
      { position_code: "CB", x: 50, y: 78 },
      { position_code: "CB", x: 28, y: 75 },
      { position_code: "LWB", x: 10, y: 65 },
      { position_code: "RM", x: 85, y: 45 },
      { position_code: "CM", x: 62, y: 48 },
      { position_code: "CM", x: 38, y: 48 },
      { position_code: "LM", x: 15, y: 45 },
      { position_code: "ST", x: 50, y: 20 },
    ],
  },
  {
    code: "4-5-1",
    name: "4-5-1 Flat",
    descriptionKey: "formationTpl.4-5-1",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "RB", x: 85, y: 72 },
      { position_code: "CB", x: 62, y: 75 },
      { position_code: "CB", x: 38, y: 75 },
      { position_code: "LB", x: 15, y: 72 },
      { position_code: "RM", x: 85, y: 45 },
      { position_code: "CM", x: 68, y: 48 },
      { position_code: "CM", x: 50, y: 52 },
      { position_code: "CM", x: 32, y: 48 },
      { position_code: "LM", x: 15, y: 45 },
      { position_code: "ST", x: 50, y: 20 },
    ],
  },
  {
    code: "4-4-1-1",
    name: "4-4-1-1 Second Striker",
    descriptionKey: "formationTpl.4-4-1-1",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "RB", x: 85, y: 72 },
      { position_code: "CB", x: 62, y: 75 },
      { position_code: "CB", x: 38, y: 75 },
      { position_code: "LB", x: 15, y: 72 },
      { position_code: "RM", x: 85, y: 45 },
      { position_code: "CM", x: 62, y: 48 },
      { position_code: "CM", x: 38, y: 48 },
      { position_code: "LM", x: 15, y: 45 },
      { position_code: "CAM", x: 50, y: 32 },
      { position_code: "ST", x: 50, y: 18 },
    ],
  },
  {
    code: "4-2-2-2",
    name: "4-2-2-2 Magic Rectangle",
    descriptionKey: "formationTpl.4-2-2-2",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "RB", x: 85, y: 72 },
      { position_code: "CB", x: 62, y: 75 },
      { position_code: "CB", x: 38, y: 75 },
      { position_code: "LB", x: 15, y: 72 },
      { position_code: "CDM", x: 62, y: 58 },
      { position_code: "CDM", x: 38, y: 58 },
      { position_code: "RAM", x: 78, y: 38 },
      { position_code: "LAM", x: 22, y: 38 },
      { position_code: "ST", x: 60, y: 20 },
      { position_code: "ST", x: 40, y: 20 },
    ],
  },
  {
    code: "4-2-4",
    name: "4-2-4 Ultra Attacking",
    descriptionKey: "formationTpl.4-2-4",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "RB", x: 85, y: 72 },
      { position_code: "CB", x: 62, y: 75 },
      { position_code: "CB", x: 38, y: 75 },
      { position_code: "LB", x: 15, y: 72 },
      { position_code: "CM", x: 62, y: 52 },
      { position_code: "CM", x: 38, y: 52 },
      { position_code: "RW", x: 85, y: 24 },
      { position_code: "ST", x: 60, y: 20 },
      { position_code: "ST", x: 40, y: 20 },
      { position_code: "LW", x: 15, y: 24 },
    ],
  },
  {
    code: "3-4-2-1",
    name: "3-4-2-1 Fluid Attack",
    descriptionKey: "formationTpl.3-4-2-1",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "CB", x: 75, y: 75 },
      { position_code: "CB", x: 50, y: 78 },
      { position_code: "CB", x: 25, y: 75 },
      { position_code: "RM", x: 85, y: 48 },
      { position_code: "CM", x: 62, y: 52 },
      { position_code: "CM", x: 38, y: 52 },
      { position_code: "LM", x: 15, y: 48 },
      { position_code: "CAM", x: 65, y: 32 },
      { position_code: "CAM", x: 35, y: 32 },
      { position_code: "ST", x: 50, y: 18 },
    ],
  },
  {
    code: "3-4-1-2",
    name: "3-4-1-2 Central Overload",
    descriptionKey: "formationTpl.3-4-1-2",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "CB", x: 75, y: 75 },
      { position_code: "CB", x: 50, y: 78 },
      { position_code: "CB", x: 25, y: 75 },
      { position_code: "RM", x: 85, y: 48 },
      { position_code: "CM", x: 62, y: 52 },
      { position_code: "CM", x: 38, y: 52 },
      { position_code: "LM", x: 15, y: 48 },
      { position_code: "CAM", x: 50, y: 34 },
      { position_code: "ST", x: 60, y: 20 },
      { position_code: "ST", x: 40, y: 20 },
    ],
  },
  {
    code: "4-3-1-2",
    name: "4-3-1-2 Balanced Diamond",
    descriptionKey: "formationTpl.4-3-1-2",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "RB", x: 85, y: 72 },
      { position_code: "CB", x: 62, y: 75 },
      { position_code: "CB", x: 38, y: 75 },
      { position_code: "LB", x: 15, y: 72 },
      { position_code: "CM", x: 72, y: 52 },
      { position_code: "CDM", x: 50, y: 58 },
      { position_code: "CM", x: 28, y: 52 },
      { position_code: "CAM", x: 50, y: 36 },
      { position_code: "ST", x: 60, y: 20 },
      { position_code: "ST", x: 40, y: 20 },
    ],
  },
  {
    code: "5-2-3",
    name: "5-2-3 Counter Attack",
    descriptionKey: "formationTpl.5-2-3",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "RWB", x: 90, y: 65 },
      { position_code: "CB", x: 72, y: 75 },
      { position_code: "CB", x: 50, y: 78 },
      { position_code: "CB", x: 28, y: 75 },
      { position_code: "LWB", x: 10, y: 65 },
      { position_code: "CM", x: 62, y: 52 },
      { position_code: "CM", x: 38, y: 52 },
      { position_code: "RW", x: 85, y: 24 },
      { position_code: "ST", x: 50, y: 18 },
      { position_code: "LW", x: 15, y: 24 },
    ],
  },
  {
    code: "5-2-2-1",
    name: "5-2-2-1 Solid Blocks",
    descriptionKey: "formationTpl.5-2-2-1",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "RWB", x: 90, y: 65 },
      { position_code: "CB", x: 72, y: 75 },
      { position_code: "CB", x: 50, y: 78 },
      { position_code: "CB", x: 28, y: 75 },
      { position_code: "LWB", x: 10, y: 65 },
      { position_code: "CM", x: 62, y: 52 },
      { position_code: "CM", x: 38, y: 52 },
      { position_code: "CAM", x: 65, y: 34 },
      { position_code: "CAM", x: 35, y: 34 },
      { position_code: "ST", x: 50, y: 18 },
    ],
  },
  {
    code: "4-2-1-3",
    name: "4-2-1-3 Trident Attack",
    descriptionKey: "formationTpl.4-2-1-3",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "RB", x: 85, y: 72 },
      { position_code: "CB", x: 62, y: 75 },
      { position_code: "CB", x: 38, y: 75 },
      { position_code: "LB", x: 15, y: 72 },
      { position_code: "CDM", x: 62, y: 58 },
      { position_code: "CDM", x: 38, y: 58 },
      { position_code: "CAM", x: 50, y: 42 },
      { position_code: "RW", x: 85, y: 24 },
      { position_code: "ST", x: 50, y: 18 },
      { position_code: "LW", x: 15, y: 24 },
    ],
  },
  {
    code: "4-1-2-3",
    name: "4-1-2-3 Fluid Midfield",
    descriptionKey: "formationTpl.4-1-2-3",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "RB", x: 85, y: 72 },
      { position_code: "CB", x: 62, y: 75 },
      { position_code: "CB", x: 38, y: 75 },
      { position_code: "LB", x: 15, y: 72 },
      { position_code: "CDM", x: 50, y: 62 },
      { position_code: "CM", x: 68, y: 48 },
      { position_code: "CM", x: 32, y: 48 },
      { position_code: "RW", x: 85, y: 24 },
      { position_code: "ST", x: 50, y: 18 },
      { position_code: "LW", x: 15, y: 24 },
    ],
  },
  {
    code: "3-1-4-2",
    name: "3-1-4-2 Width & Depth",
    descriptionKey: "formationTpl.3-1-4-2",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "CB", x: 75, y: 75 },
      { position_code: "CB", x: 50, y: 78 },
      { position_code: "CB", x: 25, y: 75 },
      { position_code: "CDM", x: 50, y: 62 },
      { position_code: "RM", x: 88, y: 45 },
      { position_code: "CM", x: 62, y: 48 },
      { position_code: "CM", x: 38, y: 48 },
      { position_code: "LM", x: 12, y: 45 },
      { position_code: "ST", x: 60, y: 20 },
      { position_code: "ST", x: 40, y: 20 },
    ],
  },
  {
    code: "4-1-3-2",
    name: "4-1-3-2 Direct Attack",
    descriptionKey: "formationTpl.4-1-3-2",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "RB", x: 85, y: 72 },
      { position_code: "CB", x: 62, y: 75 },
      { position_code: "CB", x: 38, y: 75 },
      { position_code: "LB", x: 15, y: 72 },
      { position_code: "CDM", x: 50, y: 62 },
      { position_code: "RM", x: 85, y: 42 },
      { position_code: "CM", x: 50, y: 45 },
      { position_code: "LM", x: 15, y: 42 },
      { position_code: "ST", x: 60, y: 20 },
      { position_code: "ST", x: 40, y: 20 },
    ],
  },
  {
    code: "4-1-2-2-1",
    name: "4-1-2-2-1 Double Wide",
    descriptionKey: "formationTpl.4-1-2-2-1",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "RB", x: 85, y: 72 },
      { position_code: "CB", x: 62, y: 75 },
      { position_code: "CB", x: 38, y: 75 },
      { position_code: "LB", x: 15, y: 72 },
      { position_code: "CDM", x: 50, y: 62 },
      { position_code: "CM", x: 65, y: 48 },
      { position_code: "CM", x: 35, y: 48 },
      { position_code: "RW", x: 85, y: 32 },
      { position_code: "LW", x: 15, y: 32 },
      { position_code: "ST", x: 50, y: 18 },
    ],
  },
  {
    code: "3-3-4",
    name: "3-3-4 Ultra Offensive",
    descriptionKey: "formationTpl.3-3-4",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "CB", x: 75, y: 75 },
      { position_code: "CB", x: 50, y: 78 },
      { position_code: "CB", x: 25, y: 75 },
      { position_code: "CM", x: 70, y: 52 },
      { position_code: "CM", x: 50, y: 55 },
      { position_code: "CM", x: 30, y: 52 },
      { position_code: "RW", x: 85, y: 24 },
      { position_code: "ST", x: 60, y: 18 },
      { position_code: "ST", x: 40, y: 18 },
      { position_code: "LW", x: 15, y: 24 },
    ],
  },
  {
    code: "3-3-3-1",
    name: "3-3-3-1 Bielsa Style",
    descriptionKey: "formationTpl.3-3-3-1",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "CB", x: 75, y: 75 },
      { position_code: "CB", x: 50, y: 78 },
      { position_code: "CB", x: 25, y: 75 },
      { position_code: "CDM", x: 70, y: 58 },
      { position_code: "CDM", x: 50, y: 60 },
      { position_code: "CDM", x: 30, y: 58 },
      { position_code: "RW", x: 85, y: 35 },
      { position_code: "CAM", x: 50, y: 32 },
      { position_code: "LW", x: 15, y: 35 },
      { position_code: "ST", x: 50, y: 18 },
    ],
  },
  {
    code: "5-3-1-1",
    name: "5-3-1-1 Counter Shield",
    descriptionKey: "formationTpl.5-3-1-1",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "RWB", x: 90, y: 65 },
      { position_code: "CB", x: 72, y: 75 },
      { position_code: "CB", x: 50, y: 78 },
      { position_code: "CB", x: 28, y: 75 },
      { position_code: "LWB", x: 10, y: 65 },
      { position_code: "CM", x: 65, y: 48 },
      { position_code: "CDM", x: 50, y: 58 },
      { position_code: "CM", x: 35, y: 48 },
      { position_code: "CAM", x: 50, y: 32 },
      { position_code: "ST", x: 50, y: 18 },
    ],
  },
  {
    code: "3-3-2-2",
    name: "3-3-2-2 Double Duet",
    descriptionKey: "formationTpl.3-3-2-2",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "CB", x: 75, y: 75 },
      { position_code: "CB", x: 50, y: 78 },
      { position_code: "CB", x: 25, y: 75 },
      { position_code: "CM", x: 70, y: 52 },
      { position_code: "CDM", x: 50, y: 58 },
      { position_code: "CM", x: 30, y: 52 },
      { position_code: "CAM", x: 62, y: 36 },
      { position_code: "CAM", x: 38, y: 36 },
      { position_code: "ST", x: 60, y: 20 },
      { position_code: "ST", x: 40, y: 20 },
    ],
  },
  {
    code: "3-5-1-1",
    name: "3-5-1-1 Compact",
    descriptionKey: "formationTpl.3-5-1-1",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "CB", x: 75, y: 75 },
      { position_code: "CB", x: 50, y: 78 },
      { position_code: "CB", x: 25, y: 75 },
      { position_code: "RWB", x: 88, y: 50 },
      { position_code: "CM", x: 65, y: 48 },
      { position_code: "CDM", x: 50, y: 60 },
      { position_code: "CM", x: 35, y: 48 },
      { position_code: "LWB", x: 12, y: 50 },
      { position_code: "CAM", x: 50, y: 32 },
      { position_code: "ST", x: 50, y: 18 },
    ],
  },
  {
    code: "2-3-2-3",
    name: "2-3-2-3 Pyramid Method",
    descriptionKey: "formationTpl.2-3-2-3",
    positions: [
      { position_code: "GK", x: 50, y: 92 },
      { position_code: "CB", x: 65, y: 78 },
      { position_code: "CB", x: 35, y: 78 },
      { position_code: "RM", x: 85, y: 55 },
      { position_code: "CDM", x: 50, y: 62 },
      { position_code: "LM", x: 15, y: 55 },
      { position_code: "CAM", x: 62, y: 38 },
      { position_code: "CAM", x: 38, y: 38 },
      { position_code: "RW", x: 85, y: 22 },
      { position_code: "ST", x: 50, y: 18 },
      { position_code: "LW", x: 15, y: 22 },
    ],
  },
];

export async function fetchFormations(clubId: string | number): Promise<Formation[]> {
  return apiFetch<Formation[]>(`/api/v1/clubs/${clubId}/formations`);
}

export async function fetchFormation(id: string | number): Promise<Formation> {
  return apiFetch<Formation>(`/api/v1/formations/${id}`);
}

export async function createFormation(clubId: string | number, input: FormationInput): Promise<Formation> {
  return apiFetch<Formation>(`/api/v1/clubs/${clubId}/formations`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateFormation(id: string | number, input: FormationInput): Promise<Formation> {
  return apiFetch<Formation>(`/api/v1/formations/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export async function deleteFormation(id: string | number): Promise<void> {
  await apiFetch<void>(`/api/v1/formations/${id}`, {
    method: "DELETE",
  });
}

export async function duplicateFormation(id: string | number): Promise<Formation> {
  return apiFetch<Formation>(`/api/v1/formations/${id}/duplicate`, {
    method: "POST",
  });
}
