import { ApiRequestError } from './api-request-error';

export function getApiErrorMessage(error: unknown, fallbackMessage: string): string {
  if (error instanceof ApiRequestError) {
    if (error.status === 0) {
      return 'Unable to reach the API. Confirm the backend is running, CORS allows this origin, and the certificate is trusted.';
    }

    if (error.status === 400 && error.validationErrors) {
      const firstError = Object.values(error.validationErrors).flat()[0];
      return firstError ?? 'The API rejected the submitted values.';
    }

    return error.message || fallbackMessage;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallbackMessage;
}
