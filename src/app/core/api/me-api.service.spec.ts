import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { environment } from '../../../environments/environment';
import { MeApiService } from './me-api.service';

describe('MeApiService', () => {
  let httpTestingController: HttpTestingController;
  let service: MeApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(MeApiService);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should request /api/me from the configured API base URL', () => {
    let response: unknown;

    service.getMe().subscribe((value) => {
      response = value;
    });

    const request = httpTestingController.expectOne(`${environment.apiBaseUrl}/api/me`);
    expect(request.request.method).toBe('GET');

    request.flush({
      isAuthenticated: true,
      authenticationType: 'Bearer',
      name: 'Portfolio Owner',
      claims: [{ type: 'scope', value: 'portfolio-api' }],
    });

    expect(response).toEqual({
      isAuthenticated: true,
      authenticationType: 'Bearer',
      name: 'Portfolio Owner',
      claims: [{ type: 'scope', value: 'portfolio-api' }],
    });
  });

  it('should reject an unexpected response shape', () => {
    let thrownError: unknown;

    service.getMe().subscribe({
      error: (error: unknown) => {
        thrownError = error;
      },
    });

    const request = httpTestingController.expectOne(`${environment.apiBaseUrl}/api/me`);
    request.flush({
      isAuthenticated: 'yes',
      authenticationType: null,
      name: null,
      claims: [],
    });

    expect(thrownError).toBeInstanceOf(Error);
    expect((thrownError as Error).message).toBe('Received an unexpected /api/me response.');
  });
});
