import { CompetitionId, EditionType, JerseySize } from '@/lib/catalog';

export type SortOption =
  | 'popular'
  | 'price-asc'
  | 'price-desc'
  | 'newest'
  | 'retro';

export const COMPETITION_OPTIONS: { id: CompetitionId; label: string }[] = [
  { id: 'seleccion-uruguaya', label: 'Selección Uruguaya' },
  { id: 'auf-clausura', label: 'Torneo AUF Clausura' },
  { id: 'champions-league', label: 'UEFA Champions League' },
  { id: 'libertadores', label: 'Conmebol Libertadores' },
  { id: 'retro-clasicas', label: 'Ediciones Retro Clásicas' },
  { id: 'mls-america', label: 'MLS & América' },
  { id: 'conjuntos', label: 'Conjuntos, Shorts & Medias' },
];

export const TRENDING_TAGS = [
  { label: 'Selección Uruguaya', query: 'Uruguay' },
  { label: 'Peñarol 1891', query: 'Peñarol' },
  { label: 'Nacional 2024', query: 'Nacional' },
  { label: 'Real Madrid', query: 'Real Madrid' },
  { label: 'Retro 2010 Forlán', query: 'Forlán' },
  { label: 'Messi 10 Rosa', query: 'Messi' },
  { label: 'Darwin Núñez', query: 'Darwin' },
];

export const EDITION_OPTIONS: { id: EditionType; label: string }[] = [
  { id: 'Match Pro', label: 'Jugador Match Pro (Ajuste Atlético)' },
  { id: 'Fan Edition', label: 'Hincha Fan Edition (Corte Cómodo)' },
  { id: 'Retro Histórica', label: 'Retro Histórica de Época' },
  { id: 'Conjunto', label: 'Conjunto / Short / Campera' },
];

export const SIZE_OPTIONS: JerseySize[] = ['S', 'M', 'L', 'XL', 'XXL', '3XL', 'Kids'];
