import { Component, OnInit } from '@angular/core';
import { ProjectService } from '../../../core/services/project.service';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss'],
})
export class AdminDashboardComponent implements OnInit {
  stats = {
    totalUsers: 0,
    totalProjects: 0,
    totalColors: 0,
    totalPatterns: 0,
  };
  isLoading = true;

  constructor(private projectService: ProjectService) {}

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    this.isLoading = true;
    this.projectService.getAdminStats().subscribe({
      next: (data) => {
        this.stats = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading admin stats:', err);
        this.isLoading = false;
      },
    });
  }
}
