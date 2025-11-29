import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AsignaturaService, Asignatura } from '../../../core/services/asignatura';

// PrimeNG
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-asignatura-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    InputTextModule,
    ButtonModule,
    ToastModule
  ],
  providers: [MessageService],
  templateUrl: './asignatura-form.html',
  styles: []
})
export class AsignaturaForm implements OnInit {
  private asignaturaService = inject(AsignaturaService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);

  idAsignatura = signal<number | null>(null);
  isEditMode = signal(false);
  loading = signal(false);

  asignatura: Asignatura = {
    nombre: '',
    codigo: '',
    creditos: 3,
    maxClasesSemana: 2,
    descripcion: ''
  };

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.idAsignatura.set(+id);
      this.isEditMode.set(true);
      this.loadAsignatura(+id);
    }
  }

  loadAsignatura(id: number) {
    this.loading.set(true);
    this.asignaturaService.getById(id).subscribe({
      next: (data) => {
        // Mapeo inverso si viene del backend como snake_case
        this.asignatura = {
            ...data,
            maxClasesSemana: (data as any).max_clases_semana || data.maxClasesSemana
        };
        this.loading.set(false);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar' });
        this.cancelar();
      }
    });
  }

  guardar() {
    if (!this.asignatura.nombre || !this.asignatura.codigo) {
      this.messageService.add({ severity: 'warn', summary: 'Atención', detail: 'Campos obligatorios vacíos' });
      return;
    }

    this.loading.set(true);

    if (this.isEditMode() && this.idAsignatura()) {
      this.asignaturaService.update(this.idAsignatura()!, this.asignatura).subscribe({
        next: () => this.handleSuccess('Asignatura actualizada'),
        error: (e) => this.handleError(e)
      });
    } else {
      this.asignaturaService.create(this.asignatura).subscribe({
        next: () => this.handleSuccess('Asignatura creada'),
        error: (e) => this.handleError(e)
      });
    }
  }

  private handleSuccess(msg: string) {
    this.messageService.add({ severity: 'success', summary: 'Éxito', detail: msg });
    setTimeout(() => this.router.navigate(['/asignaturas']), 1000);
  }

  private handleError(err: any) {
    console.error(err);
    this.loading.set(false);
    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error en la operación' });
  }

  cancelar() {
    this.router.navigate(['/asignaturas']);
  }
}
