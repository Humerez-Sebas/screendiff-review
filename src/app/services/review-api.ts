import type { DecisionRecord } from '../interfaces/decision-record';
import type { ElementPair } from '../interfaces/element-pair';
import type { Recommendation } from '../interfaces/recommendation';
import type { ScreenGroup } from '../interfaces/screen-group';

/** Contract of the review backend. The app uses an in-memory implementation. */
export abstract class ReviewApi {
  abstract getGroup(): ScreenGroup;
  abstract getComparison(groupId: string, versionId: string): Promise<readonly ElementPair[]>;
  abstract getRecommendation(groupId: string, versionId: string): Promise<Recommendation>;
  abstract submitDecision(record: DecisionRecord): Promise<DecisionRecord>;
}
