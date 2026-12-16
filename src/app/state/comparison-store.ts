import { Injectable, computed, inject, signal } from '@angular/core';
import { DEFAULT_VERSION_ID } from '../const/review.const';
import type { ElementPair } from '../interfaces/element-pair';
import type { Selection } from '../interfaces/selection';
import { baselineBoxes, comparedBoxes } from '../logic/canvas-boxes';
import { buildDiffRows } from '../logic/diff-rows';
import { buildGhosts } from '../logic/ghosts';
import {
  EMPTY_SELECTION,
  selectFromBaseline,
  selectFromCompared,
  selectFromGhost,
  selectFromRow,
} from '../logic/selection';
import { buildZenView } from '../logic/zen';
import { ReviewApi } from '../services/review-api';

/** Comparison state: the version under review, its pairs, the selection and zen mode. */
@Injectable()
export class ComparisonStore {
  private readonly api = inject(ReviewApi);
  private requestId = 0;

  readonly group = this.api.getGroup();
  readonly versionId = signal(DEFAULT_VERSION_ID);
  readonly pairs = signal<readonly ElementPair[]>([]);
  readonly loading = signal(false);
  readonly failed = signal(false);
  readonly selection = signal<Selection>(EMPTY_SELECTION);
  readonly zen = signal(false);

  readonly baselineItems = computed(() => baselineBoxes(this.pairs()));
  readonly comparedItems = computed(() => comparedBoxes(this.pairs()));
  readonly ghosts = computed(() => buildGhosts(this.pairs()));
  readonly rows = computed(() => buildDiffRows(this.pairs()));
  readonly zenView = computed(() => buildZenView(this.comparedItems(), this.ghosts()));
  readonly versionLabel = computed(
    () => this.group.versions.find((item) => item.id === this.versionId())?.label ?? '',
  );

  /** Loads a version. Changing version always clears the selection; stale responses are ignored. */
  async load(versionId: string): Promise<void> {
    const id = ++this.requestId;
    this.versionId.set(versionId);
    this.selection.set(EMPTY_SELECTION);
    this.loading.set(true);
    this.failed.set(false);
    try {
      const pairs = await this.api.getComparison(this.group.id, versionId);
      if (id === this.requestId) {
        this.pairs.set(pairs);
      }
    } catch {
      if (id === this.requestId) {
        this.pairs.set([]);
        this.failed.set(true);
      }
    } finally {
      if (id === this.requestId) {
        this.loading.set(false);
      }
    }
  }

  selectBaseline(index: number): void {
    this.selection.set(selectFromBaseline(this.pairs(), index));
  }

  selectCompared(index: number): void {
    this.selection.set(selectFromCompared(this.pairs(), index));
  }

  selectGhost(ghostId: string): void {
    this.selection.set(selectFromGhost(this.pairs(), ghostId));
  }

  selectRow(pairId: string): void {
    this.selection.set(selectFromRow(this.pairs(), pairId));
  }

  clearSelection(): void {
    this.selection.set(EMPTY_SELECTION);
  }

  toggleZen(): void {
    this.zen.update((value) => !value);
  }
}
