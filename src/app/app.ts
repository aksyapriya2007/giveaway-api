import { Component, signal, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Service } from './service/service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('give-away');

  constructor(private service: Service) {}

  ngOnInit() {
    this.service.getPublicKey().subscribe({
      next: () => {},
      error: () => {}
    });
  }
}
