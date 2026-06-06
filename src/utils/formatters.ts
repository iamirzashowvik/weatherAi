/**
 * Formats temperature values with unit symbol.
 * Handles undefined values and rounds to nearest integer.
 *
 * @param value - Temperature value in Celsius or Fahrenheit
 * @param symbol - Unit symbol to display ('C' or 'F')
 * @returns Formatted temperature string (e.g., "72°F") or "--" if value is undefined
 *
 * @example
 * formatTemp(72.5, 'F') // returns "73°F"
 * formatTemp(undefined, 'C') // returns "--"
 */
export function formatTemp(value: number | undefined, symbol: string): string {
  return value === undefined ? '--' : `${Math.round(value)}°${symbol}`;
}

/**
 * Formats percentage values with normalization.
 * Handles decimal (0-1) and whole (0-100) percentage formats.
 *
 * @param value - Percentage value (0-1 or 0-100 range)
 * @returns Formatted percentage string (e.g., "65%") or "--" if value is undefined
 *
 * @example
 * formatPercent(0.65) // returns "65%"
 * formatPercent(75) // returns "75%"
 * formatPercent(undefined) // returns "--"
 */
export function formatPercent(value: number | undefined): string {
  if (value === undefined) {
    return '--';
  }

  const normalized = value <= 1 ? value * 100 : value;
  return `${Math.round(normalized)}%`;
}

/**
 * Formats wind speed values in km/h.
 * Handles undefined values and rounds to nearest integer.
 *
 * @param value - Wind speed in km/h
 * @returns Formatted wind speed string (e.g., "12 km/h") or "--" if value is undefined
 *
 * @example
 * formatSpeed(12.3) // returns "12 km/h"
 * formatSpeed(undefined) // returns "--"
 */
export function formatSpeed(value: number | undefined): string {
  return value === undefined ? '--' : `${Math.round(value)} km/h`;
}

/**
 * Formats API quota usage in "used/limit" format.
 * Handles undefined values and unlimited quotas.
 *
 * @param used - Number of requests/operations used
 * @param limit - Maximum allowed requests/operations (∞ for unlimited)
 * @returns Formatted quota string (e.g., "100/1000" or "50/∞")
 *
 * @example
 * formatQuota(100, 1000) // returns "100/1000"
 * formatQuota(50, undefined) // returns "50/∞"
 * formatQuota(undefined, undefined) // returns "Unknown"
 */
export function formatQuota(used?: number, limit?: number): string {
  if (used === undefined && limit === undefined) {
    return 'Unknown';
  }

  return `${used ?? 0}/${limit ?? '∞'}`;
}

/**
 * Formats date strings to short month/day format.
 * Handles invalid dates by returning original string.
 *
 * @param value - ISO date string or other date format
 * @returns Formatted date string (e.g., "Jan 15") or original string if invalid
 *
 * @example
 * formatDate("2024-01-15") // returns "Jan 15"
 * formatDate("invalid-date") // returns "invalid-date"
 */
export function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(date);
}

/**
 * Formats date strings to short date with time.
 * Handles invalid dates by returning original string.
 *
 * @param value - ISO date string or other date format
 * @returns Formatted datetime string (e.g., "Jan 15, 2:30 PM") or original string if invalid
 *
 * @example
 * formatDateTime("2024-01-15T14:30:00Z") // returns "Jan 15, 2:30 PM"
 * formatDateTime("invalid-date") // returns "invalid-date"
 */
export function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

/**
 * Formats date strings to short weekday name.
 * Handles invalid dates by returning "Day".
 *
 * @param value - ISO date string or other date format
 * @returns Formatted weekday string (e.g., "Mon") or "Day" if invalid
 *
 * @example
 * formatWeekday("2024-01-15") // returns "Mon"
 * formatWeekday("invalid-date") // returns "Day"
 */
export function formatWeekday(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Day';
  }

  return new Intl.DateTimeFormat('en', { weekday: 'short' }).format(date);
}
