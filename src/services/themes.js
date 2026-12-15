// Temas de color, formas de botón, paleta de colores y colores recientes.
// Todo se guarda solo en este dispositivo.

export const DEFAULT_THEME = "tapete";
export const DEFAULT_PAD_STYLE = "classic";

// Cada tema cambia las variables --sb-* que usa toda la app.
// "ivory" es el color claro (cartas y textos), "ink" el oscuro.
export const THEMES = [
  {
    id: "tapete",
    name: "Tapete mágico",
    vars: {
      felt: "#0e3b36",
      feltDeep: "#082624",
      surface: "#17514a",
      ivory: "#f7f4ea",
      muted: "#a9c4bd",
      ink: "#14201f",
      red: "#c92a45",
      gold: "#f4b63f"
    }
  },
  {
    id: "medianoche",
    name: "Medianoche",
    vars: {
      felt: "#0f1d3a",
      feltDeep: "#091226",
      surface: "#1b2d57",
      ivory: "#f4f6fb",
      muted: "#9db0d6",
      ink: "#101a33",
      red: "#e0446a",
      gold: "#ffc94d"
    }
  },
  {
    id: "terciopelo",
    name: "Terciopelo rojo",
    vars: {
      felt: "#4a1020",
      feltDeep: "#2f0a15",
      surface: "#6b1a2f",
      ivory: "#fbf3ea",
      muted: "#d9aab5",
      ink: "#2a0e16",
      red: "#e63946",
      gold: "#f6c453"
    }
  },
  {
    id: "mistico",
    name: "Místico",
    vars: {
      felt: "#2a1650",
      feltDeep: "#1a0e33",
      surface: "#3f2573",
      ivory: "#f6f1fc",
      muted: "#b9a6e0",
      ink: "#1e1236",
      red: "#e0457b",
      gold: "#ffcf5c"
    }
  },
  {
    id: "oceano",
    name: "Océano",
    vars: {
      felt: "#0b3c4d",
      feltDeep: "#062833",
      surface: "#11566d",
      ivory: "#f1fafc",
      muted: "#9fcad6",
      ink: "#0f2a33",
      red: "#e4572e",
      gold: "#ffd166"
    }
  },
  {
    id: "atardecer",
    name: "Atardecer",
    vars: {
      felt: "#3b2116",
      feltDeep: "#26140c",
      surface: "#57341f",
      ivory: "#fbf1e6",
      muted: "#d6b9a3",
      ink: "#2a170d",
      red: "#d94841",
      gold: "#ffb347"
    }
  },
  {
    id: "grafito",
    name: "Grafito",
    vars: {
      felt: "#1f2328",
      feltDeep: "#14171a",
      surface: "#2e343b",
      ivory: "#f2f4f6",
      muted: "#a3acb6",
      ink: "#14171a",
      red: "#e5484d",
      gold: "#f5a524"
    }
  }
];

// Formas de los botones (diseño)
export const PAD_STYLES = [
  { id: "classic", name: "Clásico", radius: "10px", flat: false },
  { id: "round", name: "Redondeado", radius: "22px", flat: false },
  { id: "square", name: "Cuadrado", radius: "3px", flat: false },
  { id: "flat", name: "Plano", radius: "8px", flat: true }
];

// Paleta por defecto para pintar botones. El blanco es "sin color".
export const BASE_COLORS = [
  "#ffffff",
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#facc15",
  "#a3e635",
  "#22c55e",
  "#10b981",
  "#14b8a6",
  "#06b6d4",
  "#38bdf8",
  "#3b82f6",
  "#6366f1",
  "#8b5cf6",
  "#d946ef",
  "#f472b6",
  "#fb7185",
  "#92400e",
  "#64748b",
  "#1e293b"
];

function hexToRgb(hex) {
  const c = String(hex).replace("#", "");
  return [
    parseInt(c.slice(0, 2), 16),
    parseInt(c.slice(2, 4), 16),
    parseInt(c.slice(4, 6), 16)
  ];
}

export function isValidTheme(id) {
  return THEMES.some(t => t.id === id);
}

export function isValidPadStyle(id) {
  return PAD_STYLES.some(s => s.id === id);
}

// Cambia los colores y la forma de los botones de toda la app
export function applyAppearance(themeId, padStyleId) {
  if (typeof document === "undefined") return;
  const theme = THEMES.find(t => t.id === themeId) || THEMES[0];
  const root = document.documentElement;
  const v = theme.vars;
  const [r, g, b] = hexToRgb(v.ivory);

  root.style.setProperty("--sb-felt", v.felt);
  root.style.setProperty("--sb-felt-deep", v.feltDeep);
  root.style.setProperty("--sb-surface", v.surface);
  root.style.setProperty("--sb-line", `rgba(${r}, ${g}, ${b}, 0.18)`);
  root.style.setProperty("--sb-ivory", v.ivory);
  root.style.setProperty("--sb-muted", v.muted);
  root.style.setProperty("--sb-ink", v.ink);
  root.style.setProperty("--sb-red", v.red);
  root.style.setProperty("--sb-gold", v.gold);

  const style = PAD_STYLES.find(s => s.id === padStyleId) || PAD_STYLES[0];
  root.dataset.padStyle = style.id;
}

/* ================= Colores usados recientemente ================= */
const RECENT_KEY = "showbeat_recent_colors_v1";
const RECENT_LIMIT = 10;

const normalizeColor = c => String(c || "").trim().toLowerCase();
const isHex = c => /^#[0-9a-f]{6}$/.test(c);

export function loadRecentColors() {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(raw)
      ? raw.map(normalizeColor).filter(isHex).slice(0, RECENT_LIMIT)
      : [];
  } catch {
    return [];
  }
}

// Pone el color al principio de la lista y devuelve la lista nueva.
// El blanco (sin color) no se guarda como reciente.
export function pushRecentColor(color) {
  const c = normalizeColor(color);
  const current = loadRecentColors();
  if (!isHex(c) || c === "#ffffff") return current;
  const next = [c, ...current.filter(x => x !== c)].slice(0, RECENT_LIMIT);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // sin espacio: se queda solo en memoria
  }
  return next;
}
