import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class AdminGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(_route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    if (this.authService.isAuthenticated() && this.authService.isAdmin()) {
      return true;
    }

    if (this.authService.isAuthenticated()) {
      // Authenticated but not an admin
      this.router.navigate(['/dashboard']);
    } else {
      // Unauthenticated, redirect to admin login
      this.router.navigate(['/admin/login'], { queryParams: { returnUrl: state.url } });
    }

    return false;
  }
}
