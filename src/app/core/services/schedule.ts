import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth';
import { Usuario } from './usuario';
import { Asignatura } from './asignatura';

export interface Schedule {
  id?: number;
  dia: 'lunes' | 'martes' | 'miercoles' | 'jueves' | 'viernes' | 'sabado';
  horaInicio: string; // HH:MM:SS
  horaFin: string;    // HH:MM:SS
  idUsuario: number;
  idAsignatura: number;
  salon?: string;

  // Relaciones (pueden venir pobladas del backend)
  usuario?: Usuario;
  asignatura?: Asignatura;
}

@Injectable({
  providedIn: 'root'
})
export class ScheduleService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = 'http://localhost:3000/api/schedules';

  private getHeaders() {
    const token = this.authService.getToken();
    return { headers: new HttpHeaders({ 'Authorization': `Bearer ${token}` }) };
  }

  getAll(): Observable<Schedule[]> {
    return this.http.get<Schedule[]>(this.apiUrl, this.getHeaders());
  }

  getByUsuario(idUsuario: number): Observable<Schedule[]> {
    return this.http.get<Schedule[]>(`${this.apiUrl}/usuario/${idUsuario}`, this.getHeaders());
  }

  getById(id: number): Observable<Schedule> {
    return this.http.get<Schedule>(`${this.apiUrl}/${id}`, this.getHeaders());
  }

  create(schedule: Schedule): Observable<Schedule> {
    const payload = {
      ...schedule,
      // Asegurar formato HH:MM:SS
      horaInicio: this.formatTime(schedule.horaInicio),
      horaFin: this.formatTime(schedule.horaFin),
      // Asegurar números
      idUsuario: Number(schedule.idUsuario),
      idAsignatura: Number(schedule.idAsignatura)
    };

    console.log('Payload Crear Horario:', payload); // Debug
    return this.http.post<Schedule>(this.apiUrl, payload, this.getHeaders());
  }

  update(id: number, schedule: Partial<Schedule>): Observable<Schedule> {
    const payload: any = {};

    // Solo enviar lo que venga en el objeto
    if (schedule.dia) payload.dia = schedule.dia;
    if (schedule.salon !== undefined) payload.salon = schedule.salon;
    if (schedule.horaInicio) payload.horaInicio = this.formatTime(schedule.horaInicio);
    if (schedule.horaFin) payload.horaFin = this.formatTime(schedule.horaFin);
    if (schedule.idUsuario) payload.idUsuario = Number(schedule.idUsuario);
    if (schedule.idAsignatura) payload.idAsignatura = Number(schedule.idAsignatura);

    console.log('Payload Update Schedule:', payload); // Debug
    return this.http.patch<Schedule>(`${this.apiUrl}/${id}`, payload, this.getHeaders());
  }

  private formatTime(time: string): string {
    // Si ya tiene segundos (HH:MM:SS), devolver tal cual
    if (time.length === 8) return time;
    // Si es HH:MM, agregar :00
    return `${time}:00`;
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, this.getHeaders());
  }

  validarSolapamiento(nuevo: Schedule, existentes: Schedule[]): boolean {
    // Función auxiliar para convertir "HH:MM" o "HH:MM:SS" a minutos totales
    const toMinutes = (time: string): number => {
      if (!time) return 0;
      const [h, m] = time.split(':').map(Number);
      return h * 60 + m;
    };

    const inicioNuevo = toMinutes(nuevo.horaInicio);
    const finNuevo = toMinutes(nuevo.horaFin);

    return existentes.some(existente => {
      // 1. Ignorar si es el mismo registro (edición)
      if (nuevo.id && existente.id === nuevo.id) return false;

      // 2. Ignorar si es otro usuario o día
      // Convertir a minúsculas para asegurar coincidencia "Lunes" vs "lunes"
      if (existente.idUsuario !== Number(nuevo.idUsuario)) return false;
      if (existente.dia.toLowerCase() !== nuevo.dia.toLowerCase()) return false;

      // 3. Validar cruce de horas
      const inicioExistente = toMinutes(existente.horaInicio);
      const finExistente = toMinutes(existente.horaFin);

      console.log(`Comparando con ID ${existente.id}: [${inicioExistente}-${finExistente}] vs [${inicioNuevo}-${finNuevo}]`);

      // Fórmula de solapamiento: (StartA < EndB) && (EndA > StartB)
      const hayCruce = (inicioNuevo < finExistente) && (finNuevo > inicioExistente);

      if (hayCruce) console.warn('¡CRUCE DETECTADO!', existente);
      return hayCruce;
    });
  }

}
