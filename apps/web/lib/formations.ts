import { API_URL, apiFetch } from "./api";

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
  description: string;
  positions: { position_code: string; x: number; y: number }[];
}

export const DEFAULT_FORMATION_TEMPLATES: FormationTemplate[] = [
  {
    code: "4-3-3",
    name: "4-3-3 Attacking",
    description: "Formasi seimbang dengan tiga penyerang dan tiga gelandang.",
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
    description: "Formasi klasik dengan dua penyerang dan dua barisan empat pemain.",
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
    description: "Formasi modern dengan double pivot dan tiga gelandang serang.",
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
    description: "Formasi dengan tiga bek tengah dan dua wingback agresif.",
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
    description: "Formasi ofensif dengan tiga penyerang sejajar.",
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
    description: "Formasi bertahan kuat dengan lima bek di lini belakang.",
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
    description: "Formasi penguasaan bola dengan gelandang bertahan tunggal.",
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
    description: "Formasi pohon natal dengan tiga gelandang tengah dan dua trequartista.",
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
    description: "Formasi diamond sempit dengan gelandang bertahan dan penyerang ganda.",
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
    description: "Formasi taktik posisi modern dengan double pivot dan kuartet penyerang.",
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
    description: "Formasi sangat rapat dengan lima bek dan empat gelandang sejajar.",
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
    description: "Formasi solid lini tengah mendominasi lapangan.",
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
    description: "Formasi 4-4-1-1 dengan second striker di belakang penyerang utama.",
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
    description: "Formasi dengan dua gelandang bertahan dan empat pemain di lini depan.",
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
    description: "Formasi sangat menyerang dengan empat penyerang murni.",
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
    description: "Formasi fleksibel dengan dua penyerang lubang di belakang striker.",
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
    description: "Formasi tiga bek dengan trequartista dan dua penyerang tajam.",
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
    description: "Formasi empat bek, tiga gelandang tengah, satu CAM dan dua penyerang.",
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
    description: "Formasi serangan balik cepat dengan tiga penyerang depan.",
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
    description: "Formasi blok pertahanan lima pemain dengan dua gelandang dan dua winger.",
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
    description: "Formasi menyerang dengan double pivot, satu playmaker dan tiga penyerang.",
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
    description: "Formasi 4-1-2-3 dengan satu gelandang jangkar dan dua gelandang tengah.",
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
    description: "Formasi tiga bek dengan gelandang bertahan tunggal dan empat gelandang sejajar.",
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
    description: "Formasi menyerang langsung dengan tiga gelandang serang dan dua striker.",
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
    description: "Formasi modern dengan gelandang jangkar, dua CM, dua winger dan striker tunggal.",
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
    description: "Formasi sangat menyerang dengan tiga bek, tiga gelandang, dan empat penyerang.",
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
    description: "Formasi intensitas tinggi dengan tiga gelandang serang sejajar.",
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
    description: "Formasi bertahan lima pemain dengan second striker di belakang target man.",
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
    description: "Formasi unik dengan dua gelandang serang dan dua penyerang.",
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
    description: "Formasi solid lini tengah dengan lima gelandang dan satu penyerang tunggal.",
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
    description: "Formasi klasik piramida modern dengan 2 bek dan lini depan kuasi-winger.",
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
