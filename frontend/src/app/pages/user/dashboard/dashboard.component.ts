import { Component, OnInit } from '@angular/core';
import { ProjectService } from '../../../core/services/project.service';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { ColorService } from '../../../core/services/color.service';
import { Project } from '../../../models/project.model';
import { Color } from '../../../models/color.model';
import { User } from '../../../models/user.model';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  projects: Project[] = [];
  favoriteColors: Color[] = [];
  isLoading = true;

  constructor(
    public authService: AuthService,
    private projectService: ProjectService,
    private userService: UserService,
    private colorService: ColorService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUserValue;
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.isLoading = true;

    this.projectService.getProjects().subscribe({
      next: (projects) => {
        this.projects = projects;
        this.loadFavorites();
      },
      error: (err) => {
        console.error('Error loading projects:', err);
        this.isLoading = false;
      },
    });
  }

  loadFavorites(): void {
    this.userService.getProfile().subscribe({
      next: (profile) => {
        this.currentUser = profile;
        const favNames = profile.favoriteColors || [];
        this.colorService.getColors().subscribe({
          next: (allColors) => {
            this.favoriteColors = allColors.filter(
              (c) => favNames.includes(c.name) || favNames.includes(c._id)
            );
            this.isLoading = false;
          },
          error: () => (this.isLoading = false),
        });
      },
      error: () => (this.isLoading = false),
    });
  }

  deleteProject(id: string, event: Event): void {
    event.stopPropagation();
    if (confirm('Are you sure you want to remove this project?')) {
      this.projectService.deleteProject(id).subscribe({
        next: () => {
          this.projects = this.projects.filter((p) => p._id !== id);
        },
      });
    }
  }
}
