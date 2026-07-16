import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';

import {
  ProfileDetailsResponse,
  ProfileExperienceResponse,
  ProfileLanguageResponse,
  SkillCategoryResponse,
} from '../models/generated';
import { ApiClient } from '../core/api-client';

@Service()
export class ProfileService {
  readonly #apiClient = inject(ApiClient);

  getProfileDetails(): Observable<ProfileDetailsResponse> {
    return this.#apiClient.get<ProfileDetailsResponse>('/api/profile/details');
  }

  getLanguages(languageCode?: string): Observable<ProfileLanguageResponse[]> {
    return this.#apiClient.get<ProfileLanguageResponse[]>('/api/profile/languages', {
      params: {
        LanguageCode: languageCode,
      },
    });
  }

  getExperience(languageCode?: string): Observable<ProfileExperienceResponse[]> {
    return this.#apiClient.get<ProfileExperienceResponse[]>('/api/profile/experience', {
      params: {
        LanguageCode: languageCode,
      },
    });
  }

  getSkills(languageCode?: string): Observable<SkillCategoryResponse[]> {
    return this.#apiClient.get<SkillCategoryResponse[]>('/api/profile/skills', {
      params: {
        LanguageCode: languageCode,
      },
    });
  }
}
