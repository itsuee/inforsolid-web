import type { NavSection } from '../types/study';

/** Route state for the single-page app. The URL is the source of truth. */
export interface AppRoute {
  section: NavSection;
  topicId?: string;
}

export const ROUTES = {
  home: '/',
  lensa: '/lensa',
  chat: '/chat',
  catatan: '/catatan',
  topic: (topicId: string) => `/topik/${encodeURIComponent(topicId)}`,
} as const;

/** Parse a browser pathname into an app route. Unknown paths fall back to the home hub. */
export function parseRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';

  if (clean === ROUTES.lensa) return { section: 'lensa' };
  if (clean === ROUTES.chat) return { section: 'chat' };
  if (clean === ROUTES.catatan) return { section: 'catatan' };

  const topicMatch = clean.match(/^\/topik\/([^/]+)$/);
  if (topicMatch) {
    try {
      return { section: 'rangkum', topicId: decodeURIComponent(topicMatch[1]) };
    } catch {
      return { section: 'rangkum' };
    }
  }

  return { section: 'rangkum' };
}

/** Serialize an app route back into a canonical pathname. */
export function routeToPath(route: AppRoute): string {
  if (route.section === 'lensa') return ROUTES.lensa;
  if (route.section === 'chat') return ROUTES.chat;
  if (route.section === 'catatan') return ROUTES.catatan;
  return route.topicId ? ROUTES.topic(route.topicId) : ROUTES.home;
}
