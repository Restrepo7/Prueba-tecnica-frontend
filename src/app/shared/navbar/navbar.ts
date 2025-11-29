import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MenubarModule } from 'primeng/menubar';
import { MenuItem } from 'primeng/api';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, MenubarModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  items: MenuItem[] | undefined;
  currentUser = this.authService.currentUser;

  ngOnInit() {
    this.items = [
      {
        label: 'Horarios',
        icon: 'pi pi-calendar',
        routerLink: '/horarios'
      },
      {
        label: 'Asignaturas',
        icon: 'pi pi-book',
        routerLink: '/asignaturas',
        visible: this.hasRole(['admin', 'profesor'])
      },
      {
        label: 'Usuarios',
        icon: 'pi pi-users',
        routerLink: '/usuarios',
        visible: this.hasRole(['admin'])
      },
      {
        label: 'Cerrar Sesión',
        icon: 'pi pi-power-off',
        command: () => this.logout(),
        styleClass: 'ml-auto'
      }
    ];
  }

  hasRole(roles: string[]): boolean {
    const user = this.currentUser();
    return user ? roles.includes(user.rol) : false;
  }

  logout() {
    this.authService.logout();
  }
}
