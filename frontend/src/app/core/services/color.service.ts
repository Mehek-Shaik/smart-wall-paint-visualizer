import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Color } from '../../models/color.model';

@Injectable({
  providedIn: 'root',
})
export class ColorService {
  private readonly baseUrl = '/api/colors';
  private readonly adminUrl = '/api/admin/colors';

  constructor(private http: HttpClient) {}

  getColors(category?: string, search?: string): Observable<Color[]> {
    let params = new HttpParams();
    if (category && category !== 'All') {
      params = params.set('category', category);
    }
    if (search) {
      params = params.set('search', search);
    }

    return this.http.get<{ success: boolean; data: Color[] }>(this.baseUrl, { params }).pipe(
      map(res => res.data || [])
    );
  }

  getColorById(id: string): Observable<Color> {
    return this.http.get<{ success: boolean; data: Color }>(`${this.baseUrl}/${id}`).pipe(
      map(res => res.data)
    );
  }

  // Admin APIs
  createColor(color: Partial<Color>): Observable<Color> {
    return this.http.post<{ success: boolean; data: Color }>(this.adminUrl, color).pipe(
      map(res => res.data)
    );
  }

  updateColor(id: string, color: Partial<Color>): Observable<Color> {
    return this.http.put<{ success: boolean; data: Color }>(`${this.adminUrl}/${id}`, color).pipe(
      map(res => res.data)
    );
  }

  deleteColor(id: string): Observable<any> {
    return this.http.delete(`${this.adminUrl}/${id}`);
  }
}
