import type { ApplicationConfig } from '@angular/core';
import { provideBrowserGlobalErrorListeners } from '@angular/core';
import { InMemoryReviewApi } from './services/in-memory-review-api';
import { ReviewApi } from './services/review-api';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: ReviewApi, useClass: InMemoryReviewApi },
  ],
};
