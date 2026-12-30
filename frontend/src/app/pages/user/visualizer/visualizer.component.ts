import { Component, ElementRef, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProjectService } from '../../../core/services/project.service';
import { ColorService } from '../../../core/services/color.service';
import { PatternService } from '../../../core/services/pattern.service';
import { UserService } from '../../../core/services/user.service';
import { Project, WallSelection, AppliedColor } from '../../../models/project.model';
import { Color } from '../../../models/color.model';
import { Pattern } from '../../../models/pattern.model';

@Component({
  selector: 'app-visualizer',
  templateUrl: './visualizer.component.html',
  styleUrls: ['./visualizer.component.scss'],
})
export class VisualizerComponent implements OnInit, AfterViewInit {
  @ViewChild('visualizerCanvas', { static: false }) canvasRef!: ElementRef<HTMLCanvasElement>;

  projectId: string | null = null;
  project: Project | null = null;

  // Visualizer State
  colors: Color[] = [];
  patterns: Pattern[] = [];
  favoriteColorNames: string[] = [];

  activeTool: 'wall-select' | 'paint-fill' | 'pan' = 'paint-fill';
  activeTab: 'colors' | 'patterns' | 'settings' = 'colors';

  selectedColor: Color | null = null;
  selectedPattern: Pattern | null = null;
  selectedFinish: string = 'Eggshell';

  // Canvas Settings
  opacity: number = 0.85;
  blendMode: 'multiply' | 'soft-light' | 'overlay' | 'source-over' = 'multiply';
  brightness: number = 100;
  contrast: number = 100;

  isComparingOriginal: boolean = false;
  isSaving: boolean = false;
  saveMessage: string = '';
  errorMessage: string = '';

  // Wall polygon definition state
  currentPolygonPoints: { x: number; y: number }[] = [];
  wallSelections: WallSelection[] = [];
  appliedColors: AppliedColor[] = [];

  private baseImage: HTMLImageElement | null = null;
  private canvasWidth = 900;
  private canvasHeight = 600;

  defaultRoomUrl = 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&auto=format&fit=crop&q=80';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private projectService: ProjectService,
    private colorService: ColorService,
    private patternService: PatternService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.projectId = this.route.snapshot.paramMap.get('id');
    this.loadPalettes();
    this.loadUserFavorites();

    if (this.projectId) {
      this.loadProject(this.projectId);
    } else {
      this.initDefaultProject();
    }
  }

  ngAfterViewInit(): void {
    this.initCanvas();
  }

  loadPalettes(): void {
    this.colorService.getColors().subscribe({
      next: (colors) => {
        this.colors = colors;
        if (colors.length > 0 && !this.selectedColor) {
          this.selectedColor = colors[0];
          this.selectedFinish = colors[0].finishOptions?.[0] || 'Eggshell';
        }
      },
      error: (err) => console.error('Failed to load colors:', err),
    });

    this.patternService.getPatterns().subscribe({
      next: (patterns) => {
        this.patterns = patterns;
      },
      error: (err) => console.error('Failed to load patterns:', err),
    });
  }

  loadUserFavorites(): void {
    this.userService.getProfile().subscribe({
      next: (profile) => {
        this.favoriteColorNames = profile.favoriteColors || [];
      },
    });
  }

  loadProject(id: string): void {
    this.projectService.getProjectById(id).subscribe({
      next: (p) => {
        this.project = p;
        this.wallSelections = p.wallSelections || [];
        this.appliedColors = p.appliedColors || [];
        if (p.settings) {
          this.opacity = p.settings.opacity ?? 0.85;
          this.blendMode = (p.settings.blendMode as any) ?? 'multiply';
          this.brightness = p.settings.brightness ?? 100;
          this.contrast = p.settings.contrast ?? 100;
        }
        this.loadBaseImage(p.originalImageUrl);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to load project details.';
        this.initDefaultProject();
      },
    });
  }

  initDefaultProject(): void {
    this.wallSelections = [
      {
        id: 'wall-main',
        name: 'Accent Wall Zone',
        points: [
          { x: 140, y: 150 },
          { x: 760, y: 140 },
          { x: 750, y: 480 },
          { x: 150, y: 500 },
        ],
        colorHex: '#2B6CB0',
        finish: 'Eggshell',
        opacity: 0.85,
      },
    ];

    this.appliedColors = [
      {
        wallId: 'wall-main',
        colorName: 'Ocean Breeze Blue',
        hex: '#2B6CB0',
        finish: 'Eggshell',
      },
    ];

    this.loadBaseImage(this.defaultRoomUrl);
  }

  loadBaseImage(url: string): void {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      this.baseImage = img;
      this.renderCanvas();
    };
    img.onerror = () => {
      console.warn('Could not load room image with CORS, using fallback drawing.');
      this.renderCanvas();
    };
    img.src = url;
  }

  initCanvas(): void {
    if (!this.canvasRef) return;
    const canvas = this.canvasRef.nativeElement;
    canvas.width = this.canvasWidth;
    canvas.height = this.canvasHeight;
    this.renderCanvas();
  }

  renderCanvas(): void {
    if (!this.canvasRef) return;
    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply brightness / contrast filters
    ctx.filter = `brightness(${this.brightness}%) contrast(${this.contrast}%)`;

    // 1. Draw original room photograph
    if (this.baseImage) {
      ctx.drawImage(this.baseImage, 0, 0, canvas.width, canvas.height);
    } else {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.filter = 'none';

    // If comparing original, stop here to show unpainted image
    if (this.isComparingOriginal) {
      this.drawWatermark(ctx, 'Original Unpainted View');
      return;
    }

    // 2. Render painted wall selections
    for (const wall of this.wallSelections) {
      if (wall.points && wall.points.length >= 3) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(wall.points[0].x, wall.points[0].y);
        for (let i = 1; i < wall.points.length; i++) {
          ctx.lineTo(wall.points[i].x, wall.points[i].y);
        }
        ctx.closePath();

        // Blend mode & paint pigment fill
        ctx.globalCompositeOperation = (this.blendMode as GlobalCompositeOperation) || 'multiply';
        ctx.globalAlpha = wall.opacity || this.opacity;
        ctx.fillStyle = wall.colorHex || this.selectedColor?.hex || '#2B6CB0';
        ctx.fill();

        // Architectural sheen / finish simulation
        if (wall.finish === 'Semi-Gloss' || this.selectedFinish === 'Semi-Gloss') {
          ctx.globalCompositeOperation = 'screen';
          ctx.globalAlpha = 0.15;
          ctx.fillStyle = '#ffffff';
          ctx.fill();
        } else if (wall.finish === 'Matte' || this.selectedFinish === 'Matte') {
          ctx.globalCompositeOperation = 'multiply';
          ctx.globalAlpha = 0.08;
          ctx.fillStyle = '#1e293b';
          ctx.fill();
        }

        ctx.restore();

        // Draw subtle outline if in wall-select tool
        if (this.activeTool === 'wall-select') {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(wall.points[0].x, wall.points[0].y);
          for (let i = 1; i < wall.points.length; i++) {
            ctx.lineTo(wall.points[i].x, wall.points[i].y);
          }
          ctx.closePath();
          ctx.strokeStyle = '#2563eb';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // 3. Render in-progress polygon definition
    if (this.currentPolygonPoints.length > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(this.currentPolygonPoints[0].x, this.currentPolygonPoints[0].y);
      for (let i = 1; i < this.currentPolygonPoints.length; i++) {
        ctx.lineTo(this.currentPolygonPoints[i].x, this.currentPolygonPoints[i].y);
      }
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Point dots
      for (const pt of this.currentPolygonPoints) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#ef4444';
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private drawWatermark(ctx: CanvasRenderingContext2D, text: string): void {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
    ctx.fillRect(16, 16, 200, 32);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 13px sans-serif';
    ctx.fillText(text, 28, 37);
    ctx.restore();
  }

  onCanvasClick(event: MouseEvent): void {
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = Math.round((event.clientX - rect.left) * scaleX);
    const y = Math.round((event.clientY - rect.top) * scaleY);

    if (this.activeTool === 'wall-select') {
      this.currentPolygonPoints.push({ x, y });
      this.renderCanvas();
    } else if (this.activeTool === 'paint-fill') {
      // Find clicked wall zone or apply to primary wall
      this.applyColorToWall(x, y);
    }
  }

  applyColorToWall(_x?: number, _y?: number): void {
    if (!this.selectedColor) return;

    if (this.wallSelections.length === 0) {
      // Default wall region if none exists
      this.wallSelections.push({
        id: `wall-${Date.now()}`,
        name: 'Selected Wall',
        points: [
          { x: 100, y: 120 },
          { x: 800, y: 120 },
          { x: 790, y: 500 },
          { x: 110, y: 520 },
        ],
        colorHex: this.selectedColor.hex,
        finish: this.selectedFinish,
        opacity: this.opacity,
      });
    } else {
      // Update existing wall
      this.wallSelections[0].colorHex = this.selectedColor.hex;
      this.wallSelections[0].finish = this.selectedFinish;
      this.wallSelections[0].opacity = this.opacity;
    }

    this.appliedColors = [
      {
        wallId: this.wallSelections[0].id,
        colorId: this.selectedColor._id,
        colorName: this.selectedColor.name,
        hex: this.selectedColor.hex,
        finish: this.selectedFinish,
      },
    ];

    this.renderCanvas();
  }

  finishPolygon(): void {
    if (this.currentPolygonPoints.length >= 3) {
      const newWall: WallSelection = {
        id: `wall-${Date.now()}`,
        name: `Wall Area ${this.wallSelections.length + 1}`,
        points: [...this.currentPolygonPoints],
        colorHex: this.selectedColor?.hex || '#2B6CB0',
        finish: this.selectedFinish,
        opacity: this.opacity,
      };
      this.wallSelections.push(newWall);
      this.currentPolygonPoints = [];
      this.activeTool = 'paint-fill';
      this.renderCanvas();
    }
  }

  resetPolygon(): void {
    this.currentPolygonPoints = [];
    this.renderCanvas();
  }

  clearAllWalls(): void {
    if (confirm('Clear all painted walls on this canvas?')) {
      this.wallSelections = [];
      this.appliedColors = [];
      this.currentPolygonPoints = [];
      this.renderCanvas();
    }
  }

  selectColorSwatch(color: Color): void {
    this.selectedColor = color;
    if (color.finishOptions && color.finishOptions.length > 0) {
      this.selectedFinish = color.finishOptions[0];
    }
    this.applyColorToWall();
  }

  toggleFavoriteColor(colorName: string): void {
    this.userService.toggleFavoriteColor(colorName).subscribe({
      next: (favs) => {
        this.favoriteColorNames = favs;
      },
    });
  }

  isFavorite(colorName: string): boolean {
    return this.favoriteColorNames.includes(colorName);
  }

  saveProject(): void {
    this.isSaving = true;
    this.saveMessage = '';

    const payload: Partial<Project> = {
      name: this.project?.name || 'Interior Wall Design',
      originalImageUrl: this.project?.originalImageUrl || this.defaultRoomUrl,
      wallSelections: this.wallSelections,
      appliedColors: this.appliedColors,
      appliedPatterns: [],
      settings: {
        brightness: this.brightness,
        contrast: this.contrast,
        opacity: this.opacity,
        blendMode: this.blendMode,
      },
    };

    if (this.project?._id) {
      this.projectService.updateProject(this.project._id, payload).subscribe({
        next: () => {
          this.isSaving = false;
          this.saveMessage = 'Design successfully saved to your MongoDB collection!';
          setTimeout(() => (this.saveMessage = ''), 3500);
        },
        error: (err) => {
          this.isSaving = false;
          this.errorMessage = err.error?.message || 'Failed to save project.';
        },
      });
    } else {
      this.projectService.createProject(payload).subscribe({
        next: (created) => {
          this.isSaving = false;
          this.project = created;
          this.router.navigate(['/visualizer', created._id]);
          this.saveMessage = 'Project created and saved to MongoDB!';
          setTimeout(() => (this.saveMessage = ''), 3500);
        },
        error: (err) => {
          this.isSaving = false;
          this.errorMessage = err.error?.message || 'Failed to save project.';
        },
      });
    }
  }

  downloadImage(): void {
    const canvas = this.canvasRef.nativeElement;
    const link = document.createElement('a');
    link.download = `${(this.project?.name || 'wall-visualization').replace(/\s+/g, '_')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }
}
