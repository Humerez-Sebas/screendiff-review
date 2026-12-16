import type { LayoutElement } from './layout-element';

export interface ScreenVersion {
  readonly id: string;
  readonly label: string;
  readonly elements: readonly LayoutElement[];
}

export interface ScreenGroup {
  readonly id: string;
  readonly name: string;
  readonly baseline: ScreenVersion;
  readonly versions: readonly ScreenVersion[];
}
