import { Component } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-dynamic-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './dynamic-layout.html',
  styleUrl: './dynamic-layout.css'
})
export class DynamicLayout {
  sidebarOpen = true;

  constructor(private router: Router) {}

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    this.router.navigate(['/auth/login']);
  }
}
