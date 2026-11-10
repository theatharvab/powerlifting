import type { ThemeAccent } from '../types';

export const ACCENT_PRESETS: ThemeAccent[] = [
  { id: 'racing-red',    name: 'Racing Red',     color: '#D62832', highlight: '#F04444', muted: '#572126' },
  { id: 'crimson',       name: 'Crimson',         color: '#A71930', highlight: '#C82030', muted: '#421018' },
  { id: 'mclaren-orange',name: 'McLaren Orange',  color: '#FF5A36', highlight: '#FF7A56', muted: '#6B2518' },
  { id: 'electric-blue', name: 'Electric Blue',   color: '#318CE7', highlight: '#5AAEF2', muted: '#143660' },
  { id: 'ice-blue',      name: 'Ice Blue',        color: '#55C5E8', highlight: '#7ED4F0', muted: '#1A4F60' },
  { id: 'racing-green',  name: 'Racing Green',    color: '#36A66B', highlight: '#55C88A', muted: '#143D28' },
  { id: 'volt-green',    name: 'Volt Green',      color: '#B6E34B', highlight: '#CCEE6E', muted: '#3D5010' },
  { id: 'purple',        name: 'Purple',          color: '#9466DB', highlight: '#B088EE', muted: '#3A2060' },
  { id: 'gold',          name: 'Gold',            color: '#D6A638', highlight: '#EFC060', muted: '#5A4010' },
];

export function applyAccent(accentId: string, customColor?: string | null) {
  const preset = ACCENT_PRESETS.find((p) => p.id === accentId);
  const color = customColor || preset?.color || '#D62832';
  const highlight = preset?.highlight || color;
  const muted = preset?.muted || '#3A1010';

  document.documentElement.style.setProperty('--accent', color);
  document.documentElement.style.setProperty('--accent-highlight', highlight);
  document.documentElement.style.setProperty('--accent-muted', muted);
}
