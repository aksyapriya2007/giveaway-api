import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Service } from '../../service/service';

@Component({
  selector: 'app-my-listings',
  imports: [CommonModule, RouterLink],
  templateUrl: './my-listings.html',
  styleUrl: './my-listings.css'
})
export class MyListings implements OnInit {
  items: any[] = [];
  total = 0;
  loading = true;
  error = '';

  constructor(private service: Service) {}

  ngOnInit() {
    this.service.getMyListings().subscribe({
      next: (res) => {
        if (Array.isArray(res)) {
          this.items = res;
        } else if (res?.data && Array.isArray(res.data)) {
          this.items = res.data;
        } else {
          this.items = res?.items || res?.data?.items || [];
        }
        
        this.total = res?.total ?? this.items.length;
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load your listings.';
        this.loading = false;
      }
    });
  }

  getStatusClass(status: string): string {
    if (!status) return 'chip-active';
    return `chip-${status.toLowerCase()}`;
  }

  imgUrl(item: any): string {
    const img = item?.image || (item?.images && item.images.length > 0 ? item.images[0] : null);
    if (!img) return 'https://placehold.co/300x180?text=No+Image';
    return img.url || img.imageUrl || img;
  }
}
