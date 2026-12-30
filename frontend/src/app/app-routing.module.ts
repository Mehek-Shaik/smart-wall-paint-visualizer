import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { AdminGuard } from './core/guards/admin.guard';

// Public Pages
import { LandingComponent } from './pages/public/landing/landing.component';
import { LoginComponent } from './pages/public/login/login.component';
import { RegisterComponent } from './pages/public/register/register.component';

// User Pages
import { DashboardComponent } from './pages/user/dashboard/dashboard.component';
import { UploadRoomComponent } from './pages/user/upload-room/upload-room.component';
import { VisualizerComponent } from './pages/user/visualizer/visualizer.component';
import { SavedDesignsComponent } from './pages/user/saved-designs/saved-designs.component';
import { ProjectDetailsComponent } from './pages/user/project-details/project-details.component';
import { ProfileComponent } from './pages/user/profile/profile.component';

// Admin Pages
import { AdminLoginComponent } from './pages/admin/admin-login/admin-login.component';
import { AdminDashboardComponent } from './pages/admin/admin-dashboard/admin-dashboard.component';
import { ManageUsersComponent } from './pages/admin/manage-users/manage-users.component';
import { ManageColorsComponent } from './pages/admin/manage-colors/manage-colors.component';
import { ManagePatternsComponent } from './pages/admin/manage-patterns/manage-patterns.component';
import { ManageProjectsComponent } from './pages/admin/manage-projects/manage-projects.component';

export const routes: Routes = [
  // Public Routes
  { path: '', component: LandingComponent, pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  // User Protected Routes
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'upload-room', component: UploadRoomComponent, canActivate: [AuthGuard] },
  { path: 'visualizer', component: VisualizerComponent, canActivate: [AuthGuard] },
  { path: 'visualizer/:id', component: VisualizerComponent, canActivate: [AuthGuard] },
  { path: 'saved-designs', component: SavedDesignsComponent, canActivate: [AuthGuard] },
  { path: 'projects/:id', component: ProjectDetailsComponent, canActivate: [AuthGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [AuthGuard] },

  // Admin Routes
  { path: 'admin/login', component: AdminLoginComponent },
  { path: 'admin/dashboard', component: AdminDashboardComponent, canActivate: [AdminGuard] },
  { path: 'admin/users', component: ManageUsersComponent, canActivate: [AdminGuard] },
  { path: 'admin/colors', component: ManageColorsComponent, canActivate: [AdminGuard] },
  { path: 'admin/patterns', component: ManagePatternsComponent, canActivate: [AdminGuard] },
  { path: 'admin/projects', component: ManageProjectsComponent, canActivate: [AdminGuard] },

  // Fallback
  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
