export interface NormalizedEarthquake {
  externalId: string;
  magnitude: number;
  place: string;
  lat: number;
  lng: number;
  depth: number;
  tsunami: boolean;
  significance: number;
  recordedAt: Date | string;
}

export interface NormalizedSolarWind {
  externalId: string;
  timeTag: string;
  density: number | null;
  speed: number | null;
  temperature: number | null;
  recordedAt: Date | string;
}

export interface NormalizedKpIndex {
  externalId: string;
  timeTag: string;
  kp: number | null;
  kpFraction: number | null;
  recordedAt: Date | string;
}

export interface NormalizedSpaceWeatherAlert {
  externalId: string;
  issueTime: string;
  message: string;
  recordedAt: Date | string;
}

export type VolcanoColorCode =
  | "GREEN"
  | "YELLOW"
  | "ORANGE"
  | "RED"
  | "UNASSIGNED"
  | null;

export type VolcanoAlertLevel =
  | "NORMAL"
  | "ADVISORY"
  | "WATCH"
  | "WARNING"
  | "UNASSIGNED"
  | null;

export interface NormalizedVolcano {
  externalId: string;
  name: string;
  vnum: string;
  colorCode: VolcanoColorCode;
  alertLevel: VolcanoAlertLevel;
  lat: number | null;
  lng: number | null;
  state: string | null;
  region: string | null;
  updatedAt: string | null;
  recordedAt: Date | string;
}

export interface NormalizedConflictArticle {
  externalId: string;
  title: string;
  url: string;
  domain: string;
  sourcecountry: string;
  language: string;
  seendate: string;
  recordedAt: Date | string;
}

export interface NormalizedAsteroid {
  externalId: string;
  name: string;
  nasaJplUrl: string;
  absoluteMagnitude: number;
  estimatedDiameterMinKm: number;
  estimatedDiameterMaxKm: number;
  isPotentiallyHazardous: boolean;
  closeApproachDate: string;
  closeApproachTimestamp: number;
  velocityKmPerHour: number;
  missDistanceKm: number;
  missDistanceLunar: number;
  orbitingBody: string;
  recordedAt: Date | string;
}

export interface FeedEvent<T = unknown> {
  id: string;
  source: string;
  category: string | null;
  lat: number | null;
  lng: number | null;
  payload: T;
  recordedAt: string;
  createdAt: string;
}

export interface WSMessage<T = unknown> {
  source: string;
  data: T;
  timestamp: string;
}
