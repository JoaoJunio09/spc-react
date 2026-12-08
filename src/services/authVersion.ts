let authVersion = 0;

export function getAuthVersion(): number {
  return authVersion;
}

export function advanceAuthVersion(): number {
  authVersion += 1;
  return authVersion;
}