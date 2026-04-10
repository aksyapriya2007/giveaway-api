import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Service } from '../../service/service';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  listingsCount = 0;
  requestsCount = 0;
  inboxCount = 0;
  notificationsCount = 0;

  rawData: {
    listings?: any,
    requests?: any,
    inbox?: any,
    notifications?: any
  } = {};
  
  activeTab = 'listings';
  loading = true;
  error = '';

  constructor(private service: Service) {}

  ngOnInit() {
    forkJoin({
      listings: this.service.getMyListings().pipe(catchError((e) => of({ error: e.message }))),
      requests: this.service.getMyRequests().pipe(catchError((e) => of({ error: e.message }))),
      inbox: this.service.getInbox().pipe(catchError((e) => of({ error: e.message }))),
      notifications: this.service.getNotifications().pipe(catchError((e) => of({ error: e.message })))
    }).subscribe({
      next: (res: any) => {
        this.rawData = res;
        this.listingsCount = this.getArrayLength(res.listings);
        this.requestsCount = this.getArrayLength(res.requests);
        this.inboxCount = this.getArrayLength(res.inbox);
        this.notificationsCount = this.getArrayLength(res.notifications);
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load dashboard statistics.';
        this.loading = false;
      }
    });
  }

  setTab(tab: string) {
    this.activeTab = tab;
  }

  private getArrayLength(res: any): number {
    if (Array.isArray(res)) return res.length;
    if (res?.data && Array.isArray(res.data)) return res.data.length;
    if (res?.items && Array.isArray(res.items)) return res.items.length;
    if (res?.requests && Array.isArray(res.requests)) return res.requests.length;
    return 0;
  }
}
