import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Service } from '../../service/service';

@Component({
  selector: 'app-my-listing',
  imports: [CommonModule, RouterLink],
  templateUrl: './my-listing.html',
  styleUrl: './my-listing.css'
})
export class MyListing implements OnInit {
  listings: any[] = [];
  filteredItems: any[] = [];
  activeCategory: string = 'All';
  searchQuery: string = '';
  loading = true;
  error = '';

  constructor(private service: Service) {}

  ngOnInit() {
    this.fetchMyListings();
  }

  fetchMyListings() {
    this.loading = true;
    this.service.getMyListings().subscribe({
      next: (res) => {
        this.listings = res.items || res.data?.items || [];
        this.filteredItems = [...this.listings];
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load your listings. Please try again later.';
        this.loading = false;
      }
    });
  }

  getStatusClass(status: string): string {
    if (!status) return 'status-active';
    return `status-${status.toLowerCase()}`;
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
    let temp = this.listings;

    if (this.activeCategory !== 'All') {
      temp = temp.filter(item => {
        const cat = item.category?.name || item.category || 'Uncategorized';
        return cat.toLowerCase() === this.activeCategory.toLowerCase();
      });
    }

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      temp = temp.filter(item => 
        (item.title && item.title.toLowerCase().includes(q)) ||
        (item.description && item.description.toLowerCase().includes(q))
      );
    }

    this.filteredItems = temp;
  }

  editItem(_item: any) {
    // Navigate to edit page - placeholder for future implementation
  }

  deleteItem(_item: any) {
    // Confirm and delete - placeholder for future implementation
  }
}
