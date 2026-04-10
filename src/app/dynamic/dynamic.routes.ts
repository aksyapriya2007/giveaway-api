import { Routes } from "@angular/router";

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
    },
    {
        path: 'dashboard',
        loadComponent: () => import('./dashboard/dashboard').then(m => m.Dashboard)
    },
    {
        path: 'post-item',
        loadComponent: () => import('./post-item/post-item').then(m => m.PostItem)
    },
    {
        path: 'browse-items',
        loadComponent: () => import('./browse-items/browse-items').then(m => m.BrowseItems)
    },
    {
        path: 'donate',
        loadComponent: () => import('./donate/donate').then(m => m.Donate)
    },
    {
        path: 'inbox',
        loadComponent: () => import('./inbox/inbox').then(m => m.Inbox)
    },
    {
        path: 'my-listings',
        loadComponent: () => import('./my-listings/my-listings').then(m => m.MyListings)
    },
    {
        path: 'my-listing',
        loadComponent: () => import('./my-listing/my-listing').then(m => m.MyListing)
    },
    {
        path: 'my-requests',
        loadComponent: () => import('./my-requests/my-requests').then(m => m.MyRequests)
    },
    {
        path: 'notifications',
        loadComponent: () => import('./notifications/notifications').then(m => m.Notifications)
    },
    {
        path: 'profile',
        loadComponent: () => import('./profile/profile').then(m => m.Profile)
    }
]
