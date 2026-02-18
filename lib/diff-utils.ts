/**
 * Utility functions for displaying version diffs
 */

export interface DiffField {
  key: string;
  oldValue: any;
  newValue: any;
  hasChanged: boolean;
  type: "string" | "number" | "boolean" | "object" | "array" | "null";
}

/**
 * Compare two objects and return array of diff fields
 */
export function createDiff(oldData: any, newData: any): DiffField[] {
  const allKeys = new Set([
    ...Object.keys(oldData || {}),
    ...Object.keys(newData || {}),
  ]);

  const diffs: DiffField[] = [];

  for (const key of allKeys) {
    const oldValue = oldData?.[key];
    const newValue = newData?.[key];

    const oldSerialized = JSON.stringify(oldValue);
    const newSerialized = JSON.stringify(newValue);
    const hasChanged = oldSerialized !== newSerialized;

    diffs.push({
      key,
      oldValue,
      newValue,
      hasChanged,
      type: getValueType(newValue),
    });
  }

  return diffs.sort((a, b) => {
    // Changed fields first, then alphabetical
    if (a.hasChanged !== b.hasChanged) {
      return b.hasChanged ? 1 : -1;
    }
    return a.key.localeCompare(b.key);
  });
}

function getValueType(value: any): DiffField["type"] {
  if (value === null || value === undefined) return "null";
  if (typeof value === "string") return "string";
  if (typeof value === "number") return "number";
  if (typeof value === "boolean") return "boolean";
  if (Array.isArray(value)) return "array";
  return "object";
}

/**
 * Format value for display in diff view
 */
export function formatDiffValue(value: any, truncate: boolean = false): string {
  if (value === null || value === undefined) return "—";

  if (typeof value === "boolean") return value ? "✓ true" : "✗ false";

  if (typeof value === "string") {
    if (truncate && value.length > 50) {
      return value.substring(0, 50) + "...";
    }
    return value;
  }

  if (typeof value === "number") return String(value);

  if (Array.isArray(value)) {
    return `[${value.length} item${value.length !== 1 ? "s" : ""}]`;
  }

  if (typeof value === "object") {
    return `{${Object.keys(value).length} prop${
      Object.keys(value).length !== 1 ? "s" : ""
    }}`;
  }

  return String(value);
}

/**
 * Get human-readable field name from key
 */
export function humanizeKey(key: string): string {
  return key
    .split(/(?=[A-Z])|[_-]/g)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/**
 * Determine if value should be displayed as JSON
 */
export function shouldShowAsJson(value: any): boolean {
  return typeof value === "object" && value !== null;
}
