export const DEFAULT_BRAND_COLORS: Record<string, string> = {
  LOGITECH: "#0066CC",
  RAZER: "#00FF00",
  STEELSERIES: "#FF6600",
  HYPERX: "#FF2D55",
  RAMPAGE: "#8B5CF6",
  CORSAIR: "#FFD700"
};

export function ensureColor(hex: string) {
  const normalized = hex.trim().toUpperCase();
  if (!/^#([0-9A-F]{6})$/.test(normalized)) {
    throw new Error("Invalid color hex");
  }
  return normalized;
}

