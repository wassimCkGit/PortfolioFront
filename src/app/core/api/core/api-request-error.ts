import { ProblemDetails, ValidationProblemDetails } from '../models/generated';

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

export class ApiRequestError extends Error {
  readonly detail: string | null;
  readonly problems: ProblemDetails | ValidationProblemDetails | null;
  readonly status: number;
  readonly validationErrors: Record<string, string[]> | null;

  constructor(status: number, fallbackMessage: string, payload: unknown) {
    const problems = parseProblemDetails(payload);
    const detail = problems?.detail ?? null;

    super(detail ?? problems?.title ?? fallbackMessage);

    this.name = 'ApiRequestError';
    this.status = status;
    this.detail = detail;
    this.problems = problems;
    this.validationErrors = parseValidationErrors(payload);
  }
}

function parseProblemDetails(payload: unknown): ProblemDetails | ValidationProblemDetails | null {
  if (!isRecord(payload)) {
    return null;
  }

  return payload as ProblemDetails | ValidationProblemDetails;
}

function parseValidationErrors(payload: unknown): Record<string, string[]> | null {
  if (!isRecord(payload)) {
    return null;
  }

  const errors = payload['errors'];

  if (!isRecord(errors)) {
    return null;
  }

  const parsedEntries = Object.entries(errors).filter(([, value]) => isStringArray(value));

  if (parsedEntries.length === 0) {
    return null;
  }

  return Object.fromEntries(parsedEntries) as Record<string, string[]>;
}
