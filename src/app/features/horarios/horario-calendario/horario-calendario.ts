import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ScheduleService, Schedule } from '../../../core/services/schedule';
import { AuthService } from '../../../core/services/auth';

// PrimeNG
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-horario-calendario',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    ButtonModule,
    ToastModule,
    TooltipModule
  ],
  providers: [MessageService],
  templateUrl: './horario-calendario.html',
  styles: []
})
export class HorarioCalendario implements OnInit {
  private scheduleService = inject(ScheduleService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private messageService = inject(MessageService);

  schedules: Schedule[] = [];
  dias = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];

  // Generamos horas de 07:00 a 20:00
  horas = Array.from({ length: 14 }, (_, i) => i + 7);

  ngOnInit() {
    this.loadSchedules();
  }

  loadSchedules() {
    const user = this.authService.currentUser();
    if (!user) {
        this.router.navigate(['/login']);
        return;
    }

    const request$ = user.rol === 'estudiante'
      ? this.scheduleService.getByUsuario(user.id)
      : this.scheduleService.getAll();

    request$.subscribe({
      next: (data) => {
        this.schedules = data;
        console.log('Horarios cargados:', this.schedules);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar horarios' });
      }
    });
  }

  /**
   * Busca si hay una clase en un día y hora específicos.
   * Retorna la clase si existe y si la hora actual coincide con su hora de inicio.
   */
  getClase(dia: string, hora: number): Schedule | undefined {
    return this.schedules.find(s => {
      // Normalizar día
      const diaSchedule = s.dia.toLowerCase();
      // Extraer hora inicio (ej: "07:00:00" -> 7)
      const horaInicio = parseInt(s.horaInicio.split(':')[0], 10);

      return diaSchedule === dia && horaInicio === hora;
    });
  }

  /**
   * Calcula cuántas filas (horas) debe ocupar la celda (rowspan).
   */
  getRowSpan(schedule: Schedule): number {
    const hInicio = parseInt(schedule.horaInicio.split(':')[0], 10);
    const hFin = parseInt(schedule.horaFin.split(':')[0], 10);
    return hFin - hInicio;
  }

  /**
   * Verifica si esta celda debe ser saltada porque es parte de un bloque anterior.
   */
  esCeldaOcupada(dia: string, hora: number): boolean {
    return this.schedules.some(s => {
      const diaSchedule = s.dia.toLowerCase();
      const hInicio = parseInt(s.horaInicio.split(':')[0], 10);
      const hFin = parseInt(s.horaFin.split(':')[0], 10);

      // Si es el mismo día, y la hora actual está DENTRO del rango pero NO es el inicio
      return diaSchedule === dia && hora > hInicio && hora < hFin;
    });
  }

  volver() {
    this.router.navigate(['/horarios']);
  }
}
