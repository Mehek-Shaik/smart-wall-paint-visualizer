import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Project } from '../../models/project.model';

@Injectable({
  providedIn: 'root',
})
export class ProjectService {
  private readonly baseUrl = '/api/projects';
  private readonly adminUrl = '/api/admin/projects';

  constructor(private http: HttpClient) {}

  getProjects(): Observable<Project[]> {
    return this.http.get<{ success: boolean; data: Project[] }>(this.baseUrl).pipe(
      map(res => res.data || [])
    );
  }

  getProjectById(id: string): Observable<Project> {
    return this.http.get<{ success: boolean; data: Project }>(`${this.baseUrl}/${id}`).pipe(
      map(res => res.data)
    );
  }

  createProject(project: Partial<Project>): Observable<Project> {
    return this.http.post<{ success: boolean; data: Project }>(this.baseUrl, project).pipe(
      map(res => res.data)
    );
  }

  updateProject(id: string, project: Partial<Project>): Observable<Project> {
    return this.http.put<{ success: boolean; data: Project }>(`${this.baseUrl}/${id}`, project).pipe(
      map(res => res.data)
    );
  }

  deleteProject(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }

  uploadRoomImage(file: File): Observable<{ imageUrl: string; originalName: string }> {
    const formData = new FormData();
    formData.append('image', file);

    return this.http.post<{ success: boolean; data: { imageUrl: string; originalName: string } }>(
      '/api/upload',
      formData
    ).pipe(
      map(res => res.data)
    );
  }

  // Admin APIs
  getAllProjectsAdmin(): Observable<Project[]> {
    return this.http.get<{ success: boolean; data: Project[] }>(this.adminUrl).pipe(
      map(res => res.data || [])
    );
  }

  deleteProjectAdmin(id: string): Observable<any> {
    return this.http.delete(`${this.adminUrl}/${id}`);
  }

  getAdminStats(): Observable<any> {
    return this.http.get<{ success: boolean; data: any }>('/api/admin/stats').pipe(
      map(res => res.data)
    );
  }
}
