import {
  CollectionId,
  EditionType,
  JerseySize,
  ProductType,
  SportId,
} from '@/lib/catalog';

export type SortOption =
  | 'popular'
  | 'price-asc'
  | 'price-desc'
  | 'newest'
  | 'retro';

export const PRODUCT_TYPE_OPTIONS: { id: ProductType; label: string }[] = [
  { id: 'camiseta', label: 'Camisetas' },
  { id: 'short', label: 'Shorts' },
  { id: 'conjunto', label: 'Conjuntos' },
  { id: 'campera', label: 'Camperas' },
  { id: 'accesorio', label: 'Accesorios' },
];

export const SPORT_OPTIONS: { id: SportId; label: string }[] = [
  { id: 'futbol', label: 'Fútbol' },
  { id: 'basquet', label: 'Básquetbol' },
  { id: 'rugby', label: 'Rugby' },
  { id: 'voley', label: 'Vóley' },
  { id: 'otro', label: 'Otros' },
];

export const COLLECTION_OPTIONS: { id: CollectionId; label: string }[] = [
  { id: 'selecciones', label: 'Selecciones' },
  { id: 'clubes-uy', label: 'Clubes uruguayos' },
  { id: 'clubes-int', label: 'Clubes internacionales' },
  { id: 'retro', label: 'Retro' },
  { id: 'actual', label: 'Colección actual' },
];

export const TRENDING_TAGS = [
  { label: 'Selección Uruguaya', query: 'Uruguay' },
  { label: 'Peñarol', query: 'Peñarol' },
  { label: 'Nacional', query: 'Nacional' },
  { label: 'Real Madrid', query: 'Real Madrid' },
  { label: 'Retro 2010 Forlán', query: 'Forlán' },
  { label: 'Messi 10', query: 'Messi' },
  { label: 'Darwin Núñez', query: 'Darwin' },
];

export const EDITION_OPTIONS: { id: EditionType; label: string }[] = [
  { id: 'Versión Jugador', label: 'Versión Jugador (Corte Atlético)' },
  { id: 'Versión Hincha', label: 'Versión Hincha (Calce Clásico)' },
  { id: 'Retro Histórica', label: 'Retro Histórica' },
  { id: 'Conjunto', label: 'Conjunto / Short / Campera' },
];

export const SIZE_OPTIONS: JerseySize[] = ['S', 'M', 'L', 'XL', 'XXL', '3XL', 'Kids'];
