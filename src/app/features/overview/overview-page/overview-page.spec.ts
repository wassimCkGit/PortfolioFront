import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { Observable, Subject } from 'rxjs';

import { CurrentUserResponse, ProfileDetailsResponse } from '../../../core/api/models/generated';
import { MeService } from '../../../core/api/services/me.service';
import { ProfileService } from '../../../core/api/services/profile.service';
import { OverviewPage } from './overview-page';

describe('OverviewPage', () => {
  let profileResponse$: Subject<ProfileDetailsResponse>;
  let userResponse$: Subject<CurrentUserResponse>;
  let meService: { getCurrentUser: () => Observable<CurrentUserResponse> };
  let profileService: { getProfileDetails: () => Observable<ProfileDetailsResponse> };

  beforeEach(async () => {
    profileResponse$ = new Subject<ProfileDetailsResponse>();
    userResponse$ = new Subject<CurrentUserResponse>();
    meService = {
      getCurrentUser: () => userResponse$,
    };
    profileService = {
      getProfileDetails: () => profileResponse$,
    };

    await TestBed.configureTestingModule({
      imports: [OverviewPage],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              data: {
                navigationItem: {
                  path: 'overview',
                  label: 'Overview',
                  description: 'Personal brand, profile, and current focus.',
                  icon: '01',
                },
              },
            },
          },
        },
        {
          provide: MeService,
          useValue: meService,
        },
        {
          provide: ProfileService,
          useValue: profileService,
        },
      ],
    }).compileComponents();
  });

  it('should render a loading state while requests are in flight', () => {
    const fixture = TestBed.createComponent(OverviewPage);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Loading API response');
  });

  it('should render overview data after successful requests', async () => {
    const fixture = TestBed.createComponent(OverviewPage);
    fixture.detectChanges();

    userResponse$.next({
      subject: 'user-1',
      isAuthenticated: true,
      name: 'Portfolio Owner',
      email: 'owner@example.com',
      preferredLanguage: 'en',
      claims: [{ type: 'scope', value: 'portfolio-api' }],
    });
    userResponse$.complete();
    profileResponse$.next({
      id: 'profile-1',
      careerStartDate: '2018-01-01',
      careerEndDate: null,
      yearsOfExperience: 7,
      location: 'Brussels',
      email: 'owner@example.com',
      phone: null,
      photoUrl: null,
      githubUrl: 'https://github.com/example',
      websiteUrl: null,
    });
    profileResponse$.complete();

    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Portfolio Owner');
    expect(fixture.nativeElement.textContent).toContain('Brussels');
    expect(fixture.nativeElement.textContent).toContain('portfolio-api');
  });

  it('should render a safe error message when a request fails', async () => {
    const fixture = TestBed.createComponent(OverviewPage);
    fixture.detectChanges();

    userResponse$.error(new Error('Boom'));

    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Overview unavailable');
    expect(fixture.nativeElement.textContent).toContain('Boom');
  });
});
