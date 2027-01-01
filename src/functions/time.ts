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

// The clock on this machine, one part at a time. Every call already tells the model the time, so it only has to read it.
const LOCAL = 'Use the current local date and time, not UTC.';

/** The current year, such as `2027`. */
export const justYear = define<() => number>('justYear', `Return the current year as a number with four digits. ${LOCAL}`);
/** The current month, from 1 for January to 12 for December. */
export const justMonth = define<() => number>(
  'justMonth',
  `Return the current month as a number, from 1 for January to 12 for December. ${LOCAL}`,
);
/** The current day of the month, from 1 to 31. For the name of the day, use `justWeekday`. */
export const justDay = define<() => number>(
  'justDay',
  `Return the current day of the month as a number, from 1 to 31. ${LOCAL}`,
);
/** The current day of the week in English, such as `'Friday'`. */
export const justWeekday = define<() => string>(
  'justWeekday',
  `Return the full English name of the current day of the week, such as "Friday". ${LOCAL}`,
);
/** The current hour, from 0 to 23. */
export const justHour = define<() => number>(
  'justHour',
  `Return the current hour on a 24-hour clock as a number, from 0 to 23. ${LOCAL}`,
);
/** The current minute, from 0 to 59. */
export const justMinute = define<() => number>(
  'justMinute',
  `Return the minute of the current time as a number, from 0 to 59. ${LOCAL}`,
);
/** Today's date, such as `'2027-01-01'`. */
export const justDate = define<() => string>('justDate', `Return the current date as YYYY-MM-DD. ${LOCAL}`);
/** The current time on a 24-hour clock, such as `'20:37'`. */
export const justTime = define<() => string>(
  'justTime',
  `Return the current time on a 24-hour clock as HH:MM, without seconds. ${LOCAL}`,
);
