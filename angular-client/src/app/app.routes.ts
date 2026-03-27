import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
	{
		path: '',
		loadComponent: () =>
			import('./features/landing/landing/landing').then((m) => m.Landing),
	},
	{
		path: 'auth',
		loadChildren: () => import('./features/auth/auth.routes').then((m) => m.authRoutes),
	},
	{
		path: 'dashboard',
		loadChildren: () =>
			import('./features/dashboard/dashboard.routes').then((m) => m.dashboardRoutes),
		canActivate: [authGuard],
	},
	{
		path: 'about',
		loadChildren: () => import('./features/about/about.routes').then((m) => m.aboutRoutes),
	},
	{
		path: '**',
		loadComponent: () =>
			import('./shared/components/not-found/not-found').then((m) => m.NotFound),
	},
];
