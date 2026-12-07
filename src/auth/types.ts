import type { BackofficeRole } from '../backoffice/utils/backofficePermissions';

/** Demo profiles for the unified login (mock auth). */
export type FleetIqProfile = 'client_fleet' | BackofficeRole;

export type FleetIqSurface = 'client' | 'backoffice';

export interface FleetIqSession {
  email: string;
  userName: string;
  profile: FleetIqProfile;
  surface: FleetIqSurface;
  /** Set when surface === 'backoffice' */
  backofficeRole: BackofficeRole | null;
  /** Revendeur display name when profile === 'revendeur' */
  resellerName?: string;
}

export function surfaceForProfile(profile: FleetIqProfile): FleetIqSurface {
  return profile === 'client_fleet' ? 'client' : 'backoffice';
}

export function homePathForSession(session: FleetIqSession): string {
  if (session.surface === 'client') return '/app';
  return '/backoffice';
}
