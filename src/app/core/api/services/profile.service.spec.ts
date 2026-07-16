import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { provideApiConfig } from '../core/api.config';
import { ProfileService } from './profile.service';

describe('ProfileService', () => {
  let httpTestingController: HttpTestingController;
  let service: ProfileService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideApiConfig({ apiUrl: 'http://localhost:5000' }), provideHttpClient(), provideHttpClientTesting()],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(ProfileService);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should request profile details', () => {
    service.getProfileDetails().subscribe();

    const request = httpTestingController.expectOne('http://localhost:5000/api/profile/details');
    expect(request.request.method).toBe('GET');
    request.flush({
      id: 'profile-1',
      careerStartDate: '2018-01-01',
      careerEndDate: null,
      yearsOfExperience: 7,
      location: 'Brussels',
      email: 'owner@example.com',
      phone: null,
      photoUrl: null,
      githubUrl: null,
      websiteUrl: null,
    });
  });

  it('should request languages with the optional language code', () => {
    service.getLanguages('fr').subscribe();

    const request = httpTestingController.expectOne('http://localhost:5000/api/profile/languages?LanguageCode=fr');
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('should request experience with the optional language code', () => {
    service.getExperience('en').subscribe();

    const request = httpTestingController.expectOne('http://localhost:5000/api/profile/experience?LanguageCode=en');
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('should request skills with the optional language code', () => {
    service.getSkills('nl').subscribe();

    const request = httpTestingController.expectOne('http://localhost:5000/api/profile/skills?LanguageCode=nl');
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });
});
