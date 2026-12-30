import { Component, OnInit } from '@angular/core';
import { ProjectService } from '../../../core/services/project.service';
import { Project } from '../../../models/project.model';

@Component({
  selector: 'app-manage-projects',
  templateUrl: './manage-projects.component.html',
  styleUrls: ['./manage-projects.component.scss'],
})
export class ManageProjectsComponent implements OnInit {
  projects: Project[] = [];
  isLoading = true;
  message = '';
  errorMessage = '';

  constructor(private projectService: ProjectService) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.isLoading = true;
    this.projectService.getAllProjectsAdmin().subscribe({
      next: (data) => {
        this.projects = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Failed to load projects.';
      },
    });
  }

  deleteProject(project: Project): void {
    if (confirm(`Administrative delete: Remove "${project.name}" permanently?`)) {
      this.projectService.deleteProjectAdmin(project._id).subscribe({
        next: () => {
          this.projects = this.projects.filter((p) => p._id !== project._id);
          this.message = `Project "${project.name}" removed.`;
          setTimeout(() => (this.message = ''), 3000);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Failed to delete project.';
        },
      });
    }
  }
}
