import { define } from '../define.js';

const PLACE =
  'The place is in plain words: a city, region, country, landmark or nickname, possibly misspelled. If it spans several time zones, use the one of its capital. If it is not a real place on Earth, return null.';

/** The IANA time zone of a place: `timeZoneIn('the Big Apple')` is `'America/New_York'`. */
export const timeZoneIn = define<(place: string) => string | undefined>(
  'timeZoneIn',
  `Return the IANA time zone name of the place, such as "Europe/Paris". ${PLACE}`,
);
/**
 * The local time in a place as ISO 8601 with its UTC offset, now or at the moment you pass. `new Date()` can read it.
 * The model only says where the place is. The clock arithmetic is done here, because models are sometimes an hour off.
 */
export const timeIn = async (place: string, at: Date | string | number = new Date()): Promise<string | undefined> => {
  const moment = new Date(at);
  const timeZone = await timeZoneIn(place);
  if (!timeZone) return undefined;
  let format: Intl.DateTimeFormat;
  try {
    format = new Intl.DateTimeFormat('sv-SE', { timeZone, dateStyle: 'short', timeStyle: 'medium' });
  } catch {
    return undefined; // Not a time zone this machine knows.
  }
  const local = format.format(moment).replace(' ', 'T');
  const minutes = Math.round((Date.parse(`${local}Z`) - moment.getTime()) / 60_000);
  const two = (n: number) => String(n).padStart(2, '0');
  return `${local}${minutes < 0 ? '-' : '+'}${two(Math.floor(Math.abs(minutes) / 60))}:${two(Math.abs(minutes) % 60)}`;
};
