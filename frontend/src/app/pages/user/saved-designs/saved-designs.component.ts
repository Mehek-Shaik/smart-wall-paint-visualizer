import { Component, OnInit } from '@angular/core';
import { ProjectService } from '../../../core/services/project.service';
import { Project } from '../../../models/project.model';

@Component({
  selector: 'app-saved-designs',
  templateUrl: './saved-designs.component.html',
  styleUrls: ['./saved-designs.component.scss'],
})
export class SavedDesignsComponent implements OnInit {
  projects: Project[] = [];
  isLoading = true;
  searchTerm = '';

  constructor(private projectService: ProjectService) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.isLoading = true;
    this.projectService.getProjects().subscribe({
      next: (data) => {
        this.projects = data;
        this.isLoading = false;
      },
      error: () => (this.isLoading = false),
    });
  }

  get filteredProjects(): Project[] {
    if (!this.searchTerm.trim()) return this.projects;
    const term = this.searchTerm.toLowerCase();
    return this.projects.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.appliedColors?.some((c) => c.colorName.toLowerCase().includes(term))
    );
  }

  deleteProject(id: string, event: Event): void {
    event.stopPropagation();
    if (confirm('Permanently remove this saved room design?')) {
      this.projectService.deleteProject(id).subscribe({
        next: () => {
          this.projects = this.projects.filter((p) => p._id !== id);
        },
      });
    }
  }
}
