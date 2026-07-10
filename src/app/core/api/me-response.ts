export interface MeClaim {
  readonly type: string;
  readonly value: string;
}

export interface MeResponse {
  readonly isAuthenticated: boolean;
  readonly authenticationType: string | null;
  readonly name: string | null;
  readonly claims: readonly MeClaim[];
}
