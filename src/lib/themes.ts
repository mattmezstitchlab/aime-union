export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  accent: string;
  accentSoft: string;
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  line: string;
  display: string;
  body: string;
  radius: string;
}

export const THEMES: ThemePreset[] = [
  {
    id: 'noir',
    name: 'Noir & blanc',
    description: 'Papier blanc, encre noire, filets gris.',
    accent: '#0a0a0a',
    accentSoft: '#f1f1ef',
    bg: '#ffffff',
    surface: '#ffffff',
    ink: '#0a0a0a',
    muted: '#8b8b86',
    line: '#e4e4e1',
    display: "'Archivo', Helvetica, Arial, sans-serif",
    body: "'Archivo', Helvetica, Arial, sans-serif",
    radius: '0px',
  },
  {
    id: 'craie',
    name: 'Craie',
    description: 'Fond gris clair, mise en page très éditoriale.',
    accent: '#0a0a0a',
    accentSoft: '#e9e9e6',
    bg: '#f3f3f1',
    surface: '#ffffff',
    ink: '#0a0a0a',
    muted: '#8b8b86',
    line: '#dededa',
    display: "'Archivo', Helvetica, Arial, sans-serif",
    body: "'Archivo', Helvetica, Arial, sans-serif",
    radius: '0px',
  },
  {
    id: 'graphite',
    name: 'Graphite',
    description: 'Blanc cassé, contrastes francs, filets fines.',
    accent: '#111111',
    accentSoft: '#ececea',
    bg: '#fafaf9',
    surface: '#ffffff',
    ink: '#111111',
    muted: '#86867f',
    line: '#e6e6e3',
    display: "'Archivo', Helvetica, Arial, sans-serif",
    body: "'Archivo', Helvetica, Arial, sans-serif",
    radius: '0px',
  },
  {
    id: 'anthracite',
    name: 'Anthracite',
    description: 'Version sombre, pour les mariés préfère la nuit.',
    accent: '#ffffff',
    accentSoft: '#232323',
    bg: '#111111',
    surface: '#1a1a1a',
    ink: '#f4f4f2',
    muted: '#8f8f89',
    line: '#2b2b2b',
    display: "'Archivo', Helvetica, Arial, sans-serif",
    body: "'Archivo', Helvetica, Arial, sans-serif",
    radius: '0px',
  },
  {
    id: 'etroit',
    name: 'Étroit',
    description: 'Titrage condensé, ton plus urbain.',
    accent: '#0a0a0a',
    accentSoft: '#f1f1ef',
    bg: '#ffffff',
    surface: '#ffffff',
    ink: '#0a0a0a',
    muted: '#8b8b86',
    line: '#e4e4e1',
    display: "'Archivo Narrow', Helvetica, Arial, sans-serif",
    body: "'Archivo', Helvetica, Arial, sans-serif",
    radius: '0px',
  },
];

export const DISPLAY_FONTS = [
  { id: 'archivo', label: 'Archivo', value: "'Archivo', Helvetica, Arial, sans-serif" },
  { id: 'archivo-narrow', label: 'Archivo Narrow', value: "'Archivo Narrow', Helvetica, Arial, sans-serif" },
];

export const BODY_FONTS = [
  { id: 'archivo', label: 'Archivo', value: "'Archivo', Helvetica, Arial, sans-serif" },
  { id: 'inter-tight', label: 'Inter Tight', value: "'Inter Tight', Helvetica, Arial, sans-serif" },
];

export function getTheme(id?: string | null): ThemePreset {
  return THEMES.find((t) => t.id === id) || THEMES[0];
}

export function themeVars(
  theme: ThemePreset,
  accent?: string | null,
  displayFont?: string | null,
  bodyFont?: string | null,
) {
  return {
    '--accent': accent || theme.accent,
    '--accent-soft': theme.accentSoft,
    '--bg': theme.bg,
    '--surface': theme.surface,
    '--ink': theme.ink,
    '--muted': theme.muted,
    '--line': theme.line,
    '--display': displayFont || theme.display,
    '--body': bodyFont || theme.body,
    '--radius': theme.radius,
  } as React.CSSProperties;
}
