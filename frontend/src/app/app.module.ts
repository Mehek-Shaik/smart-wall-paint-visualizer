import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { JwtInterceptor } from './core/interceptors/jwt.interceptor';

// Public Components
import { LandingComponent } from './pages/public/landing/landing.component';
import { LoginComponent } from './pages/public/login/login.component';
import { RegisterComponent } from './pages/public/register/register.component';

// User Components
import { DashboardComponent } from './pages/user/dashboard/dashboard.component';
import { UploadRoomComponent } from './pages/user/upload-room/upload-room.component';
import { VisualizerComponent } from './pages/user/visualizer/visualizer.component';
import { SavedDesignsComponent } from './pages/user/saved-designs/saved-designs.component';
import { ProjectDetailsComponent } from './pages/user/project-details/project-details.component';
import { ProfileComponent } from './pages/user/profile/profile.component';

// Admin Components
import { AdminLoginComponent } from './pages/admin/admin-login/admin-login.component';
import { AdminDashboardComponent } from './pages/admin/admin-dashboard/admin-dashboard.component';
import { ManageUsersComponent } from './pages/admin/manage-users/manage-users.component';
import { ManageColorsComponent } from './pages/admin/manage-colors/manage-colors.component';
import { ManagePatternsComponent } from './pages/admin/manage-patterns/manage-patterns.component';
import { ManageProjectsComponent } from './pages/admin/manage-projects/manage-projects.component';

@NgModule({
  declarations: [
    AppComponent,
    LandingComponent,
    LoginComponent,
    RegisterComponent,
    DashboardComponent,
    UploadRoomComponent,
    VisualizerComponent,
    SavedDesignsComponent,
    ProjectDetailsComponent,
    ProfileComponent,
    AdminLoginComponent,
    AdminDashboardComponent,
    ManageUsersComponent,
    ManageColorsComponent,
    ManagePatternsComponent,
    ManageProjectsComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: JwtInterceptor,
      multi: true,
    },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
