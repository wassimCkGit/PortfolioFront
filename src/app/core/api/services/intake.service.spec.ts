import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { provideApiConfig } from '../core/api.config';
import { IntakeService } from './intake.service';

describe('IntakeService', () => {
  let httpTestingController: HttpTestingController;
  let service: IntakeService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideApiConfig({ apiUrl: 'http://localhost:5000' }), provideHttpClient(), provideHttpClientTesting()],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(IntakeService);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should request intake questions with the optional language code', () => {
    service.getQuestions('en').subscribe();

    const request = httpTestingController.expectOne('http://localhost:5000/api/intake/questions?LanguageCode=en');
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('should submit intake answers', () => {
    service
      .submitAnswers({
        singleAnswers: [
          {
            questionId: '404bf5c8-e86f-4524-b8f1-4c87940ebfc1',
            optionId: null,
            freeTextValue: 'Yes',
            booleanValue: null,
          },
        ],
        multiAnswers: [
          {
            questionId: '42b878f3-414a-4db0-85c9-f64e8de20d09',
            optionIds: ['e16dc57c-3922-4900-a3d5-caf71951046e'],
          },
        ],
      })
      .subscribe();

    const request = httpTestingController.expectOne('http://localhost:5000/api/intake/answers');
    expect(request.request.method).toBe('POST');
    expect(request.request.body.singleAnswers.length).toBe(1);
    expect(request.request.body.multiAnswers.length).toBe(1);
    request.flush(null);
  });
});
