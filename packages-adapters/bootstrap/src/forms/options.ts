type Option = { value: unknown; text: string; disabled?: boolean; group?: string };
type Entry = readonly [unknown, string];

function isTupleList(options: Option[] | Entry[]): options is Entry[] {
  return Array.isArray(options[0]);
}

// Keep option objects by reference. Reading a tuple's key while computing
// the list would capture Aurelia's observation proxy instead of the model.
export function normalizeOptions(options: Option[] | Entry[] | Record<string, string> | null | undefined): Option[] {
  if (!options) return [];
  if (!Array.isArray(options)) return Object.entries(options).map(([value, text]) => ({ value, text }));
  if (!isTupleList(options)) return options;

  return options.map((entry) => ({
    get value() {
      return entry[0];
    },
    get text() {
      return entry[1];
    },
  }));
}
