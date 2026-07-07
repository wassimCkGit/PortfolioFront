export interface AuthenticatedUser {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly headline: string;
  readonly roles: readonly string[];
}
