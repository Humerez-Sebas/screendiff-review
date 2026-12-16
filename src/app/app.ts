import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ReviewPage } from './pages/review-page/review-page';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReviewPage],
  selector: 'app-root',
  template: '<app-review-page />',
})
export class App {}
