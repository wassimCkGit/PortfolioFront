export interface NavigationItem {
  readonly path: string;
  readonly label: string;
  readonly description: string;
  readonly icon: string;
  readonly requiredRole?: string;
}
