import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { Observable, Subject } from 'rxjs';

import { MeApiService } from '../../../core/api/me-api.service';
import { MeResponse } from '../../../core/api/me-response';
import { OverviewPage } from './overview-page';

describe('OverviewPage', () => {
  let response$: Subject<MeResponse>;
  let meApiService: { getMe: () => Observable<MeResponse> };

  beforeEach(async () => {
    response$ = new Subject<MeResponse>();
    meApiService = {
      getMe: () => response$,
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
          provide: MeApiService,
          useValue: meApiService,
        },
      ],
    }).compileComponents();
  });

  it('should render a loading state while the request is in flight', () => {
    const fixture = TestBed.createComponent(OverviewPage);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    button.click();
    fixture.detectChanges();

    expect(button.disabled).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Loading API response');
  });

  it('should render the API response after a successful request', async () => {
    const fixture = TestBed.createComponent(OverviewPage);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    button.click();

    response$.next({
      isAuthenticated: true,
      authenticationType: 'Bearer',
      name: 'Portfolio Owner',
      claims: [{ type: 'scope', value: 'portfolio-api' }],
    });
    response$.complete();

    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Portfolio Owner');
    expect(fixture.nativeElement.textContent).toContain('Bearer');
    expect(fixture.nativeElement.textContent).toContain('portfolio-api');
  });

  it('should render a safe error message when the request fails', async () => {
    const fixture = TestBed.createComponent(OverviewPage);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    button.click();

    response$.error(new Error('Boom'));

    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Request failed');
    expect(fixture.nativeElement.textContent).toContain('Unable to load profile details from the API right now.');
  });
});
