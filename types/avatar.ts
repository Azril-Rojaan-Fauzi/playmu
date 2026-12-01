export type AvatarGender = "ikhwan" | "akhwat";

export type AvatarSkinTone = "light" | "medium" | "tan";

export type IkhwanHeadStyle = "peci" | "kopiah" | "sorban";
export type AkhwatHijabStyle = "bergo" | "segiempat" | "pashmina";

export type AkhwatTopStyle = "gamis" | "baju_muslim";

export interface MuslimAvatarConfig {
  gender: AvatarGender;
  skinTone: AvatarSkinTone;
  // Ikhwan
  ikhwanHead: IkhwanHeadStyle;
  // Akhwat
  akhwatHijab: AkhwatHijabStyle;
  akhwatHijabColor: string;
  akhwatTop: AkhwatTopStyle;
  // Shared colors
  topColor: string;
  bottomColor: string;
}

export const DEFAULT_AVATAR_CONFIG: MuslimAvatarConfig = {
  gender: "ikhwan",
  skinTone: "medium",
  ikhwanHead: "peci",
  akhwatHijab: "segiempat",
  akhwatHijabColor: "#4D7C5D",
  akhwatTop: "baju_muslim",
  topColor: "#F8FAFC",
  bottomColor: "#1E3A5F",
};

export const SKIN_TONES: { id: AvatarSkinTone; label: string; hex: string }[] = [
  { id: "light", label: "Cerah", hex: "#FBE1C8" },
  { id: "medium", label: "Sawo Matang", hex: "#E5B48C" },
  { id: "tan", label: "Cokelat Hangat", hex: "#C68B59" },
];

export const IKHWAN_HEAD_OPTIONS: { id: IkhwanHeadStyle; label: string }[] = [
  { id: "peci", label: "Peci" },
  { id: "kopiah", label: "Kopiah" },
  { id: "sorban", label: "Sorban" },
];

export const AKHWAT_HIJAB_OPTIONS: { id: AkhwatHijabStyle; label: string }[] = [
  { id: "bergo", label: "Bergo" },
  { id: "segiempat", label: "Segiempat" },
  { id: "pashmina", label: "Pashmina" },
];

export const AKHWAT_TOP_OPTIONS: { id: AkhwatTopStyle; label: string }[] = [
  { id: "baju_muslim", label: "Baju Muslim" },
  { id: "gamis", label: "Gamis" },
];

export const TOP_COLORS: { label: string; hex: string }[] = [
  { label: "Putih", hex: "#F8FAFC" },
  { label: "Navy", hex: "#1E3A5F" },
  { label: "Biru Langit", hex: "#38BDF8" },
  { label: "Krem", hex: "#F5E6C8" },
  { label: "Sage", hex: "#4D7C5D" },
  { label: "Dusty Rose", hex: "#BE6E82" },
];

export const BOTTOM_COLORS: { label: string; hex: string }[] = [
  { label: "Navy", hex: "#1E3A5F" },
  { label: "Hijau Zamrud", hex: "#047857" },
  { label: "Maroon", hex: "#881337" },
  { label: "Cokelat", hex: "#78350F" },
  { label: "Hitam", hex: "#1F2937" },
  { label: "Krem", hex: "#D6C3A5" },
];
