import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Pattern } from '../../models/pattern.model';

@Injectable({
  providedIn: 'root',
})
export class PatternService {
  private readonly baseUrl = '/api/patterns';
  private readonly adminUrl = '/api/admin/patterns';

  constructor(private http: HttpClient) {}

  getPatterns(category?: string, search?: string): Observable<Pattern[]> {
    let params = new HttpParams();
    if (category && category !== 'All') {
      params = params.set('category', category);
    }
    if (search) {
      params = params.set('search', search);
    }

    return this.http.get<{ success: boolean; data: Pattern[] }>(this.baseUrl, { params }).pipe(
      map(res => res.data || [])
    );
  }

  getPatternById(id: string): Observable<Pattern> {
    return this.http.get<{ success: boolean; data: Pattern }>(`${this.baseUrl}/${id}`).pipe(
      map(res => res.data)
    );
  }

  // Admin APIs
  createPattern(pattern: Partial<Pattern>): Observable<Pattern> {
    return this.http.post<{ success: boolean; data: Pattern }>(this.adminUrl, pattern).pipe(
      map(res => res.data)
    );
  }

  updatePattern(id: string, pattern: Partial<Pattern>): Observable<Pattern> {
    return this.http.put<{ success: boolean; data: Pattern }>(`${this.adminUrl}/${id}`, pattern).pipe(
      map(res => res.data)
    );
  }

  deletePattern(id: string): Observable<any> {
    return this.http.delete(`${this.adminUrl}/${id}`);
  }
}
