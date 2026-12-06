// The shell's choices in localStorage. Storage may be missing, refuse access or hold anything, so a
// read returns only one of the allowed values, and a refused write keeps the choice for this visit.
export function readStored<T extends string>(key: string, allowed: readonly T[]): T | undefined {
  try {
    const value = window.localStorage.getItem(key);
    return allowed.find((candidate) => candidate === value);
  } catch {
    return undefined;
  }
}

export function writeStored(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Private mode or a full storage: the choice holds until the page is closed.
  }
}
