import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Service } from '../../service/service';

@Component({
  selector: 'app-inbox',
  imports: [CommonModule],
  templateUrl: './inbox.html',
  styleUrl: './inbox.css'
})
export class Inbox implements OnInit {
  requests: any[] = [];
  total = 0;
  loading = true;
  error = '';

  constructor(private service: Service) {}

  ngOnInit() {
    this.service.getInbox().subscribe({
      next: (res) => {
        this.requests = res.requests || res.data?.requests || res.items || [];
        this.total = res.total ?? this.requests.length;
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load inbox.';
        this.loading = false;
      }
    });
  }
}
