export interface MockArtist {
  id: string;
  name: string;
  category: "Global Pop" | "Comedy" | "DJ" | "Classical Crossover" | "Bollywood";
  origin: string;
  signatureStyle: string;
}

export interface PastEvent {
  id: string;
  title: string;
  eventType: "Airline Launch" | "Corporate" | "Festival" | "Private Gala" | "Brand Showcase";
  location: string;
  date: string;
  featuredArtistIds: string[];
  audienceSize: number;
}

export interface BookingPackage {
  id: string;
  artistId: string;
  packageName: "Silver" | "Gold" | "Platinum";
  eventType: "corporate" | "festival" | "private" | "wedding" | "airline";
  city: string;
  currency: "USD";
  minPrice: number;
  maxPrice: number;
  isAvailable: boolean;
  deliverables: string[];
}

export const westentServices: string[] = [
  "Content curation and programming strategy",
  "Inflight entertainment catalog planning",
  "Technical packaging and delivery operations",
  "Creative campaign and branded entertainment support",
  "Studio-to-platform coordination and compliance support",
];

export const sampleArtists: MockArtist[] = [
  {
    id: "art-001",
    name: "Ariana Sol",
    category: "Global Pop",
    origin: "Los Angeles, USA",
    signatureStyle: "High-energy bilingual pop sets",
  },
  {
    id: "art-002",
    name: "DJ Kinetic",
    category: "DJ",
    origin: "Berlin, Germany",
    signatureStyle: "Festival-ready electronic crossover",
  },
  {
    id: "art-003",
    name: "The Velvet Notes",
    category: "Classical Crossover",
    origin: "London, UK",
    signatureStyle: "String ensemble with modern cinematic medleys",
  },
  {
    id: "art-004",
    name: "Zara Rehman",
    category: "Bollywood",
    origin: "Mumbai, India",
    signatureStyle: "Live Bollywood and Sufi fusion performances",
  },
  {
    id: "art-005",
    name: "Imran Haleem",
    category: "Comedy",
    origin: "Dubai, UAE",
    signatureStyle: "Family-safe bilingual stand-up with audience interaction",
  },
];

export const pastEvents: PastEvent[] = [
  {
    id: "evt-001",
    title: "SkyVista Premium Cabin Entertainment Launch",
    eventType: "Airline Launch",
    location: "Doha",
    date: "2025-11-14",
    featuredArtistIds: ["art-001", "art-003"],
    audienceSize: 420,
  },
  {
    id: "evt-002",
    title: "Collins Aerospace Annual Partner Summit",
    eventType: "Corporate",
    location: "Dallas",
    date: "2025-09-02",
    featuredArtistIds: ["art-002", "art-005"],
    audienceSize: 900,
  },
  {
    id: "evt-003",
    title: "Westent Future of IFE Showcase",
    eventType: "Brand Showcase",
    location: "Singapore",
    date: "2025-06-18",
    featuredArtistIds: ["art-004"],
    audienceSize: 560,
  },
];

export const bookingPackages: BookingPackage[] = [
  {
    id: "pkg-001",
    artistId: "art-001",
    packageName: "Gold",
    eventType: "corporate",
    city: "Dallas",
    currency: "USD",
    minPrice: 12000,
    maxPrice: 22000,
    isAvailable: true,
    deliverables: ["45-minute live set", "Meet-and-greet", "Digital promo clip"],
  },
  {
    id: "pkg-002",
    artistId: "art-002",
    packageName: "Platinum",
    eventType: "festival",
    city: "Austin",
    currency: "USD",
    minPrice: 18000,
    maxPrice: 30000,
    isAvailable: true,
    deliverables: ["90-minute headline set", "Custom intro audio", "Backstage content rights"],
  },
  {
    id: "pkg-003",
    artistId: "art-003",
    packageName: "Silver",
    eventType: "wedding",
    city: "Houston",
    currency: "USD",
    minPrice: 7000,
    maxPrice: 11000,
    isAvailable: false,
    deliverables: ["Ceremony trio", "Reception ambient set"],
  },
  {
    id: "pkg-004",
    artistId: "art-004",
    packageName: "Gold",
    eventType: "private",
    city: "Dubai",
    currency: "USD",
    minPrice: 10000,
    maxPrice: 17000,
    isAvailable: true,
    deliverables: ["60-minute curated set", "Acoustic encore"],
  },
  {
    id: "pkg-005",
    artistId: "art-005",
    packageName: "Silver",
    eventType: "airline",
    city: "Doha",
    currency: "USD",
    minPrice: 6000,
    maxPrice: 9000,
    isAvailable: true,
    deliverables: ["In-cabin comedy segment", "Family-friendly script review"],
  },
];

export interface BookingLookupInput {
  artistName?: string;
  eventType?: string;
  city?: string;
}

export function lookupBookingPackages(input: BookingLookupInput) {
  const artistName = input.artistName?.toLowerCase().trim();
  const eventType = input.eventType?.toLowerCase().trim();
  const city = input.city?.toLowerCase().trim();

  return bookingPackages
    .filter((pkg) => {
      const artist = sampleArtists.find((item) => item.id === pkg.artistId);
      if (!artist) return false;

      const byArtist = artistName ? artist.name.toLowerCase().includes(artistName) : true;
      const byEventType = eventType ? pkg.eventType === eventType : true;
      const byCity = city ? pkg.city.toLowerCase().includes(city) : true;
      return byArtist && byEventType && byCity;
    })
    .slice(0, 10);
}
