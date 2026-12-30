import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ProjectService } from '../../../core/services/project.service';

@Component({
  selector: 'app-upload-room',
  templateUrl: './upload-room.component.html',
  styleUrls: ['./upload-room.component.scss'],
})
export class UploadRoomComponent {
  projectName = '';
  selectedFile: File | null = null;
  previewUrl: string | null = null;
  errorMessage = '';
  isUploading = false;

  // Preset interior photography options for rapid testing
  presetRooms = [
    {
      name: 'Sunlit Living Room',
      url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&auto=format&fit=crop&q=80',
    },
    {
      name: 'Contemporary Master Bedroom',
      url: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=1200&auto=format&fit=crop&q=80',
    },
    {
      name: 'Minimalist Dining & Accent Wall',
      url: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=1200&auto=format&fit=crop&q=80',
    },
    {
      name: 'Modern Open-Plan Studio',
      url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1200&auto=format&fit=crop&q=80',
    },
  ];

  constructor(private projectService: ProjectService, private router: Router) {}

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.validateAndSetFile(file);
    }
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer && event.dataTransfer.files.length > 0) {
      this.validateAndSetFile(event.dataTransfer.files[0]);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  validateAndSetFile(file: File): void {
    this.errorMessage = '';
    const validExtensions = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!validExtensions.includes(file.type)) {
      this.errorMessage = 'Invalid file format. Please upload a JPG, JPEG, or PNG photograph.';
      return;
    }

    const maxSize = 10 * 1024 * 1024; // 10 MB
    if (file.size > maxSize) {
      this.errorMessage = 'File exceeds the maximum allowed size of 10MB.';
      return;
    }

    this.selectedFile = file;

    // Create client-side preview
    const reader = new FileReader();
    reader.onload = () => {
      this.previewUrl = reader.result as string;
    };
    reader.readAsDataURL(file);

    if (!this.projectName) {
      this.projectName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
    }
  }

  selectPreset(preset: { name: string; url: string }): void {
    this.selectedFile = null;
    this.previewUrl = preset.url;
    if (!this.projectName) {
      this.projectName = preset.name;
    }
  }

  createProject(): void {
    if (!this.previewUrl) {
      this.errorMessage = 'Please select or upload a room photograph first.';
      return;
    }

    const title = this.projectName.trim() || 'My Wall Visualization Project';
    this.isUploading = true;
    this.errorMessage = '';

    if (this.selectedFile) {
      // Upload file to storage abstraction
      this.projectService.uploadRoomImage(this.selectedFile).subscribe({
        next: (uploadRes) => {
          this.saveProjectToDatabase(title, uploadRes.imageUrl);
        },
        error: (err) => {
          this.isUploading = false;
          this.errorMessage = err.error?.message || 'Failed to upload image. Please try again.';
        },
      });
    } else {
      // Use preset URL directly
      this.saveProjectToDatabase(title, this.previewUrl);
    }
  }

  private saveProjectToDatabase(name: string, imageUrl: string): void {
    this.projectService
      .createProject({
        name,
        originalImageUrl: imageUrl,
        wallSelections: [],
        appliedColors: [],
        appliedPatterns: [],
        settings: {
          brightness: 100,
          contrast: 100,
          opacity: 0.85,
          blendMode: 'multiply',
        },
      })
      .subscribe({
        next: (created) => {
          this.isUploading = false;
          this.router.navigate(['/visualizer', created._id]);
        },
        error: (err) => {
          this.isUploading = false;
          this.errorMessage = err.error?.message || 'Failed to create project in database.';
        },
      });
  }
}
