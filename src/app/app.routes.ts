import { Routes } from '@angular/router';
import { guardGuard } from './guard/guard-guard';

export const routes: Routes = [
     {
        path:'',
        pathMatch:'full',
        redirectTo:'auth/login',
    },
    {
        path:'auth',
        loadChildren:()=>import('./auth/auth.routes').then((m)=> m.routes )
    },
    {
        path: 'dynamic',
        canActivate: [guardGuard],
        loadComponent: () => import('./layouts/dynamic-layout/dynamic-layout').then(m => m.DynamicLayout),
        loadChildren: () => import('./dynamic/dynamic.routes').then(m => m.routes)
    },
    {
        path: '**',
        redirectTo: 'auth/login'
    }
];
