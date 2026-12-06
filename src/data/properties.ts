export type PropertyCategory = 'Penthouse' | 'Beachfront Villa' | 'Waterfront';

export interface ResidenceProperty {
  id: string;
  title: string;
  district: string;
  category: PropertyCategory;
  priceAED: number;
  priceINR: number;
  priceUSD: number;
  areaSqFt: number;
  bedrooms: number;
  bathrooms: number;
  projectedYield: string;
  completionStatus: string;
  image: string;
  headline: string;
  description: string;
  highlights: string[];
}

export function formatAEDShort(amount: number): string {
  return `AED ${(amount / 1_000_000).toFixed(1)}M`;
}

export function formatINRCrore(amount: number): string {
  const crores = amount / 10_000_000;
  return `₹${crores.toFixed(2)} Cr`;
}

export const DUBAI_RESIDENCES: ResidenceProperty[] = [
  {
    id: 'burj-crown-penthouse',
    title: 'Burj Crown Sky Penthouse',
    district: 'Downtown Dubai',
    category: 'Penthouse',
    priceAED: 48500000,
    priceINR: 1122775000,
    priceUSD: 13205000,
    areaSqFt: 6840,
    bedrooms: 5,
    bathrooms: 7,
    projectedYield: '7.4% Net Annual',
    completionStatus: 'Ready for Handover',
    image: '/src/assets/images/dubai_penthouse_interior_1796585971253.jpg',
    headline: 'Double-height emerald marble sanctuary facing the Burj Khalifa spire.',
    description:
      'Spanning the entire 74th floor with private elevator access, Italian emerald-veined marble flooring, brushed brass architectural framing, and uninterrupted 270-degree Downtown skyline views.',
    highlights: [
      'Private Sky Pool & Sunset Terrace',
      'Direct VIP Valet & Private Lift Lobby',
      'Custom Brushed Gold & Emerald Joinery',
      'Smart Acoustic Glazing Throughout',
    ],
  },
  {
    id: 'emerald-crescent-villa',
    title: 'The Emerald Crescent Villa',
    district: 'Palm Jumeirah Frond N',
    category: 'Beachfront Villa',
    priceAED: 72000000,
    priceINR: 1666800000,
    priceUSD: 19605000,
    areaSqFt: 11200,
    bedrooms: 6,
    bathrooms: 8,
    projectedYield: '6.9% Net Annual',
    completionStatus: 'Bespoke Turnkey',
    image: '/src/assets/images/palm_jumeirah_villa_1796585972023.jpg',
    headline: 'Private shoreline estate with emerald infinity pool and marina skyline vista.',
    description:
      'Positioned on an exclusive Palm Jumeirah crescent tip with 45 meters of private white-sand frontage, travertine monolith architecture, and sunset orientation over the Marina towers.',
    highlights: [
      '45m Private Beachfront & Yacht Mooring',
      '22m Heated Emerald-Lit Infinity Pool',
      'Subterranean 6-Car Climate Gallery',
      'Rooftop Entertainment Pavilion',
    ],
  },
  {
    id: 'marina-sovereign-duplex',
    title: 'Marina Sovereign Duplex',
    district: 'Dubai Marina Promenade',
    category: 'Waterfront',
    priceAED: 29800000,
    priceINR: 689870000,
    priceUSD: 8115000,
    areaSqFt: 4950,
    bedrooms: 4,
    bathrooms: 5,
    projectedYield: '8.1% Net Annual',
    completionStatus: 'Ready for Handover',
    image: '/src/assets/images/dubai_marina_skyline_1796585972315.jpg',
    headline: 'Twilight harbourfront duplex suspended directly above the yacht basin.',
    description:
      'Cantilevered glass residences engineered for effortless indoor-outdoor entertaining above the calm emerald reflections of Dubai Marina, complete with dedicated berth rights.',
    highlights: [
      'Included 75ft Marina Yacht Berth',
      'Wrap-Around Cantilevered Glass Balcony',
      'Private Sommelier Cellar & Tasting Lounge',
      '24/7 Concierge & Chauffeur Service',
    ],
  },
  {
    id: 'opal-atrium-residence',
    title: 'Opal Atrium Signature Residence',
    district: 'Dubai Creek Harbour',
    category: 'Waterfront',
    priceAED: 19400000,
    priceINR: 449110000,
    priceUSD: 5282000,
    areaSqFt: 3620,
    bedrooms: 3,
    bathrooms: 4,
    projectedYield: '7.8% Net Annual',
    completionStatus: 'Q4 2026 Allocation',
    image: '/src/assets/images/emerald_gold_lobby_1796585972482.jpg',
    headline: 'Architectural emerald marble atrium tower overlooking Creek Island.',
    description:
      'Designed around a sculptural double-height emerald stone and fluted gold lobby, offering low-density floorplates, private residents club, and direct waterfront boardwalk access.',
    highlights: [
      'Sculpted Fluted Gold & Emerald Lobby',
      'Residents-Only Thermal Spa & Lap Pool',
      'Unobstructed Downtown & Creek Sunset Views',
      'Post-Handover Institutional Payment Plan',
    ],
  },
];

export const HERO_FILM_CHAPTERS = [
  {
    id: 'downtown',
    index: '01',
    title: 'Downtown Sky Residences',
    subtitle: 'Burj Khalifa Boulevard · Private Penthouses',
    image: '/src/assets/images/dubai_penthouse_interior_1796585971253.jpg',
  },
  {
    id: 'palm',
    index: '02',
    title: 'Palm Jumeirah Shoreline',
    subtitle: 'Private Crescent Villas · Waterfront Estates',
    image: '/src/assets/images/palm_jumeirah_villa_1796585972023.jpg',
  },
  {
    id: 'marina',
    index: '03',
    title: 'Dubai Marina Harbour',
    subtitle: 'Yacht-Berth Duplexes · Twilight Towers',
    image: '/src/assets/images/dubai_marina_skyline_1796585972315.jpg',
  },
  {
    id: 'atrium',
    index: '04',
    title: 'The Emerald Atrium',
    subtitle: 'Dubai Creek Harbour · Architectural Living',
    image: '/src/assets/images/emerald_gold_lobby_1796585972482.jpg',
  },
];
