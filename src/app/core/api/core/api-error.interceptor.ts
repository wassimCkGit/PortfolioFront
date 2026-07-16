import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { environment } from '../../../../environments/environment';
import { ApiRequestError } from './api-request-error';

export const apiErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const router = inject(Router);

  return next(request).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse) || !isApiRequest(request.url)) {
        return throwError(() => error);
      }

      if (error.status === 401 && router.url !== '/login') {
        void router.navigate(['/login'], {
          queryParams: {
            returnUrl: router.url || '/app/overview',
          },
        });
      }

      return throwError(() => new ApiRequestError(error.status, getDefaultMessage(error.status), error.error));
    }),
  );
};

function isApiRequest(url: string): boolean {
  return url.startsWith(environment.apiUrl);
}

function getDefaultMessage(status: number): string {
  switch (status) {
    case 400:
      return 'The API rejected the request payload.';
    case 401:
      return 'The API request is not authorized.';
    case 403:
      return 'The authenticated user is not allowed to perform this action.';
    case 404:
      return 'The requested API resource could not be found.';
    case 500:
      return 'The API failed while processing the request.';
    default:
      return 'The API request failed.';
  }
}
