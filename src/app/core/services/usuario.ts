import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth';

export interface Usuario {
  id?: number;
  nombre: string;
  email: string;
  password?: string;
  rol: 'admin' | 'profesor' | 'estudiante';
}

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = 'http://localhost:3000/api/usuarios';

  // Helper para headers con token
  private getHeaders() {
    const token = this.authService.getToken();
    return {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`
      })
    };
  }

  getAll(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.apiUrl, this.getHeaders());
  }

  getById(id: number): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.apiUrl}/${id}`, this.getHeaders());
  }

  create(usuario: Usuario): Observable<Usuario> {
    return this.http.post<Usuario>(this.apiUrl, usuario, this.getHeaders());
  }

  update(id: number, usuario: Partial<Usuario>): Observable<Usuario> {
    // Crear copia limpia
    const payload: any = {};

    if (usuario.nombre) payload.nombre = usuario.nombre;
    if (usuario.email) payload.email = usuario.email;
    if (usuario.rol) payload.rol = usuario.rol;
    if (usuario.password && usuario.password.trim() !== '') {
      payload.password = usuario.password;
    }

    return this.http.patch<Usuario>(`${this.apiUrl}/${id}`, payload, this.getHeaders());
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, this.getHeaders());
  }
}
