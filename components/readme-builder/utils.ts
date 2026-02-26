export function byRecent(a: { createdAt: number }, b: { createdAt: number }) {
  return b.createdAt - a.createdAt;
}

export function makeId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}
