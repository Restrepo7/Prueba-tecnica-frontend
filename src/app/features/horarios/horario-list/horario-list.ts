import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ScheduleService, Schedule } from '../../../core/services/schedule';
import { AuthService } from '../../../core/services/auth';

// PrimeNG
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-horario-list',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    CardModule,
    TagModule,
    ConfirmDialogModule,
    ToastModule
  ],
  providers: [ConfirmationService, MessageService],
  templateUrl: './horario-list.html',
  styles: []
})
export class HorarioList implements OnInit {
  private scheduleService = inject(ScheduleService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private confirmationService = inject(ConfirmationService);
  private messageService = inject(MessageService);

  schedules = signal<Schedule[]>([]);
  loading = signal(true);
  canEdit = false;

  ngOnInit() {
    const user = this.authService.currentUser();
    this.canEdit = user ? ['admin', 'profesor'].includes(user.rol) : false;
    this.loadSchedules();
  }

  loadSchedules() {
    this.loading.set(true);
    const user = this.authService.currentUser();

    let request$;
    if (user?.rol === 'estudiante') {
        // Estudiante solo ve sus propios horarios
        request$ = this.scheduleService.getByUsuario(user.id);
    } else {
        // Admin/Profesor ven todo
        request$ = this.scheduleService.getAll();
    }

    request$.subscribe({
      next: (data) => {
        this.schedules.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar horarios' });
        this.loading.set(false);
      }
    });
  }

  crear() {
    this.router.navigate(['/horarios/crear']);
  }

  editar(id: number) {
    this.router.navigate(['/horarios/editar', id]);
  }

  // Método pendiente para el calendario visual
  // verCalendario() { ... }

  eliminar(schedule: Schedule) {
    this.confirmationService.confirm({
      message: '¿Eliminar este horario?',
      header: 'Confirmar',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.scheduleService.delete(schedule.id!).subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Horario eliminado' });
                this.loadSchedules();
            },
            error: () => this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo eliminar' })
        });
      }
    });
  }

  getDiaSeverity(dia: string): "success" | "secondary" | "info" | "warn" | "danger" | "contrast" | undefined {
    switch(dia) {
        case 'lunes': return 'info';
        case 'martes': return 'success';
        case 'miercoles': return 'warn';
        case 'jueves': return 'danger';
        case 'viernes': return 'secondary';
        case 'sabado': return 'contrast';
        default: return 'info';
    }
  }
}
