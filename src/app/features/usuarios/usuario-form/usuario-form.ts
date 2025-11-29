import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { UsuarioService, Usuario } from '../../../core/services/usuario';

// PrimeNG
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-usuario-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    ToastModule
  ],
  providers: [MessageService],
  templateUrl: './usuario-form.html',
  styles: []
})
export class UsuarioForm implements OnInit {
  private usuarioService = inject(UsuarioService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);

  idUsuario = signal<number | null>(null);
  isEditMode = signal(false);
  loading = signal(false);

  // Modelo del formulario
  usuario: Usuario = {
    nombre: '',
    email: '',
    password: '',
    rol: 'estudiante'
  };

  roles = [
    { label: 'Administrador', value: 'admin' },
    { label: 'Profesor', value: 'profesor' },
    { label: 'Estudiante', value: 'estudiante' }
  ];

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.idUsuario.set(+id);
      this.isEditMode.set(true);
      this.loadUsuario(+id);
    }
  }

  loadUsuario(id: number) {
    this.loading.set(true);
    this.usuarioService.getById(id).subscribe({
      next: (data) => {
        this.usuario = { ...data, password: '' }; // Limpiamos pass por seguridad
        this.loading.set(false);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el usuario' });
        this.router.navigate(['/usuarios']);
      }
    });
  }

  guardar() {
    if (!this.usuario.nombre || !this.usuario.email) {
      this.messageService.add({ severity: 'warn', summary: 'Atención', detail: 'Completa los campos obligatorios' });
      return;
    }

    // Validación de contraseña en creación
    if (!this.isEditMode() && !this.usuario.password) {
        this.messageService.add({ severity: 'warn', summary: 'Atención', detail: 'La contraseña es obligatoria para nuevos usuarios' });
        return;
    }

    this.loading.set(true);

    if (this.isEditMode() && this.idUsuario()) {
      // Actualizar
      // Si el password está vacío, lo eliminamos del objeto para no enviarlo
      const { password, ...dataToUpdate } = this.usuario;
      const payload = this.usuario.password ? this.usuario : dataToUpdate;

      this.usuarioService.update(this.idUsuario()!, payload).subscribe({
        next: () => this.handleSuccess('Usuario actualizado'),
        error: (err) => this.handleError(err)
      });
    } else {
      // Crear
      this.usuarioService.create(this.usuario).subscribe({
        next: () => this.handleSuccess('Usuario creado'),
        error: (err) => this.handleError(err)
      });
    }
  }

  private handleSuccess(msg: string) {
    this.messageService.add({ severity: 'success', summary: 'Éxito', detail: msg });
    setTimeout(() => {
      this.router.navigate(['/usuarios']);
    }, 1000);
  }

  private handleError(err: any) {
    console.error(err);
    this.loading.set(false);
    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Ocurrió un error al guardar' });
  }

  cancelar() {
    this.router.navigate(['/usuarios']);
  }
}
