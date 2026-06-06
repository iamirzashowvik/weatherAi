export type Units = 'metric' | 'imperial';

export type Coordinates = {
  label: string;
  lat: number;
  lon: number;
};

export type ForecastDay = {
  date: string;
  minTemp?: number;
  maxTemp?: number;
  avgTemp?: number;
  condition?: string;
  precipitationChance?: number;
};

export type WeatherReport = {
  locationName: string;
  coordinates: Coordinates;
  units: Units;
  current: {
    temperature?: number;
    feelsLike?: number;
    humidity?: number;
    windSpeed?: number;
    condition?: string;
  };
  summary?: string;
  forecast: ForecastDay[];
  raw: unknown;
  fetchedAt: string;
};

export type UsageReport = {
  plan?: string;
  requestsUsed?: number;
  requestsLimit?: number;
  aiUsed?: number;
  aiLimit?: number;
  periodEnd?: string;
  raw: unknown;
};
