/**
 * Backward-compatible reader for the original RK Developers local store.
 * IMPORTANT: this module never deletes or rewrites the source AsyncStorage value.
 */
export type StoredPayment = {
  id: string;
  name: string;
  phone: string;
  site: string;
  date: string;
  lines: Array<{ id: number; description: string; persons: string; rate: string; mode: 'fixed' | 'multiply' }>;
  total: number;
  imageUri?: string;
};

export type MigrationReadResult = {
  records: StoredPayment[];
  needsReview: boolean;
  sourceVersion: number;
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isLine = (value: unknown): value is StoredPayment['lines'][number] => {
  if (!isObject(value)) return false;
  return typeof value.description === 'string'
    && (typeof value.persons === 'string' || typeof value.persons === 'number')
    && (typeof value.rate === 'string' || typeof value.rate === 'number');
};

/**
 * Reads both the original v1 array and the future versioned envelope.
 * Existing fields are preserved; questionable rows are flagged, not silently discarded.
 */
export function readPaymentsWithMigration(raw: string | null): MigrationReadResult {
  if (!raw) return { records: [], needsReview: false, sourceVersion: 1 };

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { records: [], needsReview: true, sourceVersion: 1 };
  }

  let sourceVersion = 1;
  let candidate: unknown = parsed;

  if (isObject(parsed) && Array.isArray(parsed.records)) {
    sourceVersion = typeof parsed.schemaVersion === 'number' ? parsed.schemaVersion : 2;
    candidate = parsed.records;
  }

  if (!Array.isArray(candidate)) {
    return { records: [], needsReview: true, sourceVersion };
  }

  let needsReview = false;
  const records: StoredPayment[] = [];

  candidate.forEach((item, index) => {
    if (!isObject(item) || typeof item.name !== 'string' || !Array.isArray(item.lines)) {
      needsReview = true;
      return;
    }

    const lines = item.lines.filter(isLine).map((line, lineIndex) => ({
      id: typeof line.id === 'number' ? line.id : lineIndex,
      description: line.description,
      persons: String(line.persons ?? ''),
      rate: String(line.rate ?? ''),
      mode: line.mode === 'fixed' ? 'fixed' as const : 'multiply' as const,
    }));

    if (lines.length !== item.lines.length) needsReview = true;

    const id = typeof item.id === 'string' && item.id.length
      ? item.id
      : 'legacy-' + index;

    records.push({
      id,
      name: item.name,
      phone: typeof item.phone === 'string' ? item.phone : '',
      site: typeof item.site === 'string' ? item.site : '',
      date: typeof item.date === 'string' ? item.date : '',
      lines,
      total: typeof item.total === 'number' && Number.isFinite(item.total) ? item.total : 0,
      ...(typeof item.imageUri === 'string' ? { imageUri: item.imageUri } : {}),
    });
  });

  return { records, needsReview, sourceVersion };
}
