import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AsignaturaService, Asignatura } from '../../../core/services/asignatura';
import { AuthService } from '../../../core/services/auth';

// PrimeNG
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-asignatura-list',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    CardModule,
    ConfirmDialogModule,
    ToastModule
  ],
  providers: [ConfirmationService, MessageService],
  templateUrl: './asignatura-list.html',
  styles: []
})
export class AsignaturaList implements OnInit {
  private asignaturaService = inject(AsignaturaService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private confirmationService = inject(ConfirmationService);
  private messageService = inject(MessageService);

  asignaturas = signal<Asignatura[]>([]);
  loading = signal(true);
  canEdit = false;

ngOnInit() {
    const user = this.authService.currentUser();
    console.log('Usuario actual:', user);

    this.canEdit = user ? ['admin', 'profesor'].includes(user.rol.toLowerCase()) : false;
    console.log('Puede editar:', this.canEdit);

    this.loadAsignaturas();
}

  loadAsignaturas() {
    this.loading.set(true);
    this.asignaturaService.getAll().subscribe({
      next: (data) => {
        this.asignaturas.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar asignaturas' });
        this.loading.set(false);
      }
    });
  }

  crear() {
    this.router.navigate(['/asignaturas/crear']);
  }

  editar(id: number) {
    this.router.navigate(['/asignaturas/editar', id]);
  }

  eliminar(asignatura: Asignatura) {
    this.confirmationService.confirm({
      message: `¿Eliminar asignatura ${asignatura.nombre}?`,
      header: 'Confirmar Eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.asignaturaService.delete(asignatura.id!).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Asignatura eliminada' });
            this.loadAsignaturas();
          },
          error: () => this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo eliminar' })
        });
      }
    });
  }
}
