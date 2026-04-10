import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Service } from '../../service/service';

@Component({
  selector: 'app-profile',
  imports: [CommonModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {
  profile: any = null;
  loading = true;
  error = '';

  constructor(private service: Service) {}

  ngOnInit() {
    this.service.getProfile().subscribe({
      next: (res) => {
        this.profile = res.user || res.data?.user || res.data || res;
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load profile.';
        this.loading = false;
      }
    });
  }
}
