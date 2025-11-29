import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth';

export interface Asignatura {
  id?: number;
  nombre: string;
  codigo: string;
  creditos: number;
  max_clases_semana?: number;
  maxClasesSemana?: number;
  descripcion?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AsignaturaService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = 'http://localhost:3000/api/asignaturas';

  private getHeaders() {
    const token = this.authService.getToken();
    return {
      headers: new HttpHeaders({ 'Authorization': `Bearer ${token}` })
    };
  }

  getAll(): Observable<Asignatura[]> {
    return this.http.get<Asignatura[]>(this.apiUrl, this.getHeaders());
  }

  getById(id: number): Observable<Asignatura> {
    return this.http.get<Asignatura>(`${this.apiUrl}/${id}`, this.getHeaders());
  }

  create(asignatura: Asignatura): Observable<Asignatura> {
    const payload = {
      ...asignatura,
      maxClasesSemana: asignatura.maxClasesSemana
    };
    return this.http.post<Asignatura>(this.apiUrl, payload, this.getHeaders());
  }

  update(id: number, asignatura: Partial<Asignatura>): Observable<Asignatura> {
    const payload: any = {};

    if (asignatura.nombre) payload.nombre = asignatura.nombre;
    if (asignatura.codigo) payload.codigo = asignatura.codigo;
    if (asignatura.creditos) payload.creditos = Number(asignatura.creditos);
    if (asignatura.descripcion !== undefined) payload.descripcion = asignatura.descripcion;

    // Manejo especial snake_case
    if (asignatura.maxClasesSemana) {
      payload.maxClasesSemana = Number(asignatura.maxClasesSemana);
    }

    return this.http.patch<Asignatura>(`${this.apiUrl}/${id}`, payload, this.getHeaders());
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, this.getHeaders());
  }
}
