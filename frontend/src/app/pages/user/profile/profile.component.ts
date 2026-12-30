import { Component, OnInit } from '@angular/core';
import { UserService } from '../../../core/services/user.service';
import { ColorService } from '../../../core/services/color.service';
import { PatternService } from '../../../core/services/pattern.service';
import { User } from '../../../models/user.model';
import { Color } from '../../../models/color.model';
import { Pattern } from '../../../models/pattern.model';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  name = '';
  email = '';
  newPassword = '';

  favoriteColors: Color[] = [];
  favoritePatterns: Pattern[] = [];

  isLoading = true;
  isSaving = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private userService: UserService,
    private colorService: ColorService,
    private patternService: PatternService
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.isLoading = true;
    this.userService.getProfile().subscribe({
      next: (u) => {
        this.user = u;
        this.name = u.name;
        this.email = u.email;
        this.loadFavorites(u);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Failed to load profile.';
      },
    });
  }

  loadFavorites(user: User): void {
    const favColorNames = user.favoriteColors || [];
    const favPatternIds = user.favoritePatterns || [];

    this.colorService.getColors().subscribe({
      next: (colors) => {
        this.favoriteColors = colors.filter(
          (c) => favColorNames.includes(c.name) || favColorNames.includes(c._id)
        );
      },
    });

    this.patternService.getPatterns().subscribe({
      next: (patterns) => {
        this.favoritePatterns = patterns.filter(
          (p) => favPatternIds.includes(p._id) || favPatternIds.includes(p.name)
        );
        this.isLoading = false;
      },
      error: () => (this.isLoading = false),
    });
  }

  onSaveProfile(): void {
    this.isSaving = true;
    this.successMessage = '';
    this.errorMessage = '';

    const payload: { name: string; password?: string } = { name: this.name };
    if (this.newPassword.trim()) {
      if (this.newPassword.length < 6) {
        this.errorMessage = 'New password must be at least 6 characters.';
        this.isSaving = false;
        return;
      }
      payload.password = this.newPassword;
    }

    this.userService.updateProfile(payload).subscribe({
      next: (updated) => {
        this.isSaving = false;
        this.user = updated;
        this.newPassword = '';
        this.successMessage = 'Profile updated successfully!';
        setTimeout(() => (this.successMessage = ''), 3500);
      },
      error: (err) => {
        this.isSaving = false;
        this.errorMessage = err.error?.message || 'Failed to update profile.';
      },
    });
  }

  removeFavoriteColor(colorName: string): void {
    this.userService.toggleFavoriteColor(colorName).subscribe({
      next: () => {
        this.favoriteColors = this.favoriteColors.filter((c) => c.name !== colorName);
      },
    });
  }

  removeFavoritePattern(patternId: string): void {
    this.userService.toggleFavoritePattern(patternId).subscribe({
      next: () => {
        this.favoritePatterns = this.favoritePatterns.filter((p) => p._id !== patternId);
      },
    });
  }
}
