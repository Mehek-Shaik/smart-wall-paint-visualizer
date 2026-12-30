import { Component, OnInit } from '@angular/core';
import { PatternService } from '../../../core/services/pattern.service';
import { Pattern } from '../../../models/pattern.model';

@Component({
  selector: 'app-manage-patterns',
  templateUrl: './manage-patterns.component.html',
  styleUrls: ['./manage-patterns.component.scss'],
})
export class ManagePatternsComponent implements OnInit {
  patterns: Pattern[] = [];
  isLoading = true;
  message = '';
  errorMessage = '';

  // New Pattern Form
  newPatternName = '';
  newPatternImageUrl = '';
  newPatternStyle = 'Geometric';
  newPatternScale = 1.0;
  isCreating = false;
  showCreateModal = false;

  constructor(private patternService: PatternService) {}

  ngOnInit(): void {
    this.loadPatterns();
  }

  loadPatterns(): void {
    this.isLoading = true;
    this.patternService.getPatterns().subscribe({
      next: (data) => {
        this.patterns = data;
        this.isLoading = false;
      },
      error: () => (this.isLoading = false),
    });
  }

  createPattern(): void {
    if (!this.newPatternName.trim() || !this.newPatternImageUrl.trim()) {
      this.errorMessage = 'Pattern name and Image URL are required.';
      return;
    }

    this.isCreating = true;
    this.errorMessage = '';

    this.patternService
      .createPattern({
        name: this.newPatternName.trim(),
        imageUrl: this.newPatternImageUrl.trim(),
        style: this.newPatternStyle,
        repeat: 'repeat',
        scale: Number(this.newPatternScale) || 1.0,
      })
      .subscribe({
        next: (created) => {
          this.patterns.unshift(created);
          this.isCreating = false;
          this.showCreateModal = false;
          this.newPatternName = '';
          this.newPatternImageUrl = '';
          this.message = `Pattern "${created.name}" created successfully!`;
          setTimeout(() => (this.message = ''), 3000);
        },
        error: (err) => {
          this.isCreating = false;
          this.errorMessage = err.error?.message || 'Failed to add pattern.';
        },
      });
  }

  deletePattern(pattern: Pattern): void {
    if (confirm(`Delete wallpaper pattern "${pattern.name}"?`)) {
      this.patternService.deletePattern(pattern._id).subscribe({
        next: () => {
          this.patterns = this.patterns.filter((p) => p._id !== pattern._id);
          this.message = `Pattern "${pattern.name}" removed.`;
          setTimeout(() => (this.message = ''), 3000);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Failed to delete pattern.';
        },
      });
    }
  }
}
