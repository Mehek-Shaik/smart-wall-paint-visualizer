import { Component, OnInit } from '@angular/core';
import { ColorService } from '../../../core/services/color.service';
import { Color } from '../../../models/color.model';

@Component({
  selector: 'app-manage-colors',
  templateUrl: './manage-colors.component.html',
  styleUrls: ['./manage-colors.component.scss'],
})
export class ManageColorsComponent implements OnInit {
  colors: Color[] = [];
  isLoading = true;
  message = '';
  errorMessage = '';

  // New Color Form
  newColorName = '';
  newColorHex = '#3B82F6';
  newColorCategory = 'Cool Tones';
  newColorFinish = 'Matte, Eggshell, Satin, Semi-Gloss';
  isCreating = false;
  showCreateModal = false;

  constructor(private colorService: ColorService) {}

  ngOnInit(): void {
    this.loadColors();
  }

  loadColors(): void {
    this.isLoading = true;
    this.colorService.getColors().subscribe({
      next: (data) => {
        this.colors = data;
        this.isLoading = false;
      },
      error: () => (this.isLoading = false),
    });
  }

  createColor(): void {
    if (!this.newColorName.trim() || !this.newColorHex.trim()) {
      this.errorMessage = 'Color name and HEX code are required.';
      return;
    }

    // Convert hex to rgb
    const hex = this.newColorHex.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16) || 0;
    const g = parseInt(hex.substring(2, 4), 16) || 0;
    const b = parseInt(hex.substring(4, 6), 16) || 0;

    const finishOptions = this.newColorFinish
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    this.isCreating = true;
    this.errorMessage = '';

    this.colorService
      .createColor({
        name: this.newColorName.trim(),
        hex: this.newColorHex.trim(),
        rgb: `${r}, ${g}, ${b}`,
        category: this.newColorCategory,
        finishOptions: finishOptions.length > 0 ? finishOptions : ['Matte', 'Eggshell', 'Satin', 'Semi-Gloss'],
      })
      .subscribe({
        next: (created) => {
          this.colors.unshift(created);
          this.isCreating = false;
          this.showCreateModal = false;
          this.newColorName = '';
          this.message = `Color "${created.name}" created successfully!`;
          setTimeout(() => (this.message = ''), 3000);
        },
        error: (err) => {
          this.isCreating = false;
          this.errorMessage = err.error?.message || 'Failed to add color.';
        },
      });
  }

  deleteColor(color: Color): void {
    if (confirm(`Delete paint color "${color.name}"?`)) {
      this.colorService.deleteColor(color._id).subscribe({
        next: () => {
          this.colors = this.colors.filter((c) => c._id !== color._id);
          this.message = `Color "${color.name}" removed.`;
          setTimeout(() => (this.message = ''), 3000);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Failed to delete color.';
        },
      });
    }
  }
}
