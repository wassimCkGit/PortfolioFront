import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { provideApiConfig } from '../core/api.config';
import { MeService } from './me.service';

describe('MeService', () => {
  let httpTestingController: HttpTestingController;
  let service: MeService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideApiConfig({ apiUrl: 'http://localhost:5000' }), provideHttpClient(), provideHttpClientTesting()],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(MeService);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should request the current user', () => {
    service.getCurrentUser().subscribe();

    const request = httpTestingController.expectOne('http://localhost:5000/api/me');
    expect(request.request.method).toBe('GET');
    request.flush({
      subject: 'user-1',
      email: 'owner@example.com',
      name: 'Owner',
      preferredLanguage: 'en',
      isAuthenticated: true,
      claims: [],
    });
  });

  it('should post consent updates', () => {
    service
      .saveConsents({
        consents: [
          {
            consentType: 'privacy-policy',
            privacyPolicyId: 'b29f6a5d-8edf-4dd8-89ef-3d68cdc4c3c5',
            isGranted: true,
            source: 'portfolio-admin',
          },
        ],
      })
      .subscribe();

    const request = httpTestingController.expectOne('http://localhost:5000/api/me/consents');
    expect(request.request.method).toBe('POST');
    expect(request.request.body.consents[0].consentType).toBe('privacy-policy');
    request.flush(null);
  });
});
