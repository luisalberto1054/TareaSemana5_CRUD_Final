import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private base = 'https://localhost:7248';

  login(username: string, password: string): Observable<any> {
    return this.http.post(`${this.base}/api/login`, { username, password }, { withCredentials: true });
  }

  logout() { return this.http.post(`${this.base}/api/logout`, {}, { withCredentials: true }); }

  me() { return this.http.get(`${this.base}/api/me`, { withCredentials: true }); }
}
