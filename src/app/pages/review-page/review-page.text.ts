const plural = (count: number, word: string): string => `${count} ${word}${count === 1 ? '' : 's'}`;

/** "Group of 3 screens: 1 baseline + 2 versions · 4 differences in this version" */
export function differenceSummary(versionCount: number, differenceCount: number): string {
  const screens = plural(versionCount + 1, 'screen');
  const versions = plural(versionCount, 'version');
  return `Group of ${screens}: 1 baseline + ${versions} · ${plural(differenceCount, 'difference')} in this version`;
}

export function comparedMeta(versionLabel: string, differenceCount: number): string {
  return `${versionLabel} · ${plural(differenceCount, 'difference')}`;
}

export function hiddenMeta(hiddenCount: number): string {
  return `${hiddenCount} unchanged hidden`;
}
