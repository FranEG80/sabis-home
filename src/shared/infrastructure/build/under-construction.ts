export const KEEP_PATTERNS: readonly RegExp[] = [
  /^index\.html$/,
  /^404\.html$/,
  /^robots\.txt$/,
  /^favicon\.[^/]+$/,
  /^brand\//,
  /^_astro\//,
]

export function filesToRemove(relPaths: string[]): string[] {
  return relPaths.filter((p) => !KEEP_PATTERNS.some((re) => re.test(p)))
}
