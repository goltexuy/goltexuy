export type JerseySize = 'S' | 'M' | 'L' | 'XL' | 'XXL' | '3XL' | 'Kids';

export type ProductType =
  | 'camiseta'
  | 'short'
  | 'conjunto'
  | 'campera'
  | 'accesorio';

export type SportId = 'futbol' | 'basquet' | 'rugby' | 'voley' | 'otro';

export type CollectionId =
  | 'selecciones'
  | 'clubes-uy'
  | 'clubes-int'
  | 'retro'
  | 'actual';

export type EditionType =
  | 'Versión Jugador'
  | 'Versión Hincha'
  | 'Retro Histórica'
  | 'Manga Larga'
  | 'Conjunto'
  | 'Accesorios';

export interface ProductGalleryItem {
  url: string;
  label: string;
  caption: string;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  shortName: string;
  club: string;
  leagueLabel: string;
  collection: CollectionId;
  productType: ProductType;
  sport: SportId;
  categoryTab: 'la-celeste' | 'clubes-uy' | 'internacionales' | 'retro';
  edition: EditionType;
  badge?: {
    text: string;
    variant: 'celeste' | 'gold' | 'sale' | 'dark';
  };
  secondaryBadge?: string;
  priceUYU: number;
  fanPriceUYU?: number;
  originalPriceUYU?: number;
  rating: number;
  reviewCount: number;
  sizes: JerseySize[];
  defaultSize: JerseySize;
  inStockImmediate: boolean;
  stockRemaining?: number;
  image: string;
  gallery?: ProductGalleryItem[];
  description: string;
  techSpecs: string[];
  playerPreset?: { name: string; number: string };
  supportsCustomization: boolean;
}

export interface ReviewItem {
  id: string;
  author: string;
  location: string;
  rating: number;
  dateLabel: string;
  title: string;
  comment: string;
  avatar?: string;
}

export const URUGUAY_DEPARTMENTS = [
  { id: 'montevideo', name: 'Montevideo', defaultLocality: 'Pocitos, Parque Batlle, Buceo' },
  { id: 'canelones', name: 'Canelones', defaultLocality: 'Ciudad de la Costa / Las Piedras' },
  { id: 'maldonado', name: 'Maldonado', defaultLocality: 'Punta del Este / Maldonado Centro' },
  { id: 'salto', name: 'Salto', defaultLocality: 'Salto Centro' },
  { id: 'paysandu', name: 'Paysandú', defaultLocality: 'Paysandú Centro' },
  { id: 'colonia', name: 'Colonia', defaultLocality: 'Colonia del Sacramento' },
  { id: 'san_jose', name: 'San José', defaultLocality: 'San José de Mayo' },
  { id: 'tacuarembo', name: 'Tacuarembó', defaultLocality: 'Tacuarembó' },
  { id: 'rivera', name: 'Rivera', defaultLocality: 'Rivera' },
  { id: 'durazno', name: 'Durazno', defaultLocality: 'Durazno' },
  { id: 'florida', name: 'Florida', defaultLocality: 'Florida' },
  { id: 'lavalleja', name: 'Lavalleja', defaultLocality: 'Minas' },
  { id: 'rocha', name: 'Rocha', defaultLocality: 'Rocha / La Paloma' },
  { id: 'soriano', name: 'Soriano', defaultLocality: 'Mercedes' },
  { id: 'rio_negro', name: 'Río Negro', defaultLocality: 'Fray Bentos' },
  { id: 'artigas', name: 'Artigas', defaultLocality: 'Artigas' },
  { id: 'cerro_largo', name: 'Cerro Largo', defaultLocality: 'Melo' },
  { id: 'treinta_y_tres', name: 'Treinta y Tres', defaultLocality: 'Treinta y Tres' },
  { id: 'flores', name: 'Flores', defaultLocality: 'Trinidad' },
] as const;

export const PLAYER_PRESETS = [
  { label: 'F. Valverde #15', name: 'VALVERDE', number: '15' },
  { label: 'Darwin #9', name: 'DARWIN', number: '9' },
  { label: 'L. Suárez #9', name: 'SUÁREZ', number: '9' },
  { label: 'R. Araujo #4', name: 'ARAUJO', number: '4' },
  { label: 'De Arrascaeta #10', name: 'DE ARRASCAETA', number: '10' },
] as const;

export const CATEGORY_BENTO = [
  {
    id: 'la-celeste',
    kicker: 'Manto Sagrado',
    title: 'La Celeste',
    subtitle: 'Selección Uruguaya',
    goldKicker: false,
    href: '/catalogo?coleccion=selecciones&equipo=uruguay',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCUvv2tB_MeWh-JzYh_bUTSBMPW57eP1ojOvKUG2O3H7_n1ziqPyKXQithbFzfArJxddvP1LsolTsVZ2VM49UJTNzkWTsWVWDiavYhi-KasHf6SU3jsu-tpBRp-Q9iVCA0u8Jx-2u1fOixgd03VpNar5qnZrZriXuketkUaa-OGEs56MQ38SnXkNbuDY_cV7iPVFsdn2VKUPjs-e2tMY_4l4pzVuOGHynoJx_bitw',
  },
  {
    id: 'clubes-uruguayos',
    kicker: 'Fútbol Local',
    title: 'Clubes uruguayos',
    subtitle: 'Peñarol, Nacional y más',
    goldKicker: false,
    href: '/catalogo?coleccion=clubes-uy',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC6wf2hcCwcagNX-s3tCmgjhG35j3XKKAZtN78dbUC6y9fJiOL3fwJEYABXWmGr0urYe0c7o23d2UqiekAzrbLMpGV0UQJFnCCDGGfNQf80ixXcn5v5ck29za79Mc8BDTej9cNWX-9q4uZpnhPJ5PO1wKYUtK5azG1I0xxqLVmgnbemUVCb2W3nKqzoyDy8I8RVCowngAFMMV_VrjonpE3xS63_pGmpkP75MBYoZg',
  },
  {
    id: 'clubes-internacionales',
    kicker: 'Internacional',
    title: 'Clubes internacionales',
    subtitle: 'Europa, América y más',
    goldKicker: false,
    href: '/catalogo?coleccion=clubes-int',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuArpxTX0q1ax0KOCsox79zrTVsYljcnZm9tbd6NLmAmTEz4oEM1r3FUspRB5g-AmHz7jkgLAiDiCr2cklkWVNaVx_ERGFnA7f4Sf5F8WGucr1GWJB5I2Hv_HssJU7WHODuoAU8pMIWbVwEkfKKQ8IgjgcUu7hIz9dZvDG4bOU9Gz0txOAp3P6z0AJOXoHqlahRO-Tegb3vkoUhgYzZRYurESY8GMBUqTOTAtY0xgg',
  },
  {
    id: 'basquetbol',
    kicker: 'Tablero',
    title: 'Básquetbol',
    subtitle: 'Camisetas y shorts',
    goldKicker: false,
    href: '/catalogo?deporte=basquet',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC32P-RXfnKQoohP9bioHCshGjK1Zm_W1GcuB3FjUkwayHPkrJtrMq9FXS7T-L-vR7eryv4gIId0dZqWllAeRim6IOgdnTN5ntkQcATN_OA-Yjt-orMNe93ujT94n1zNWF6XmeOitNCcrgYrYLRNZ5W-xFmbtqJ2qmSgiaUaDF0NyMiNjAKmPzjdqRFVmdl3N3fkpxujo9RCgZ5Ad6U1n_4PZ1mKqfHhHdi8cJcwQ',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'uruguay-titular-2024',
    slug: 'uruguay-titular-2024',
    sku: 'GLTX-URU-2401',
    name: 'Camiseta Selección Uruguay Titular 2024/25 Versión Jugador',
    shortName: 'Camiseta Uruguay Titular Celeste 2024',
    club: 'Selección Uruguaya',
    leagueLabel: 'SELECCIÓN URUGUAYA • 2024',
    collection: 'selecciones',
    productType: 'camiseta',
    sport: 'futbol',
    categoryTab: 'la-celeste',
    edition: 'Versión Jugador',
    badge: { text: 'SELECCIÓN', variant: 'celeste' },
    secondaryBadge: '-12% OFF VERSIÓN JUGADOR',
    priceUYU: 3490,
    fanPriceUYU: 2890,
    originalPriceUYU: 3990,
    rating: 5.0,
    reviewCount: 48,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    defaultSize: 'L',
    inStockImmediate: true,
    stockRemaining: 4,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC99pjkqEodTOeD7iZTOc0FlSUGltfAIy-1PMgpYGVfMitbXeXeooNtnjCC9h6Ss8RrPJtx-rdNloWQts0qDWzPMkfPl5ejprDn4CcNVHhpqC42PCu18-JJfYqHNzOb9lOj11SduHwmv4FfDq1h29Kd9wOQxq3xdxs2uOd1AiTzQWIWI0_eOy7ENlZ7qmCWeRn7nR7Ls3L6TApC3DdKMfyhmOZF-3_DkzhR5_TB4g',
    gallery: [
      {
        url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC99pjkqEodTOeD7iZTOc0FlSUGltfAIy-1PMgpYGVfMitbXeXeooNtnjCC9h6Ss8RrPJtx-rdNloWQts0qDWzPMkfPl5ejprDn4CcNVHhpqC42PCu18-JJfYqHNzOb9lOj11SduHwmv4FfDq1h29Kd9wOQxq3xdxs2uOd1AiTzQWIWI0_eOy7ENlZ7qmCWeRn7nR7Ls3L6TApC3DdKMfyhmOZF-3_DkzhR5_TB4g',
        label: 'Frente',
        caption: 'Frente Completo Match',
      },
      {
        url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAHILMJTXWeUdE0mff-cFy90qqR5WO9zH2vOYKIrvPBljKdiJK0L5UO5QmL_rHy9uYNyp5LairA7uLj5scPiMHxqA-3MeyInJAnGilDLUnNFebkWORhJqKuSuYuyAvx7oZqH-imzNqXdfsXk6fUYNgAQR5y-cSrobqQquy4H2jIweNkSqUZPn6MMV8Pg1jSIFi7_DcDgStLBSFx4lkwIknIsJC9Ud0QqoRbtwqm_g',
        label: 'Espalda',
        caption: 'Espalda con Dorsal',
      },
      {
        url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDcG8fRXBs7DmnEXBWQNqBQiRw35Wfdseoxr9exc9bUYgfyLO4oDiDMur0nOeu4_wOoLSvYSE9DEZGys7LbpCoSW7RiO7JYX_V6ZTds7jspHlH-RySIM2dsbVgCBsgYncxAwbRtUEMlhiFTXD36aOHuhKwQVAzlVAIhVk8Za_kg7-mJiZb0LB7uP0F9vJaddZ9obloK2DebR6z08UCXpZGyluvNIqgCxsPU5ukSxg',
        label: 'Escudo 3D',
        caption: 'Escudo AUF y 4 Estrellas',
      },
      {
        url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBqvkUs21zviUEg2MYBSdI_egCrzuWWaPv94wjfrBZrGHvr7mawJplTkHJePKH5Ggv-SZMacrciEnryRioRD0LQDS1cbqrIUxNFuEYIzyLp8WTw2xxxUpXXm7cZHH1gA5VCcAWv3sj1mO_jXG6qfQGxHVYtLgdRFdJw0rETbZ7C0jKJGzuzSxcOosev09M8LzJvdRDkODpCgSvSRfVsoRzVhdiaqhudg0vxb9a5dg',
        label: 'Tejido',
        caption: 'Detalle de Tela Ultraweave',
      },
      {
        url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC_uBRkoFih32i9wgw5MaUZDHoxiv67bQuh8Hz7VM0QtiZwHzrj6o6xA5Op-g9TNNL_PaT6znkHD7dLTFjx3l3DEnaiTEY0Zu4GjuFKDsIoVC90LqgPR7YCWN_iHAw1BoaHYg148b-LDEBkxb_vlKKzlWuYSrr14s8Zmb7ehjfVSPOcbMb7UNSz34wZc2EX5lEwCUbOJqD-7pKNzC5yU-FJiF-OYWiMWIbaHYwGyQ',
        label: 'Etiqueta',
        caption: 'Detalle de Escudo y Etiqueta',
      },
    ],
    description:
      'El manto de La Celeste para la temporada 2024/25 y Copa América. Tejido microperforado Ultraweave de alto rendimiento con las cuatro estrellas doradas bordadas sobre el escudo AUF.',
    techSpecs: [
      'Tejido Ultraweave Match: Microfibra ultra ligera de alto rendimiento con ingeniería de ventilación por zonas.',
      'Escudo AUF 3D: Emblema de la Asociación Uruguaya de Fútbol con las 4 estrellas doradas termoaplicadas en relieve táctil.',
      'Detalles Celestes: Cuello en V elástico ergonómico con remates blancos y costuras reforzadas.',
    ],
    supportsCustomization: true,
  },
  {
    id: 'retro-uruguay-2010-forlan',
    slug: 'retro-uruguay-2010-forlan',
    sku: 'GLTX-RET-1010',
    name: 'Camiseta Retro Uruguay 2010 Forlán #10 ',
    shortName: 'Camiseta Retro Uruguay 2010 Forlán #10',
    club: 'Selección Uruguaya',
    leagueLabel: 'COPA DEL MUNDO 2010 • BALÓN DE ORO',
    collection: 'retro',
    productType: 'camiseta',
    sport: 'futbol',
    categoryTab: 'retro',
    edition: 'Retro Histórica',
    badge: { text: 'EDICIÓN ESPECIAL', variant: 'gold' },
    secondaryBadge: 'BALÓN DE ORO',
    priceUYU: 2990,
    originalPriceUYU: 3490,
    rating: 5.0,
    reviewCount: 52,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    defaultSize: 'L',
    inStockImmediate: true,
    stockRemaining: 6,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBDSt0aeNY2eIjJjWAgjIsykaNeOfrvkXJEQOhtIE4mPLmhgxI7o5BXH-gjgfaSEdG3YbNl8BWy2KdRr6CJrT1pf-4EU16zSlbwtiBpV-39ZxqLxI3zugk7ifAzknfnSLOKHPxsb3kLFgwE25l8NAprndll6ryDYeMd4vfK7P7_E6oxeZg3V4ntv46MQM0kJn34AcWqXe5erj3XdHfZ3dp-Btogw_y3Us7rbkyWwQ',
    description:
      'Reliquia histórica de Sudáfrica 2010 con el mítico Sol de Mayo sublimado en el pecho y la tipografía dorada del Balón de Oro del torneo.',
    techSpecs: [
      'Estampado dorado FORLÁN #10 incluido en espalda y pecho.',
      'Sol de Mayo integrado en relieve sutil sobre la tela celeste.',
      'Cuello clásico de competencia con ribete blanco y escudo bordado.',
    ],
    playerPreset: { name: 'FORLÁN', number: '10' },
    supportsCustomization: true,
  },
  {
    id: 'penarol-titular-2024',
    slug: 'penarol-titular-2024',
    sku: 'GLTX-CAP-2401',
    name: 'Camiseta Peñarol Titular 2024/25',
    shortName: 'Camiseta Peñarol Titular 2024/25',
    club: 'C.A. Peñarol',
    leagueLabel: 'CAMPEONATO URUGUAYO • AUF',
    collection: 'clubes-uy',
    productType: 'camiseta',
    sport: 'futbol',
    categoryTab: 'clubes-uy',
    edition: 'Versión Hincha',
    badge: { text: 'NUEVA TEMPORADA', variant: 'dark' },
    priceUYU: 3290,
    fanPriceUYU: 2990,
    originalPriceUYU: 3690,
    rating: 4.9,
    reviewCount: 38,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    defaultSize: 'M',
    inStockImmediate: true,
    stockRemaining: 7,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCmdJ6PQe_sfMxMLIlQFJf41k9mCI6e3_54wcuObegRS2yGr7nB2KLq3TrGM8QK7DNLSkNl9Xmt_4CEvOPuXpnc8ULXH-3UKabhuzG8nmPGeihGaDhUUw8wLFyZzcV7jsTcQjrYa4FTNPpNxdXLVe3-pv-D-ZTFtMtitdZGIKnbPsDZBwRS85IG0w0Fczs5pljER_VzZCtr97XLr6M0CLJo89Yeu5OY5KpxcEVEnw',
    description:
      'La armadura aurinegra de la temporada 2024/25 con bastones verticales en amarillo y negro intenso, tejido respirable y escudo del Campeón del Siglo.',
    techSpecs: [
      'Tejido Dry-Cell con control térmico de humedad.',
      'Escudo de C.A. Peñarol con las 11 estrellas bordadas.',
      'Apta para estampado AUF y parche de copa.',
    ],
    supportsCustomization: true,
  },
  {
    id: 'nacional-titular-2024',
    slug: 'nacional-titular-2024',
    sku: 'GLTX-CNF-2401',
    name: 'Camiseta Nacional Titular 2024/25',
    shortName: 'Camiseta Nacional Titular 2024/25',
    club: 'C. Nacional de Football',
    leagueLabel: 'CAMPEONATO URUGUAYO • AUF',
    collection: 'clubes-uy',
    productType: 'camiseta',
    sport: 'futbol',
    categoryTab: 'clubes-uy',
    edition: 'Versión Hincha',
    badge: { text: 'SELECCIÓN', variant: 'dark' },
    priceUYU: 3290,
    fanPriceUYU: 2990,
    originalPriceUYU: 3690,
    rating: 4.8,
    reviewCount: 26,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    defaultSize: 'L',
    inStockImmediate: true,
    stockRemaining: 9,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAOdlsjv3IN1EouqEi-SmX5wdWJ64L0zQqnV_pASFbU0n66-QC9w8pqQ67_5EjRXb5cozEMU6w_0HbbXeyyOEPyuxdQp3OMCTdj0UQl1Z5NC_At4GIWPNJNgMAU7XpsFSE2uLP3Ti51wvXmRhIQv6vjwXMXn77u9t5RL_tm3ILbi41HrAgfmNCTngorZhfrASnrpEUU3h9omVN-Tfplrl0lurbPez0AlfSrLLogHQ',
    description:
      'El clásico manto albo del Decano del fútbol uruguayo, en blanco puro con vivos tricolores en cuello y mangas y el tradicional bolsillo con escudo bordado.',
    techSpecs: [
      'Tejido técnico microperforado de secado rápido.',
      'Bolsillo clásico tricolor con emblema de Club Nacional de Football.',
      'Costuras ergonómicas para máximo confort en tribuna y cancha.',
    ],
    supportsCustomization: true,
  },
  {
    id: 'real-madrid-valverde-8',
    slug: 'real-madrid-valverde-8',
    sku: 'GLTX-RMA-2408',
    name: 'Camiseta Real Madrid 24/25 Valverde #8',
    shortName: 'Camiseta Real Madrid 24/25 Valverde #8',
    club: 'Real Madrid C.F.',
    leagueLabel: 'LALIGA • FEDE VALVERDE #8',
    collection: 'clubes-int',
    productType: 'camiseta',
    sport: 'futbol',
    categoryTab: 'internacionales',
    edition: 'Versión Jugador',
    badge: { text: 'CHAMPIONS LEAGUE', variant: 'dark' },
    priceUYU: 3190,
    fanPriceUYU: 2790,
    originalPriceUYU: 3690,
    rating: 5.0,
    reviewCount: 34,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    defaultSize: 'M',
    inStockImmediate: true,
    stockRemaining: 5,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDp3fDjpIlWgXiXueVpjaAqglHldjAKg46jHYgDUAMs1HFgjvZmwjBrkufpXIQ-4-SMXO983n4ZPuwPdZTdBNrhCW8oHi1ccylW0D7URaFGN-GRSLf1jqsyN1zXMCYKZ46sxo7gBmws8lHo0xqeFNjYy3Lzqkb_mWCIYVeNPwOeN1UFsiC5EeOgOIzUdh4HmQdE-sIGM2wIkrAWwQVuKCb36uF3mHyWL0kI8s8eSg',
    description:
      'Camiseta blanca del Real Madrid 24/25 con el mítico dorsal #8 heredado por el Halcón uruguayo Federico Valverde.',
    techSpecs: [
      'Trama pata de gallo sutil tejida en la tela Heat.Rdy.',
      'Dorsal VALVERDE #8 en tipografía de competición.',
      'Parche de 15 Copas de Europa disponible.',
    ],
    playerPreset: { name: 'VALVERDE', number: '8' },
    supportsCustomization: true,
  },
  {
    id: 'inter-miami-messi-10',
    slug: 'inter-miami-messi-10',
    sku: 'GLTX-MIA-2410',
    name: 'Camiseta Inter Miami Messi #10 Rosa 2024',
    shortName: 'Camiseta Inter Miami Messi #10 Rosa 2024',
    club: 'Inter Miami',
    leagueLabel: 'MLS • LIONEL MESSI #10',
    collection: 'clubes-int',
    productType: 'camiseta',
    sport: 'futbol',
    categoryTab: 'internacionales',
    edition: 'Versión Hincha',
    badge: { text: 'TOP TENDENCIA', variant: 'sale' },
    priceUYU: 2990,
    fanPriceUYU: 2790,
    originalPriceUYU: 3490,
    rating: 4.9,
    reviewCount: 67,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    defaultSize: 'L',
    inStockImmediate: true,
    stockRemaining: 11,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC2u-rc8mFtF1hBsbQyKQQCQbUlvsHbiifwj4M3kquYR4soZdxccVBpwBQKnr5GkxStWK6NtdyJ_CACc51thCg5mYbzCn8jk4YfWOwGSLITRAuKRfgihp6_4lGFPcDTgFOXvZi2KyJzgtTr-buT2N0Sx1t_nLjwPLHjFn7y4hmKG7qPy5bar-iB-HwgFYiFZAjFddbbbtyfvjTGCbaPTG-o4dXXzmm6OYr5zeSQ_g',
    description:
      'El icónico modelo rosa de Inter Miami CF 2024 compartido por Lionel Messi y Luis Suárez, con cuello central y escudo termosellado.',
    techSpecs: [
      'Tejido ligero Aeroready en tono rosa pastel.',
      'Estampado disponible MESSI #10 o SUÁREZ #9.',
      'Corte cómodo Versión Hincha apto para uso urbano y deportivo.',
    ],
    playerPreset: { name: 'MESSI', number: '10' },
    supportsCustomization: true,
  },
  {
    id: 'liverpool-darwin-9',
    slug: 'liverpool-darwin-9',
    sku: 'GLTX-LFC-2409',
    name: 'Camiseta Liverpool FC Darwin Núñez #9',
    shortName: 'Camiseta Liverpool FC Darwin Núñez #9',
    club: 'Liverpool FC',
    leagueLabel: 'PREMIER LEAGUE • DARWIN NÚÑEZ #9',
    collection: 'clubes-int',
    productType: 'camiseta',
    sport: 'futbol',
    categoryTab: 'internacionales',
    edition: 'Versión Jugador',
    badge: { text: 'GARRA CHARRÚA', variant: 'sale' },
    priceUYU: 3190,
    fanPriceUYU: 2890,
    originalPriceUYU: 3690,
    rating: 5.0,
    reviewCount: 44,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    defaultSize: 'M',
    inStockImmediate: true,
    stockRemaining: 6,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuByy94Won6UXJsZ-rOyDgONlBUHcdWh3bO7SgJd-TQ1GwUhYJrE2MFJPSAUzPR4yOYK9IWqRsgVS9KvFo4RMidmvigEpf78JjDPCKOooI1l0LgmDHNbzIFlONneMFoXv17Xrt19GNhfpMnbFSTlBjMPdl9WuaQUZk6xP9MTEtpnf5dgHMXxyFF5-wQew7dHCHooGxqAqdhnGx93-tgShNW0SDZSfpeJvV92zd_eEQ',
    description:
      'La casaca roja de Anfield con finas líneas amarillas inspiradas en 1984 y el dorsal #9 del artiguense Darwin Núñez.',
    techSpecs: [
      'Tecnología Dri-FIT ADV de microventilación atlética.',
      'Cuello retro amarillo y blanco con detalle del 97 en nuca.',
      'Dorsal Premier League disponible.',
    ],
    playerPreset: { name: 'DARWIN', number: '9' },
    supportsCustomization: true,
  },
  {
    id: 'retro-libertadores-87-88',
    slug: 'retro-libertadores-87-88',
    sku: 'GLTX-RET-8788',
    name: 'Camiseta Retro Campeón Libertadores 1987/1988',
    shortName: 'Camiseta Retro Campeón Libertadores 1987/1988',
    club: 'C.A. Peñarol',
    leagueLabel: 'COPA LIBERTADORES • EDICIÓN HISTÓRICA',
    collection: 'retro',
    productType: 'camiseta',
    sport: 'futbol',
    categoryTab: 'retro',
    edition: 'Retro Histórica',
    badge: { text: 'COPA LIBERTADORES', variant: 'gold' },
    priceUYU: 2890,
    originalPriceUYU: 3390,
    rating: 4.9,
    reviewCount: 37,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    defaultSize: 'XL',
    inStockImmediate: true,
    stockRemaining: 5,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBdPkQExIqRGcYYgaFvbkQPo--VY8F_m8xSxNPla5RpXxM-1ccnJH33nLI7xug4E1bHbFI_WgYU1nGMx6aVQZOckws4TsIwpmf4Ijzg9DB_qqPQW7uvCqG99DTzq3FugT80IHxce8V2Y4jszioKtxXPrUSFxJAufsMex7vU_ZkDLmhPk3Ir47v2oosaAw81-BvIugSBly89AuvkQPF8ptZWxx8RtIbt9JIWBt-78g',
    description:
      'Homenaje a la gloria continental del fútbol uruguayo en los años 1987 y 1988, confeccionada en piqué de alto gramaje con cuello polo clásico.',
    techSpecs: [
      'Algodón piqué de 260g fiel a los diseños de fines de los 80.',
      'Escudo y laureles bordados en hilo dorado.',
      'Calce clásico retro atemporal.',
    ],
    supportsCustomization: true,
  },
  {
    id: 'penarol-aniversario-1891',
    slug: 'penarol-aniversario-1891',
    sku: 'GLTX-CAP-1891',
    name: 'Camiseta Peñarol Edición Aniversario 1891',
    shortName: 'Camiseta Retro Peñarol Aniversario 1891',
    club: 'C.A. Peñarol',
    leagueLabel: 'C.A. PEÑAROL • MANTO SAGRADO',
    collection: 'retro',
    productType: 'camiseta',
    sport: 'futbol',
    categoryTab: 'retro',
    edition: 'Retro Histórica',
    badge: { text: 'EDICIÓN LIMITADA', variant: 'gold' },
    priceUYU: 3590,
    rating: 4.8,
    reviewCount: 31,
    sizes: ['M', 'L', 'XL'],
    defaultSize: 'M',
    inStockImmediate: true,
    stockRemaining: 3,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBLkEVx_B9fz_6tBU7WS_zXofSpFCwnOo7Myc74U7X453PtPAI9YigI88hL_TYucfdLN7ec2w7PsNX0aEmfUPcdq4-h63Ftqwngm4zSzN-ZPRpxMKojzNpOvcMxuPU9gqomb7QrrtY4LBraze4g8CJ28IWz-TNFZSU_eu3HB1u2YNo3LOa7RpIKTnSepHWU1X1jxLjozlLmA8nhaI60DY6tzGw5txGE-HivGZswuA',
    description:
      'Edición conmemorativa aniversario 1891 de Peñarol con cuello acordonado vintage, escudo histórico CURCC y bastones aurinegros en tejido piqué pesado.',
    techSpecs: [
      'Piqué pesado algodón premium de colección.',
      'Cuello vintage con cordón artesanal.',
      'Numeración conmemorativa en el ruedo inferior.',
    ],
    supportsCustomization: true,
  },
  {
    id: 'real-madrid-bellingham-5',
    slug: 'real-madrid-bellingham-5',
    sku: 'GLTX-RMA-2405',
    name: 'Camiseta Real Madrid Titular Bellingham #5',
    shortName: 'Camiseta Real Madrid Titular Bellingham #5',
    club: 'Real Madrid C.F.',
    leagueLabel: 'REAL MADRID C.F. • UCL 15',
    collection: 'clubes-int',
    productType: 'camiseta',
    sport: 'futbol',
    categoryTab: 'internacionales',
    edition: 'Versión Hincha',
    badge: { text: 'CHAMPIONS LEAGUE', variant: 'celeste' },
    priceUYU: 3690,
    rating: 5.0,
    reviewCount: 19,
    sizes: ['S', 'M', 'L', 'XL'],
    defaultSize: 'L',
    inStockImmediate: true,
    stockRemaining: 5,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBYRjlOJgeXsGwBYeIhNM0YQFtZ7BElsihjPW0zK-xNCvmfXr4RP8H993BNLKRy0EV8SRbv29Aakjy7SIVqBInL5aPi-6uwhvBD0xY33nSiTI9e4k7n3aOB3Yoc0OaNSEa5AZn0hIXXsuBUF01gJ7DEf5tpAF0Jv4IWtrY1OB5_OQJQcUKwl_c6CoGOngapAdkMcrR1JMh8YB7CkxwaqTL2dvOadnBNW_cNZcUCRw',
    description:
      'Versión competición europea de la camiseta blanca merengue con dorsal BELLINGHAM #5.',
    techSpecs: [
      'Estampado térmico competición incluido.',
      'Escudo bordado de alta densidad.',
      'Envío inmediato en 24hs desde Montevideo.',
    ],
    playerPreset: { name: 'BELLINGHAM', number: '5' },
    supportsCustomization: true,
  },
  {
    id: 'uruguay-maracana-1950',
    slug: 'uruguay-maracana-1950',
    sku: 'GLTX-RET-1950',
    name: 'Camiseta Retro Maracaná 1950 Tricampeón',
    shortName: 'Uruguay 1950 Campeón del Mundo',
    club: 'Selección Uruguaya',
    leagueLabel: 'RELIQUIA CLÁSICA • CAMPEÓN DEL MUNDO',
    collection: 'retro',
    productType: 'camiseta',
    sport: 'futbol',
    categoryTab: 'retro',
    edition: 'Retro Histórica',
    badge: { text: 'MARACANAZO 1950', variant: 'gold' },
    priceUYU: 2990,
    originalPriceUYU: 3500,
    rating: 5.0,
    reviewCount: 39,
    sizes: ['M', 'L', 'XL'],
    defaultSize: 'L',
    inStockImmediate: true,
    stockRemaining: 4,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAuS39aYtxlv2DIXH59CjQLWwJRrYD6CI61zHZEEpvSLnRqj973e8p13m1kMCmO8VWSxky5bVbbTUoUYrkLMypUj-QwbEXCid2_4wJ85dYabHvXK2goaLvew6CeAbogVVNI4tL-CtueV6IgVwqYSl4PpfkpdcUW3KOeevxrreZtvR36T8_mM1ljRD_CF37aZjrx0pO0IENfhVJlIixOEiL2CFQdSxsupvnfiOALdQ',
    description:
      'Confección idéntica al manto de Obdulio Varela y Ghiggia en 1950: cuello blanco con cordón de ajuste, escudo bordado en hilo y tejido de algodón de época de 280g.',
    techSpecs: [
      'Algodón peinado pesado de 280g idéntico al original de 1950.',
      'Cuello blanco clásico con cordón trenzado.',
      'Presentación especial en caja coleccionista Goltex.',
    ],
    supportsCustomization: false,
  },
  {
    id: 'uruguay-copa-america-1995',
    slug: 'uruguay-copa-america-1995',
    sku: 'GLTX-RET-1995',
    name: 'Uruguay Copa América 1995 Centenario',
    shortName: 'Uruguay Copa América 1995',
    club: 'Selección Uruguaya',
    leagueLabel: 'ESTADIO CENTENARIO • ENZO FRANCESCOLI',
    collection: 'retro',
    productType: 'camiseta',
    sport: 'futbol',
    categoryTab: 'retro',
    edition: 'Retro Histórica',
    badge: { text: 'CAMPEÓN AMÉRICA 1995', variant: 'celeste' },
    priceUYU: 2990,
    rating: 4.9,
    reviewCount: 28,
    sizes: ['S', 'M', 'L', 'XL'],
    defaultSize: 'L',
    inStockImmediate: true,
    stockRemaining: 6,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDV0PBaJjhSSQUiGIEx9ylyxkSV9aSbga4HGUSQLd4kll2kNwV8jF9tu3v2Nb5DekFUAoZAu-N6pk8XkdQuauHHQXWZBf7-C7KlkifITuXaz9bZyM-E3tWCAtLuYVCgd1kPvFzV57ef5wNHr7_T-0cAYtVZR2ch5MufYdo83XRoNE1Fpktx3kIaOPk-UKbyIcAKGEs0yFw5647K4k-4IlpsEzJ8E_XijDgSBh4zXQ',
    description:
      'Diseño noventero campeón en el Estadio Centenario con tramado sublimado en tejido jacquard celeste, cuello polo blanco y detalles conmemorativos de Enzo Francescoli.',
    techSpecs: [
      'Tejido jacquard sublimado fiel a la edición de 1995.',
      'Cuello polo blanco con doble ribete celeste y negro.',
      'Escudo AUF bordado en relieve.',
    ],
    supportsCustomization: true,
  },
  {
    id: 'uruguay-alternativa-2024',
    slug: 'uruguay-alternativa-2024',
    sku: 'GLTX-URU-2402',
    name: 'Camiseta Selección Alternativa Blanca 2024',
    shortName: 'Camiseta Suplente Blanca AUF 2024',
    club: 'Selección Uruguaya',
    leagueLabel: 'SELECCIÓN URUGUAYA • VISITA',
    collection: 'selecciones',
    productType: 'camiseta',
    sport: 'futbol',
    categoryTab: 'la-celeste',
    edition: 'Versión Hincha',
    badge: { text: 'SELECCIÓN', variant: 'celeste' },
    priceUYU: 3490,
    fanPriceUYU: 2890,
    rating: 4.8,
    reviewCount: 22,
    sizes: ['S', 'M', 'L', 'XL'],
    defaultSize: 'L',
    inStockImmediate: true,
    stockRemaining: 8,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBEiIqEcdKsJ5Gg2R9nCRKaeKW9LVeFaGBdg4purpONpDCb4FsJm_1vyV5QiKSKStY2hbEbGwoYzlaXvs7dc9iPYranJF4iVspBvdiMl7HvP6rrFn6nwr_aE2CU6Hld-m2hnURWRFBYgWhLkFNZPXbw_ckSEI8DJN3pyOkBEymuAPObNIkKnLKsMvvbw4NkBl2ff3zK_0JqEnICMiBP-XdCu8QbameaQdnvwz2wiQ',
    description:
      'Camiseta visitante blanca de La Celeste con franjas celestes sutiles, cuello redondo ergonómico y las 4 estrellas doradas.',
    techSpecs: [
      'Tejido transpirable DryCELL de última generación.',
      'Escudo AUF termosellado con estrellas doradas.',
      'Compatible con estampado AUF.',
    ],
    supportsCustomization: true,
  },
  {
    id: 'short-uruguay-2024',
    slug: 'short-uruguay-2024',
    sku: 'GLTX-SH-2401',
    name: 'Short Titular Uruguay 2024',
    shortName: 'Short Uruguay',
    club: 'Selección Uruguaya',
    leagueLabel: 'AUF 2024 • SHORT DE JUEGO',
    collection: 'selecciones',
    productType: 'short',
    sport: 'futbol',
    categoryTab: 'la-celeste',
    edition: 'Conjunto',
    badge: { text: 'JUEGO', variant: 'celeste' },
    priceUYU: 1890,
    rating: 4.9,
    reviewCount: 18,
    sizes: ['S', 'M', 'L', 'XL'],
    defaultSize: 'L',
    inStockImmediate: true,
    stockRemaining: 14,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCcS9b3MrufSaPsqU6c4Xi3XlWWs8Qo1ihAXbGuaAlPN4IOFu4d2g5LIVWUr0T57vgPUTVDNiUkIaObtIL7u-q0AG-B1xcL1qnM9JfyT41fSab8eVwVc5Ji5sNXoJSkmeVch2sJySiJpgOS83W6I0k2mc239N-hDTeAJD237bHRoTjqS-zISsz9zjXl0yEuQwAM78LqrInKNqw2qWMFTpnbTSGaBBfvzKP1ZdJN0w',
    description:
      'Short de juego negro de la Selección Uruguaya con escudo bordado de cuatro estrellas y vivos celestes laterales.',
    techSpecs: [
      'Cintura elástica con cordón interior regulable.',
      'Paneles laterales aero-mesh respirables.',
      'Escudo AUF bordado en pierna derecha.',
    ],
    supportsCustomization: false,
  },
  {
    id: 'medias-uruguay-2024',
    slug: 'medias-uruguay-2024',
    sku: 'GLTX-ACC-2401',
    name: 'Medias de Juego Uruguay 2024',
    shortName: 'Medias Uruguay',
    club: 'Selección Uruguaya',
    leagueLabel: 'AUF PRO • ACCESORIOS',
    collection: 'selecciones',
    productType: 'accesorio',
    sport: 'futbol',
    categoryTab: 'la-celeste',
    edition: 'Accesorios',
    badge: { text: 'MATCH GRIP', variant: 'dark' },
    priceUYU: 690,
    rating: 4.9,
    reviewCount: 25,
    sizes: ['M', 'L'],
    defaultSize: 'L',
    inStockImmediate: true,
    stockRemaining: 20,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBBPCJH858RYJwlzHKf9CVEjMfkcXlJfxFtEfMKp802Tkm5TGEfKEzp7CiFEjjQx8K0HOUloVRW2yad8u8-0TI4fecreuOGsOJrndrPRyMgg_0xgjF1AOjCRP_b13Ap3WNIYr1A3E8IoMKls7KUKpXkTcDNGNhL1QON2lDsbrp5CdoSorXxHNiSMYMeQcd7je2zVuQbbL8txYrZ1zSDCzPLwyNMbsM_C-PFkL2y_g',
    description:
      'Medias deportivas profesionales de fútbol AUF con compresión anatómica en arco y tobillo.',
    techSpecs: [
      'Compresión anatómica de arco plantar.',
      'Tejido de secado rápido con refuerzo en talón y puntera.',
    ],
    supportsCustomization: false,
  },
  {
    id: 'campera-salida-auf-2024',
    slug: 'campera-salida-auf-2024',
    sku: 'GLTX-JKT-2401',
    name: 'Campera de Salida y Presentación AUF 2024',
    shortName: 'Campera de Salida AUF',
    club: 'Selección Uruguaya',
    leagueLabel: 'CONCENTRACIÓN & VIAJE • ABRIGO AUF',
    collection: 'selecciones',
    productType: 'campera',
    sport: 'futbol',
    categoryTab: 'la-celeste',
    edition: 'Conjunto',
    badge: { text: 'ABRIGO AUF', variant: 'celeste' },
    priceUYU: 4290,
    rating: 5.0,
    reviewCount: 15,
    sizes: ['S', 'M', 'L', 'XL'],
    defaultSize: 'L',
    inStockImmediate: true,
    stockRemaining: 5,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuA8oxY5rq2LG8Tqoiv8ktLPKs0mUFi1mVx7caoWC8lHHwfHYdyubVafPOlC6leerNakzWSp35ptui6EuJ_aVfldwhAFhW3mnBqcoL9FpnQDTrz90exG94HtweX1uEWPNPK2Q_cAEauPQPIzMLfU3f48xuVBVIxbSmOKVCOf1lU7CZgu4eklgpxf18Z0WgrUcc5vtKCkJGSh9MDjodnBzpUWzg76xkW-wEZbM7cvJQ',
    description:
      'Campera de concentración y salida al campo de la Selección Uruguaya en azul noche con cierres celestes y escudo AUF.',
    techSpecs: [
      'Tejido rompeviento repelente al agua.',
      'Bolsillos laterales con cierre termosellado.',
      'Puños elásticos y cuello alto anatómico.',
    ],
    supportsCustomization: false,
  },
  {
    id: 'gorro-lana-celeste',
    slug: 'gorro-lana-celeste',
    sku: 'GLTX-ACC-2402',
    name: 'Gorro de Lana La Celeste',
    shortName: 'Gorro de Lana La Celeste',
    club: 'Selección Uruguaya',
    leagueLabel: 'ACCESORIOS • HINCHA',
    collection: 'selecciones',
    productType: 'accesorio',
    sport: 'futbol',
    categoryTab: 'la-celeste',
    edition: 'Accesorios',
    badge: { text: 'HINCHA', variant: 'dark' },
    priceUYU: 890,
    rating: 4.9,
    reviewCount: 19,
    sizes: ['M', 'L'],
    defaultSize: 'L',
    inStockImmediate: true,
    stockRemaining: 16,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCboY6wasCQvM9W1gubOXgA2JYJKJR2hqP7l0KUVoGnssKGf2BGT6YTxS7d5xtk_QNkJPyaOH_jA8dYDz767ZXyfo8rVU_QxR4VmigLvnniLlUak4VAcvPHI42cGz2507L7HNIfHLcSp6sl_Q8Rt4CebgupGM9BCOvfw9_Kpvn8AfoRFZzBUciNkflDm3zDrlrftMjga166DWA0M19NUZMXBXiQpkNoHC9UJPN4aA',
    description:
      'Gorro de lana de invierno celeste y azul marino con parche bordado de La Celeste y pompón clásico para tribuna y estadio.',
    techSpecs: [
      'Tejido acrílico térmico doble capa suave al tacto.',
      'Parche frontal bordado con estrellas doradas.',
    ],
    supportsCustomization: false,
  },
];

export const HOME_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    author: 'Martín Silveira',
    location: 'Paysandú, Uruguay',
    rating: 5,
    dateLabel: 'TODO: Reseña Google',
    title: 'Calidad Versión Jugador impecable',
    comment:
      'Me llegó a Paysandú en menos de 36 horas por DAC. La calidad de la tela de Uruguay 2024 es tremenda, los escudos impecables y el estampado con mi apellido quedó de 10. ¡Muy recomendable!',
    avatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDnjwqM3XP3w_W0JwaevxWZBPSYghOWgJSIhINecdBhQy2SWfOn_9wmmjINeqAt5broCkorGAG7PgbpzBSNwrtPRPtZtIq2pg4mdA3K4AYWoRrIX82TSkgXPllFszKlX1JFp7MjT4jsXqvF1Zty1xaSCRXT4pu079Zw9hsj49MvxTz0JX-ygW0MSqXuhN27SN-jizbej5QwlNsDXvsvTaityJUJ5d9PGVS2hNTNBQ',
  },
  {
    id: 'rev-2',
    author: 'Gonzalo Cabrera',
    location: 'Pocitos, Montevideo',
    rating: 5,
    dateLabel: 'TODO: Reseña Google',
    title: 'La retro de 2010 es una locura',
    comment:
      'La retro de Sudáfrica 2010 de Forlán es una locura total, piel de gallina cuando la abrí. La tabla de talles es súper exacta. Ya encargué la de Peñarol para el clásico.',
    avatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAcV1PhjXeGmMvDwx4_OjEo2jO0YVHCFObgGjc7YVwy-HIN4Mfy3z_PbUEukd3JxQ2Ri1g2_OKOJCpDDMnr6pe7VBW5nn0MP96Z9JIaK_u7nmuUqNLH61BgjZAQ1s-ExrWOae-EfT55p9CLv2W31Hm4Xr090CMvGk6lGOwo76l0JPtZcUsdbcwwDzdGgKvYyRBz1hHqwqp8tBneYFnaoe8DE7Ujl-ShjDDRW3ACUw',
  },
  {
    id: 'rev-3',
    author: 'Federico Méndez',
    location: 'Las Piedras, Canelones',
    rating: 5,
    dateLabel: 'TODO: Reseña Google',
    title: 'Atención rápida por WhatsApp',
    comment:
      'Atención por WhatsApp de 10 puntos, confirmaron el stock al toque y coordinamos el pago por Mercado Pago. La camiseta de Nacional titular es una joya. Repetiré seguro.',
    avatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBdfur8GW8fFgjVXYjZh6gq4V6qreoJdcvhWadKkDfFleRDuokWSTjRLNqLYmtwVZ4CAAJz71o5byGwb2dphfVMMEv-uMglwSJGdu07GhQwomwNm3kgneLcjMVAuUkpkenwXw0zEF6BZGLg2rAhNRyIOyvbLGH3B8U45mH2yjiKX4IJhriLatX3aK39aJZ4YquUH0FVZnG7ZEDEGZIp83js4FU-npeaiofQNgkL5g',
  },
];

export const PRODUCT_REVIEWS: ReviewItem[] = [
  {
    id: 'prev-1',
    author: 'Matías R.',
    location: 'Paysandú, UY',
    rating: 5,
    dateLabel: 'Hace 3 días',
    title: '"La calidad del estampado es una locura"',
    comment:
      'Pedí con el número 15 de Fede Valverde y el parche. Llegó por DAC al día siguiente a Paysandú intacta en caja rígida de Goltex. La tela Ultraweave es super liviana, calce impecable.',
  },
  {
    id: 'prev-2',
    author: 'Gonzalo D.',
    location: 'Montevideo, UY',
    rating: 5,
    dateLabel: 'Hace 1 semana',
    title: '"Retiré en Pocitos sin esperas"',
    comment:
      'Confirmé talle por WhatsApp, aboné por transferencia bancaria y coordinamos el retiro en Montevideo esa misma tarde. El escudo en relieve 3D con las 4 estrellas doradas es impecable.',
  },
  {
    id: 'prev-3',
    author: 'Nicolás F.',
    location: 'Maldonado, UY',
    rating: 5,
    dateLabel: 'Hace 2 semanas',
    title: '"Manto sagrado para alentar"',
    comment:
      'Tenía dudas con el talle por ser corte Versión Jugador atleta, pero me asesoraron por WhatsApp y en L me quedó perfecta. Me pasaron el seguimiento de DAC apenas salió el paquete. 10 puntos.',
  },
];

export function formatUYU(amount: number): string {
  return `$ ${amount.toLocaleString('es-UY')} UYU`;
}

export function formatUYUShort(amount: number): string {
  return `$${amount.toLocaleString('es-UY')}`;
}

export function getInstallmentUYU(amount: number, count = 3): number {
  return Math.floor(amount / count);
}

export function getProductBySlug(slug: string): Product {
  return PRODUCTS.find((p) => p.slug === slug) ?? PRODUCTS[0];
}
