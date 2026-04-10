import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Service } from '../../service/service';

@Component({
  selector: 'app-donate',
  imports: [CommonModule],
  templateUrl: './donate.html',
  styleUrl: './donate.css'
})
export class Donate implements OnInit {
  categories: any[] = [];
  conditions: any[] = [];
  loading = true;
  error = '';

  constructor(private service: Service) {}

  ngOnInit() {
    this.service.getDonateInfo().subscribe({
      next: (res) => {
        const data = res?.data || res;
        this.categories = data?.categories || [];
        this.conditions = data?.conditions || [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load donation info.';
        this.loading = false;
      }
    });
  }
}
