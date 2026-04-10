import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Service } from '../../service/service';

@Component({
  selector: 'app-my-requests',
  imports: [CommonModule, RouterLink],
  templateUrl: './my-requests.html',
  styleUrl: './my-requests.css'
})
export class MyRequests implements OnInit {
  requests: any[] = [];
  filteredRequests: any[] = [];
  activeCategory: string = 'All';
  searchQuery: string = '';
  loading = true;
  error = '';

  constructor(private service: Service) {}

  ngOnInit() {
    this.service.getMyRequests().subscribe({
      next: (res) => {
        this.requests = res.requests || res.data?.requests || res.items || [];
        this.filteredRequests = [...this.requests];
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load your requests.';
        this.loading = false;
      }
    });
  }

  imgUrls(item: any): string[] {
    if (item?.images && Array.isArray(item.images) && item.images.length > 0) {
      return item.images.map((img: any) => img.url || img.imageUrl || img);
    }
    if (item?.image) {
      return [item.image.url || item.image.imageUrl || item.image];
    }
    return [];
  }

  filterCategory(category: string) {
    this.activeCategory = category;
    this.applyFilters();
  }

  onSearch(event: any) {
    this.searchQuery = event.target.value;
    this.applyFilters();
  }

  clearFilters(searchInput: HTMLInputElement) {
    this.activeCategory = 'All';
    this.searchQuery = '';
    searchInput.value = '';
    this.applyFilters();
  }

  applyFilters() {
    let temp = this.requests;

    if (this.activeCategory !== 'All') {
      temp = temp.filter(req => {
        const item = req.item || {};
        const cat = item.category?.name || item.category || 'Uncategorized';
        return cat.toLowerCase() === this.activeCategory.toLowerCase();
      });
    }

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      temp = temp.filter(req => {
        const item = req.item || {};
        const title = item.title || req.itemTitle || 'Item';
        const msg = req.message || '';
        return title.toLowerCase().includes(q) || msg.toLowerCase().includes(q);
      });
    }

    this.filteredRequests = temp;
  }
}
