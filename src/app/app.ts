import { Component, signal, inject, OnInit } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { Navbar } from './shared/navbar/navbar'; // Ajustado a tu convención
import { filter } from 'rxjs';
import { CommonModule } from '@angular/common'; // Necesario para @if en templates antiguos o directivas

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private router = inject(Router);
  showNavbar = signal(false);

  ngOnInit() {
    // Detectar cambios de ruta
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.checkNavbarVisibility(event.urlAfterRedirects || event.url);
    });
  }

  private checkNavbarVisibility(url: string) {
    // Ocultar navbar si la url contiene 'login'
    const isLogin = url.includes('login');
    this.showNavbar.set(!isLogin);
  }
}
