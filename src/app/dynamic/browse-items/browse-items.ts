import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Service } from '../../service/service';

@Component({
  selector: 'app-browse-items',
  imports: [CommonModule, RouterLink],
  templateUrl: './browse-items.html',
  styleUrl: './browse-items.css'
})
export class BrowseItems implements OnInit {
  items: any[] = [];
  rawResponse: any = null;
  total = 0;
  loading = true;
  error = '';

  constructor(private service: Service) {}

  ngOnInit() {
    this.service.getBrowseItems().subscribe({
      next: (res) => {
        this.rawResponse = res;
        
        // Handle variations
        if (Array.isArray(res)) {
          this.items = res;
        } else if (res?.data && Array.isArray(res.data)) {
          this.items = res.data;
        } else if (res?.items && Array.isArray(res.items)) {
          this.items = res.items;
        } else {
          this.items = [];
        }
        
        this.total = res?.total ?? this.items.length;
        this.loading = false;
      },
      error: (err) => {
        console.error('API Error:', err);
        this.rawResponse = err?.error || err;
        this.error = err?.message || 'Failed to load items. Check console.';
        this.loading = false;
      }
    });
  }

  imgUrl(item: any): string {
    const img = item?.images && item.images.length > 0 ? item.images[0] : item?.image;
    if (!img) return 'https://placehold.co/300x180?text=No+Image';
    return img.url || img.imageUrl || img;
  }
}
