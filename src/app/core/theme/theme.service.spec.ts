import { TestBed } from '@angular/core/testing';
import { DOCUMENT } from '@angular/common';

import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;
  let documentElement: HTMLElement;
  let localStorageState = new Map<string, string>();
  let mediaQueryListener: ((event: MediaQueryListEvent) => void) | null = null;
  let systemPrefersDark = false;

  beforeEach(() => {
    localStorageState = new Map<string, string>();
    mediaQueryListener = null;
    systemPrefersDark = false;

    const documentMock = {
      documentElement: {
        getAttribute: (name: string) => (name === 'data-theme' ? null : null),
        setAttribute: (name: string, value: string) => {
          if (name === 'data-theme') {
            documentElement.dataset['theme'] = value;
          }
        },
        style: {
          colorScheme: 'light',
        },
        dataset: {},
      },
      defaultView: {
        localStorage: {
          getItem: (key: string) => localStorageState.get(key) ?? null,
          setItem: (key: string, value: string) => {
            localStorageState.set(key, value);
          },
        },
        matchMedia: () => ({
          matches: systemPrefersDark,
          addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => {
            mediaQueryListener = listener;
          },
        }),
      },
    };

    documentElement = documentMock.documentElement as unknown as HTMLElement;

    TestBed.configureTestingModule({
      providers: [
        ThemeService,
        {
          provide: DOCUMENT,
          useValue: documentMock,
        },
      ],
    });

    service = TestBed.inject(ThemeService);
  });

  it('should initialize from a saved theme', () => {
    localStorageState.set('portfolio.theme', 'dark');

    service.initialize();

    expect(service.mode()).toBe('dark');
    expect(documentElement.dataset['theme']).toBe('dark');
    expect(documentElement.style.colorScheme).toBe('dark');
  });

  it('should initialize from system preference when no saved theme exists', () => {
    systemPrefersDark = true;

    service.initialize();

    expect(service.mode()).toBe('dark');
    expect(documentElement.dataset['theme']).toBe('dark');
  });

  it('should persist an explicit theme toggle', () => {
    service.initialize();

    service.toggleTheme();

    expect(service.mode()).toBe('dark');
    expect(localStorageState.get('portfolio.theme')).toBe('dark');
  });

  it('should follow system changes when no stored theme exists', () => {
    service.initialize();

    mediaQueryListener?.({ matches: true } as MediaQueryListEvent);

    expect(service.mode()).toBe('dark');
    expect(documentElement.dataset['theme']).toBe('dark');
  });
});
