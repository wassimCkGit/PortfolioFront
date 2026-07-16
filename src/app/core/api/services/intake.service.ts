import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { IntakeQuestionResponse, SubmitIntakeAnswersRequest } from '../models/generated';
import { ApiClient } from '../core/api-client';

@Service()
export class IntakeService {
  readonly #apiClient = inject(ApiClient);

  getQuestions(languageCode?: string): Observable<IntakeQuestionResponse[]> {
    return this.#apiClient.get<IntakeQuestionResponse[]>('/api/intake/questions', {
      params: {
        LanguageCode: languageCode,
      },
    });
  }

  submitAnswers(request: SubmitIntakeAnswersRequest): Observable<void> {
    return this.#apiClient.postVoid('/api/intake/answers', request);
  }
}
