/**
 * Navigation der Vorschau. Parameter der Anfragestrecke leben als App State, nie in der Adresse.
 */
import type { NavigationModule } from '../contract';
import { navigate, setRouteParams, useRoute } from './router';

export const usePathname: NavigationModule['usePathname'] = () => useRoute().path;

export const useRouteParams: NavigationModule['useRouteParams'] = () => useRoute().params;

export const useNavigate: NavigationModule['useNavigate'] = () => navigate;

export const useSetRouteParams: NavigationModule['useSetRouteParams'] = () => setRouteParams;
