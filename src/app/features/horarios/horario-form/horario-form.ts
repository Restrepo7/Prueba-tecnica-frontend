import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ScheduleService, Schedule } from '../../../core/services/schedule';
import { UsuarioService, Usuario } from '../../../core/services/usuario';
import { AsignaturaService, Asignatura } from '../../../core/services/asignatura';

// PrimeNG
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageModule } from 'primeng/message';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-horario-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    InputTextModule,
    ButtonModule,
    ToastModule,
    MessageModule
  ],
  providers: [MessageService],
  templateUrl: './horario-form.html',
  styles: []
})
export class HorarioForm implements OnInit {
  private scheduleService = inject(ScheduleService);
  private usuarioService = inject(UsuarioService);
  private asignaturaService = inject(AsignaturaService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);

  idSchedule = signal<number | null>(null);
  isEditMode = signal(false);
  loading = signal(false);
  conflictWarning = signal<string | null>(null);

  // Listas para selects
  usuarios = signal<Usuario[]>([]);
  asignaturas = signal<Asignatura[]>([]);

  // Para validación cruzada
  allSchedules: Schedule[] = [];

  schedule: Schedule = {
    dia: 'lunes',
    horaInicio: '07:00',
    horaFin: '09:00',
    idUsuario: 0,
    idAsignatura: 0,
    salon: ''
  };

  dias = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];

  ngOnInit() {
    this.loadDependencies();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.idSchedule.set(+id);
      this.isEditMode.set(true);
      this.loadSchedule(+id);
    }
  }

  loadDependencies() {
    // Cargar usuarios
    this.usuarioService.getAll().subscribe(data => this.usuarios.set(data));
    // Cargar asignaturas
    this.asignaturaService.getAll().subscribe(data => this.asignaturas.set(data));
    // Cargar TODOS los horarios para validar cruces en frontend
    this.scheduleService.getAll().subscribe(data => this.allSchedules = data);
  }

  loadSchedule(id: number) {
    this.loading.set(true);
    this.scheduleService.getById(id).subscribe({
      next: (data) => {
        this.schedule = { ...data };
        this.loading.set(false);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar' });
        this.cancelar();
      }
    });
  }

  verificarCruce() {
    this.conflictWarning.set(null);
    if (!this.schedule.idUsuario || !this.schedule.dia || !this.schedule.horaInicio || !this.schedule.horaFin) return;

    // Asegurar tipos correctos antes de enviar al servicio
    const scheduleParaValidar: Schedule = {
        ...this.schedule,
        idUsuario: Number(this.schedule.idUsuario),
        horaInicio: this.schedule.horaInicio, // El servicio lo convierte a minutos
        horaFin: this.schedule.horaFin
    };

    const hayCruce = this.scheduleService.validarSolapamiento(scheduleParaValidar, this.allSchedules);

    if (hayCruce) {
      this.conflictWarning.set('¡Atención! El usuario ya tiene una clase en ese rango de horas.');
    }
  }

  guardar() {
    // Validaciones básicas
    if (!this.schedule.idUsuario || !this.schedule.idAsignatura) {
        this.messageService.add({ severity: 'warn', summary: 'Faltan datos', detail: 'Seleccione usuario y asignatura' });
        return;
    }
    if (this.schedule.horaInicio >= this.schedule.horaFin) {
        this.messageService.add({ severity: 'error', summary: 'Error Hora', detail: 'La hora fin debe ser mayor a inicio' });
        return;
    }

    // Validar cruce
    this.verificarCruce();
    if (this.conflictWarning()) {
        // Impedir guardar si hay cruce.
        this.messageService.add({ severity: 'error', summary: 'Conflicto', detail: 'No se puede guardar: Cruce de horarios detectado' });
        return;
    }

    this.loading.set(true);
    const operation = this.isEditMode()
        ? this.scheduleService.update(this.idSchedule()!, this.schedule)
        : this.scheduleService.create(this.schedule);

    operation.subscribe({
        next: () => {
            this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Horario guardado' });
            setTimeout(() => this.router.navigate(['/horarios']), 1000);
        },
        error: (err) => {
            console.error(err);
            this.loading.set(false);
            this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al guardar' });
        }
    });
  }

  cancelar() {
    this.router.navigate(['/horarios']);
  }
}
