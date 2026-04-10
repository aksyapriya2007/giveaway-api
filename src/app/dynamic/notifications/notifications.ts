import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Service } from '../../service/service';

@Component({
  selector: 'app-notifications',
  imports: [CommonModule],
  templateUrl: './notifications.html',
  styleUrl: './notifications.css'
})
export class Notifications implements OnInit {
  notifications: any[] = [];
  unreadCount = 0;
  total = 0;
  loading = true;
  error = '';

  constructor(private service: Service) {}

  ngOnInit() {
    this.service.getNotifications().subscribe({
      next: (res) => {
        this.notifications = res.notifications || res.data?.notifications || [];
        this.unreadCount = res.unreadCount ?? 0;
        this.total = res.total ?? this.notifications.length;
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load notifications.';
        this.loading = false;
      }
    });
  }
}
