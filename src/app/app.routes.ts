import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { UsuarioList } from './features/usuarios/usuario-list/usuario-list';
import { UsuarioForm } from './features/usuarios/usuario-form/usuario-form';
import { AsignaturaList } from './features/asignaturas/asignatura-list/asignatura-list';
import { AsignaturaForm } from './features/asignaturas/asignatura-form/asignatura-form';
import { HorarioList } from './features/horarios/horario-list/horario-list';
import { HorarioForm } from './features/horarios/horario-form/horario-form';
import { HorarioCalendario } from './features/horarios/horario-calendario/horario-calendario';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },

  // Vista de calendario de horarios
  { path: 'horarios/calendario', component: HorarioCalendario },

  // Rutas de Usuarios
  { path: 'usuarios', component: UsuarioList },
  { path: 'usuarios/crear', component: UsuarioForm },
  { path: 'usuarios/editar/:id', component: UsuarioForm },

  // Rutas de Asignaturas
  { path: 'asignaturas', component: AsignaturaList },
  { path: 'asignaturas/crear', component: AsignaturaForm },
  { path: 'asignaturas/editar/:id', component: AsignaturaForm },

  // Rutas de Horarios
  { path: 'horarios', component: HorarioList },
  { path: 'horarios/crear', component: HorarioForm },
  { path: 'horarios/editar/:id', component: HorarioForm },

  { path: '**', redirectTo: 'login' }
];
