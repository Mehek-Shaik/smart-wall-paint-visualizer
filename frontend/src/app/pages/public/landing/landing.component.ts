import { Component, OnInit } from '@angular/core';
import { ColorService } from '../../../core/services/color.service';
import { PatternService } from '../../../core/services/pattern.service';
import { Color } from '../../../models/color.model';
import { Pattern } from '../../../models/pattern.model';

@Component({
  selector: 'app-landing',
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.scss'],
})
export class LandingComponent implements OnInit {
  colors: Color[] = [];
  patterns: Pattern[] = [];
  selectedColorHex = '#2B6CB0';
  selectedColorName = 'Ocean Breeze Blue';
  selectedFinish = 'Eggshell';

  constructor(
    private colorService: ColorService,
    private patternService: PatternService
  ) {}

  ngOnInit(): void {
    this.loadFeaturedAssets();
  }

  loadFeaturedAssets(): void {
    this.colorService.getColors().subscribe({
      next: (data) => {
        this.colors = data.slice(0, 8);
      },
      error: (err) => console.error('Failed to load colors:', err),
    });

    this.patternService.getPatterns().subscribe({
      next: (data) => {
        this.patterns = data.slice(0, 5);
      },
      error: (err) => console.error('Failed to load patterns:', err),
    });
  }

  selectColor(color: Color): void {
    this.selectedColorHex = color.hex;
    this.selectedColorName = color.name;
    if (color.finishOptions && color.finishOptions.length > 0) {
      this.selectedFinish = color.finishOptions[0];
    }
  }
}
