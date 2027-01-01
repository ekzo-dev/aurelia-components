import { Temporal } from '@js-temporal/polyfill';

export const durationKeys = ['years', 'months', 'days', 'hours', 'minutes', 'seconds'] as const;
export type DurationUnit = (typeof durationKeys)[number];
export type DurationUnits = Partial<Record<DurationUnit, number>>;

type DurationDraft =
  | { kind: 'units'; value: string; units: DurationUnits }
  | { kind: 'literal'; value: string; malformed: boolean };

function parse(value: string | DurationUnits): Temporal.Duration | undefined {
  try {
    return Temporal.Duration.from(value);
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;

    return undefined;
  }
}

// Keep the original spelling, including omitted units. A successful parse need
// not mean that six nonnegative whole units can represent the supplied value.
export function readDuration(value: string): DurationDraft {
  if (!value) return { kind: 'units', value, units: {} };
  const duration = parse(value);

  if (!duration) return { kind: 'literal', value, malformed: true };

  if (
    duration.sign < 0 ||
    duration.weeks ||
    duration.milliseconds ||
    duration.microseconds ||
    duration.nanoseconds ||
    duration.toString() !== value
  ) {
    return { kind: 'literal', value, malformed: false };
  }

  const units: DurationUnits = {};

  for (const key of durationKeys) {
    if (duration[key]) units[key] = duration[key];
  }

  if (duration.blank) units.seconds = 0;

  return { kind: 'units', value, units };
}

// A literal edit must not switch editors in the middle of typing.
export function readLiteral(value: string): DurationDraft {
  return { kind: 'literal', value, malformed: value !== '' && !parse(value) };
}

// Empty is a deliberate clear. Undefined means an out-of-range edit.
export function formatUnits(units: DurationUnits): string | undefined {
  if (durationKeys.every((key) => String(units[key] ?? '') === '')) return '';

  return parse(units)?.toString();
}
