import { z } from 'zod';
import { Coordinates, Units, UsageReport, WeatherReport } from '../../hooks/types';

const BASE_URL = 'https://api.weather-ai.co';

type RequestOptions = {
  apiKey: string;
  path: string;
  params?: Record<string, string | number | boolean | undefined>;
};

const anyRecordSchema = z.record(z.string(), z.unknown());

/**
 * Custom error class for Weather-AI API errors.
 * Provides detailed error information including HTTP status and response details.
 *
 * @property {number} [status] - HTTP status code
 * @property {unknown} [details] - Raw error response details from API
 *
 * @example
 * try {
 *   await fetchWeatherReport({...});
 * } catch (error) {
 *   if (error instanceof WeatherAiError) {
 *     console.error(`API Error ${error.status}: ${error.message}`);
 *   }
 * }
 */
export class WeatherAiError extends Error {
  status?: number;
  details?: unknown;

  constructor(message: string, status?: number, details?: unknown) {
    super(message);
    this.name = 'WeatherAiError';
    this.status = status;
    this.details = details;
  }
}

function buildUrl(path: string, params?: RequestOptions['params']) {
  const url = new URL(path, BASE_URL);

  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      url.searchParams.set(key, String(value));
    }
  });

  return url.toString();
}

async function requestJson<T>({ apiKey, path, params }: RequestOptions): Promise<T> {
  const response = await fetch(buildUrl(path, params), {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: 'application/json',
    },
  });

  const text = await response.text();
  const payload = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message =
      getString(payload, ['message']) ??
      getString(payload, ['error']) ??
      `Weather-AI request failed with ${response.status}`;
    throw new WeatherAiError(message, response.status, payload);
  }

  return payload as T;
}

/**
 * Fetches weather report from Weather-AI API with normalization and error handling.
 * Supports multiple API response formats and provides consistent data structure.
 *
 * @param args - Configuration object
 * @param args.apiKey - Weather-AI API key for authentication
 * @param args.coordinates - GPS coordinates for weather location
 * @param args.units - Temperature units ('metric' for Celsius, 'imperial' for Fahrenheit)
 * @param args.days - Number of forecast days (default: 7)
 * @param args.includeAi - Whether to include AI-generated weather summary (default: true)
 *
 * @returns Normalized weather report with current conditions and forecast
 * @throws {WeatherAiError} When API request fails or returns invalid data
 *
 * @example
 * const weather = await fetchWeatherReport({
 *   apiKey: 'your-api-key',
 *   coordinates: { lat: 40.7128, lon: -74.0060, label: 'New York' },
 *   units: 'imperial',
 *   days: 7,
 *   includeAi: true
 * });
 */
export async function fetchWeatherReport(args: {
  apiKey: string;
  coordinates: Coordinates;
  units: Units;
  days?: number;
  includeAi?: boolean;
}): Promise<WeatherReport> {
  const raw = await requestJson<unknown>({
    apiKey: args.apiKey,
    path: '/v1/weather',
    params: {
      lat: args.coordinates.lat,
      lon: args.coordinates.lon,
      days: args.days ?? 7,
      ai: args.includeAi ?? true,
      units: args.units,
      lang: 'en',
    },
  });

  return normalizeWeather(raw, args.coordinates, args.units);
}

/**
 * Fetches API usage statistics from Weather-AI API.
 * Provides information about request quotas, AI usage, and plan details.
 *
 * @param apiKey - Weather-AI API key for authentication
 *
 * @returns Usage report containing plan details, request counts, and quota information
 * @throws {WeatherAiError} When API request fails or returns invalid data
 *
 * @example
 * const usage = await fetchUsageReport('your-api-key');
 * console.log(`Requests: ${usage.requestsUsed}/${usage.requestsLimit}`);
 * console.log(`AI Quota: ${usage.aiUsed}/${usage.aiLimit}`);
 */
export async function fetchUsageReport(apiKey: string): Promise<UsageReport> {
  const raw = await requestJson<unknown>({
    apiKey,
    path: '/v1/usage',
  });

  const record = safeRecord(raw);
  const usage = safeRecord(record.usage);
  const limits = safeRecord(record.limits);
  const requests = safeRecord(usage.requests ?? record.requests);
  const ai = safeRecord(usage.ai ?? record.ai);

  return {
    plan: getString(raw, ['plan']) ?? getString(raw, ['subscription', 'plan']),
    requestsUsed: getNumber(raw, ['requests_used']) ?? getNumber(requests, ['used']) ?? getNumber(record, ['requestCount']),
    requestsLimit: getNumber(raw, ['requests_limit']) ?? getNumber(limits, ['requests']) ?? getNumber(requests, ['limit']),
    aiUsed: getNumber(raw, ['ai_requests_used']) ?? getNumber(ai, ['used']),
    aiLimit: getNumber(raw, ['ai_requests_limit']) ?? getNumber(limits, ['aiRequests']) ?? getNumber(ai, ['limit']),
    periodEnd: getString(raw, ['period_end']) ?? getString(raw, ['billingPeriodEnd']) ?? getString(raw, ['resets_at']),
    raw,
  };
}

function normalizeWeather(raw: unknown, coordinates: Coordinates, units: Units): WeatherReport {
  const currentRecord =
    safeRecord(readPath(raw, ['current'])) ??
    safeRecord(readPath(raw, ['weather', 'current'])) ??
    safeRecord(readPath(raw, ['data', 'current'])) ??
    safeRecord(raw);

  const forecastSource =
    readPath(raw, ['forecast']) ??
    readPath(raw, ['daily']) ??
    readPath(raw, ['weather', 'forecast']) ??
    readPath(raw, ['data', 'forecast']) ??
    readPath(raw, ['days']);

  return {
    locationName:
      getString(raw, ['location', 'name']) ??
      getString(raw, ['locationName']) ??
      getString(raw, ['city']) ??
      coordinates.label,
    coordinates,
    units,
    current: {
      temperature:
        getNumber(currentRecord, ['temperature']) ??
        getNumber(currentRecord, ['temp']) ??
        getNumber(currentRecord, ['temp_c']) ??
        getNumber(currentRecord, ['main', 'temp']),
      feelsLike:
        getNumber(currentRecord, ['feels_like']) ??
        getNumber(currentRecord, ['feelsLike']) ??
        getNumber(currentRecord, ['main', 'feels_like']),
      humidity: getNumber(currentRecord, ['humidity']) ?? getNumber(currentRecord, ['main', 'humidity']),
      windSpeed:
        getNumber(currentRecord, ['wind_speed']) ??
        getNumber(currentRecord, ['windSpeed']) ??
        getNumber(currentRecord, ['wind', 'speed']),
      condition:
        getString(currentRecord, ['condition']) ??
        getString(currentRecord, ['description']) ??
        getString(currentRecord, ['weather', '0', 'description']) ??
        describeConditionCode(getString(currentRecord, ['condition_code'])),
    },
    summary:
      getString(raw, ['ai_summary']) ??
      getString(raw, ['summary']) ??
      getString(raw, ['insight']) ??
      getString(raw, ['ai', 'summary']) ??
      getString(raw, ['data', 'summary']),
    forecast: normalizeForecast(forecastSource),
    raw,
    fetchedAt: new Date().toISOString(),
  };
}

function normalizeForecast(source: unknown): WeatherReport['forecast'] {
  const sourceRecord = safeRecord(source);
  const list: unknown[] = Array.isArray(source) ? source : Array.isArray(sourceRecord.daily) ? sourceRecord.daily : [];

  return list.slice(0, 7).map((item, index) => {
    const record = safeRecord(item);
    return {
      date:
        getString(record, ['date']) ??
        getString(record, ['day']) ??
        new Date(Date.now() + index * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      minTemp: getNumber(record, ['min_temp']) ?? getNumber(record, ['temp_min']) ?? getNumber(record, ['temperature_min']),
      maxTemp: getNumber(record, ['max_temp']) ?? getNumber(record, ['temp_max']) ?? getNumber(record, ['temperature_max']),
      avgTemp: getNumber(record, ['avg_temp']) ?? getNumber(record, ['temp']) ?? getNumber(record, ['temperature']),
      condition:
        getString(record, ['condition']) ??
        getString(record, ['summary']) ??
        getString(record, ['description']) ??
        describeConditionCode(getString(record, ['condition_code'])),
      precipitationChance:
        getNumber(record, ['precipitation_chance']) ??
        getNumber(record, ['precipitation_probability']) ??
        getNumber(record, ['rain_chance']) ??
        getNumber(record, ['pop']),
    };
  });
}

function safeRecord(value: unknown): Record<string, unknown> {
  const parsed = anyRecordSchema.safeParse(value);
  return parsed.success ? parsed.data : {};
}

function readPath(source: unknown, path: string[]) {
  let cursor: unknown = source;
  for (const key of path) {
    if (Array.isArray(cursor)) {
      cursor = cursor[Number(key)];
      continue;
    }

    if (!cursor || typeof cursor !== 'object') {
      return undefined;
    }

    cursor = (cursor as Record<string, unknown>)[key];
  }

  return cursor;
}

function getString(source: unknown, path: string[]) {
  const value = readPath(source, path);
  return typeof value === 'string' ? value : undefined;
}

function getNumber(source: unknown, path: string[]) {
  const value = readPath(source, path);
  return typeof value === 'number' ? value : undefined;
}

function describeConditionCode(code: string | undefined) {
  if (!code) {
    return undefined;
  }

  const labels: Record<string, string> = {
    '0': 'Clear sky',
    '1': 'Mainly clear',
    '2': 'Partly cloudy',
    '3': 'Overcast',
    '45': 'Fog',
    '48': 'Depositing rime fog',
    '51': 'Light drizzle',
    '53': 'Moderate drizzle',
    '55': 'Dense drizzle',
    '61': 'Slight rain',
    '63': 'Moderate rain',
    '65': 'Heavy rain',
    '71': 'Slight snow',
    '73': 'Moderate snow',
    '75': 'Heavy snow',
    '80': 'Slight rain showers',
    '81': 'Moderate rain showers',
    '82': 'Violent rain showers',
    '95': 'Thunderstorm',
  };

  return labels[code] ?? `Condition code ${code}`;
}
