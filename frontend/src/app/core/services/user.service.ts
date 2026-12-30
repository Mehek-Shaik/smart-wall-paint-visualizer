import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { User } from '../../models/user.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly baseUrl = '/api/users';
  private readonly adminUrl = '/api/admin/users';

  constructor(private http: HttpClient, private authService: AuthService) {}

  getProfile(): Observable<User> {
    return this.http.get<{ success: boolean; data: User }>(`${this.baseUrl}/profile`).pipe(
      map(res => res.data)
    );
  }

  updateProfile(profileData: { name?: string; email?: string; password?: string }): Observable<User> {
    return this.http.put<{ success: boolean; data: User }>(`${this.baseUrl}/profile`, profileData).pipe(
      map(res => {
        if (res.data) {
          this.authService.updateCurrentUser(res.data);
        }
        return res.data;
      })
    );
  }

  toggleFavoriteColor(colorNameOrId: string): Observable<string[]> {
    return this.http.post<{ success: boolean; data: { favoriteColors: string[] } }>(
      `${this.baseUrl}/favorites/colors/${encodeURIComponent(colorNameOrId)}`,
      {}
    ).pipe(
      map(res => res.data.favoriteColors)
    );
  }

  toggleFavoritePattern(patternId: string): Observable<string[]> {
    return this.http.post<{ success: boolean; data: { favoritePatterns: string[] } }>(
      `${this.baseUrl}/favorites/patterns/${encodeURIComponent(patternId)}`,
      {}
    ).pipe(
      map(res => res.data.favoritePatterns)
    );
  }

  // Admin APIs
  getAllUsers(): Observable<User[]> {
    return this.http.get<{ success: boolean; data: User[] }>(this.adminUrl).pipe(
      map(res => res.data || [])
    );
  }

  updateUserRole(userId: string, role: 'USER' | 'ADMIN'): Observable<User> {
    return this.http.put<{ success: boolean; data: User }>(`${this.adminUrl}/${userId}/role`, { role }).pipe(
      map(res => res.data)
    );
  }

  deleteUser(userId: string): Observable<any> {
    return this.http.delete(`${this.adminUrl}/${userId}`);
  }
}
