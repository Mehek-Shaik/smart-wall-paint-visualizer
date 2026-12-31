import { AppliedColor, AppliedPattern, Pattern, Project, WallPoint, WallSelection } from '../types';

/**
 * Pure ray-casting point-in-polygon test in canonical image coordinates.
 * Independent of canvas DPR, backing store scale, or active 2D context transform.
 */
export function isPointInPolygon(pt: WallPoint, points: WallPoint[]): boolean {
  if (!points || points.length < 3) return false;
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const xi = points[i].x;
    const yi = points[i].y;
    const xj = points[j].x;
    const yj = points[j].y;

    const intersect =
      yi > pt.y !== yj > pt.y &&
      pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi || 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Computes exact uniform fitted CSS dimensions for a canvas inside a container,
 * guaranteeing displayed aspect ratio === natural image aspect ratio on all screens.
 */
export function computeFittedCanvasSize(
  containerWidth: number,
  maxContainerHeight: number,
  imageWidth: number,
  imageHeight: number
): { width: number; height: number } {
  if (
    !Number.isFinite(containerWidth) ||
    !Number.isFinite(maxContainerHeight) ||
    !Number.isFinite(imageWidth) ||
    !Number.isFinite(imageHeight) ||
    containerWidth <= 0 ||
    maxContainerHeight <= 0 ||
    imageWidth <= 0 ||
    imageHeight <= 0
  ) {
    return { width: 0, height: 0 };
  }
  const scale = Math.min(containerWidth / imageWidth, maxContainerHeight / imageHeight);
  return {
    width: Math.max(1, Math.round(imageWidth * scale * 100) / 100),
    height: Math.max(1, Math.round(imageHeight * scale * 100) / 100),
  };
}

/**
 * Maps browser clientX/clientY coordinates directly into canonical original image space
 * [0, imageWidth] x [0, imageHeight], accounting for CSS scaling, transforms,
 * container scroll offsets, borders, and padding.
 */
export function clientToImageCoords(
  clientX: number,
  clientY: number,
  canvas: HTMLCanvasElement,
  imageWidth: number,
  imageHeight: number
): WallPoint | null {
  if (!canvas || imageWidth <= 0 || imageHeight <= 0) return null;
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;

  const style = window.getComputedStyle(canvas);
  const borderLeft = parseFloat(style.borderLeftWidth) || 0;
  const borderRight = parseFloat(style.borderRightWidth) || 0;
  const borderTop = parseFloat(style.borderTopWidth) || 0;
  const borderBottom = parseFloat(style.borderBottomWidth) || 0;
  const padLeft = parseFloat(style.paddingLeft) || 0;
  const padRight = parseFloat(style.paddingRight) || 0;
  const padTop = parseFloat(style.paddingTop) || 0;
  const padBottom = parseFloat(style.paddingBottom) || 0;

  // Account for any CSS transform scaling applied to the canvas or its ancestors
  const layoutWidth = canvas.offsetWidth || rect.width;
  const layoutHeight = canvas.offsetHeight || rect.height;
  const cssScaleX = layoutWidth > 0 ? rect.width / layoutWidth : 1;
  const cssScaleY = layoutHeight > 0 ? rect.height / layoutHeight : 1;

  const insetLeft = (borderLeft + padLeft) * cssScaleX;
  const insetTop = (borderTop + padTop) * cssScaleY;
  const contentWidth = rect.width - (borderLeft + borderRight + padLeft + padRight) * cssScaleX;
  const contentHeight = rect.height - (borderTop + borderBottom + padTop + padBottom) * cssScaleY;

  if (contentWidth <= 0 || contentHeight <= 0) return null;

  const x = ((clientX - (rect.left + insetLeft)) / contentWidth) * imageWidth;
  const y = ((clientY - (rect.top + insetTop)) / contentHeight) * imageHeight;

  return {
    x: Math.max(0, Math.min(imageWidth, x)),
    y: Math.max(0, Math.min(imageHeight, y)),
  };
}

/**
 * Normalizes opacity stored as either a decimal (0.0–1.0) or percentage (1–100) into 0.05–1.0.
 */
export function normalizeOpacity(raw: number | undefined | null, fallback = 0.7): number {
  if (raw === undefined || raw === null || !Number.isFinite(Number(raw))) {
    return fallback;
  }
  const num = Number(raw);
  const normalized = num > 1 ? num / 100 : num;
  return Math.max(0.05, Math.min(1, normalized));
}

/**
 * Returns the visual scale factor for a pattern, supporting both `scalingInfo.scale` and `scale`.
 */
export function getPatternScale(pat?: Pattern | null): number {
  const s = pat?.scalingInfo?.scale ?? pat?.scale ?? 1;
  return Number.isFinite(s) && s > 0 ? s : 1;
}

/**
 * Builds persisted appliedColors array from current wallSelections.
 */
export function buildAppliedColors(wallSelections: WallSelection[], fallbackFinish = 'Eggshell'): AppliedColor[] {
  return wallSelections
    .filter((w) => !!w.colorHex)
    .map((w) => ({
      wallId: w.id,
      colorName: w.colorName || 'Custom Paint',
      hex: w.colorHex!,
      finish: w.finish || fallbackFinish,
    }));
}

/**
 * Builds persisted appliedPatterns array from current wallSelections.
 */
export function buildAppliedPatterns(wallSelections: WallSelection[]): AppliedPattern[] {
  return wallSelections
    .filter((w) => !!w.patternName || !!w.patternUrl)
    .map((w) => ({
      wallId: w.id,
      patternId: w.patternId,
      patternName: w.patternName || 'Wallpaper Pattern',
      scale: w.patternScale || 1,
    }));
}

/**
 * Safely loads an image trying anonymous CORS first so canvas PNG export stays untainted.
 */
export function loadImageForCanvas(url: string, allowCorsFallback = false): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => {
      if (!allowCorsFallback) {
        reject(new Error(`Unable to load image with CORS permission: ${url}`));
        return;
      }
      const fallback = new Image();
      fallback.onload = () => resolve(fallback);
      fallback.onerror = () => reject(new Error(`Failed to load image: ${url}`));
      fallback.src = url;
    };
    img.src = url;
  });
}

/**
 * Creates a scaled repeating CanvasPattern for a wallpaper texture.
 */
function createScaledPattern(
  ctx: CanvasRenderingContext2D,
  patImg: HTMLImageElement,
  scale = 1
): CanvasPattern | null {
  const pattern = ctx.createPattern(patImg, 'repeat');
  if (pattern && typeof DOMMatrix !== 'undefined' && Number.isFinite(scale) && scale > 0 && scale !== 1) {
    try {
      pattern.setTransform(new DOMMatrix().scale(scale, scale));
    } catch {
      // Ignore environments without CanvasPattern.setTransform
    }
  }
  return pattern;
}

/**
 * Draws brush and eraser strokes into an alpha mask canvas (eraser uses destination-out).
 */
export function drawBrushMask(
  maskCtx: CanvasRenderingContext2D,
  strokes: NonNullable<WallSelection['brushStrokes']>
) {
  strokes.forEach((stroke) => {
    if (!stroke.points || stroke.points.length === 0) return;
    maskCtx.save();
    maskCtx.lineCap = 'round';
    maskCtx.lineJoin = 'round';
    maskCtx.lineWidth = stroke.size;
    maskCtx.globalCompositeOperation = stroke.isEraser ? 'destination-out' : 'source-over';
    maskCtx.strokeStyle = '#000000';
    maskCtx.fillStyle = '#000000';

    if (stroke.points.length === 1) {
      maskCtx.beginPath();
      maskCtx.arc(stroke.points[0].x, stroke.points[0].y, stroke.size / 2, 0, Math.PI * 2);
      maskCtx.fill();
    } else {
      maskCtx.beginPath();
      maskCtx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        maskCtx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      maskCtx.stroke();
    }
    maskCtx.restore();
  });
}

/**
 * Renders all wall selections strictly inside their polygon clips or brush offscreen masks.
 * All coordinates are interpreted in the canonical original image space [0, width] x [0, height].
 */
export function renderWallsToContext(
  targetCtx: CanvasRenderingContext2D,
  width: number,
  height: number,
  wallSelections: WallSelection[],
  options: {
    defaultOpacity: number;
    blendMode: GlobalCompositeOperation;
    patternCache: Map<string, HTMLImageElement>;
    showOutlines?: boolean;
    activeWallIndex?: number | null;
    editVertices?: boolean;
    /** Ratio of image pixels to rendered CSS pixels (imageWidth / displayWidth) for crisp handles. */
    displayScale?: number;
  }
) {
  const {
    defaultOpacity,
    blendMode,
    patternCache,
    showOutlines = false,
    activeWallIndex = null,
    editVertices = false,
    displayScale = Math.max(1, width / 900),
  } = options;

  wallSelections.forEach((wall, idx) => {
    const wallOpacity = normalizeOpacity(wall.opacity, defaultOpacity);

    if (wall.type === 'brush') {
      if (wall.brushStrokes && wall.brushStrokes.length > 0) {
        const offscreen = document.createElement('canvas');
        offscreen.width = width;
        offscreen.height = height;
        const offCtx = offscreen.getContext('2d');
        if (!offCtx) return;

        drawBrushMask(offCtx, wall.brushStrokes);

        offCtx.save();
        offCtx.globalCompositeOperation = 'source-in';

        if (wall.patternUrl && patternCache.has(wall.patternUrl)) {
          const patImg = patternCache.get(wall.patternUrl)!;
          const patPattern = createScaledPattern(offCtx, patImg, wall.patternScale || 1);
          if (patPattern) {
            offCtx.fillStyle = patPattern;
            offCtx.fillRect(0, 0, width, height);
          }
        } else if (wall.colorHex) {
          offCtx.fillStyle = wall.colorHex;
          offCtx.fillRect(0, 0, width, height);

          if (wall.finish === 'Semi-Gloss' || wall.finish === 'Satin') {
            offCtx.globalCompositeOperation = 'source-atop';
            offCtx.fillStyle = 'rgba(255, 255, 255, 0.18)';
            offCtx.fillRect(0, 0, width, height);
          } else if (wall.finish === 'Matte') {
            offCtx.globalCompositeOperation = 'source-atop';
            offCtx.fillStyle = 'rgba(15, 23, 42, 0.10)';
            offCtx.fillRect(0, 0, width, height);
          }
        }
        offCtx.restore();

        targetCtx.save();
        targetCtx.globalCompositeOperation = blendMode;
        targetCtx.globalAlpha = wallOpacity;
        targetCtx.drawImage(offscreen, 0, 0);
        targetCtx.restore();
      }
      return;
    }

    if (wall.points && wall.points.length >= 3) {
      targetCtx.save();
      targetCtx.beginPath();
      targetCtx.moveTo(wall.points[0].x, wall.points[0].y);
      for (let i = 1; i < wall.points.length; i++) {
        targetCtx.lineTo(wall.points[i].x, wall.points[i].y);
      }
      targetCtx.closePath();
      targetCtx.clip();

      targetCtx.globalCompositeOperation = blendMode;
      targetCtx.globalAlpha = wallOpacity;

      if (wall.patternUrl && patternCache.has(wall.patternUrl)) {
        const patImg = patternCache.get(wall.patternUrl)!;
        const patPattern = createScaledPattern(targetCtx, patImg, wall.patternScale || 1);
        if (patPattern) {
          targetCtx.fillStyle = patPattern;
          targetCtx.fillRect(0, 0, width, height);
        }
      } else if (wall.colorHex) {
        targetCtx.fillStyle = wall.colorHex;
        targetCtx.fillRect(0, 0, width, height);

        if (wall.finish === 'Semi-Gloss' || wall.finish === 'Satin') {
          targetCtx.globalCompositeOperation = 'overlay';
          targetCtx.globalAlpha = 0.16;
          targetCtx.fillStyle = '#FFFFFF';
          targetCtx.fillRect(0, 0, width, height);
        } else if (wall.finish === 'Matte') {
          targetCtx.globalCompositeOperation = 'soft-light';
          targetCtx.globalAlpha = 0.12;
          targetCtx.fillStyle = '#0F172A';
          targetCtx.fillRect(0, 0, width, height);
        }
      }
      targetCtx.restore();

      if (showOutlines && idx === activeWallIndex) {
        targetCtx.save();
        targetCtx.beginPath();
        targetCtx.moveTo(wall.points[0].x, wall.points[0].y);
        for (let i = 1; i < wall.points.length; i++) {
          targetCtx.lineTo(wall.points[i].x, wall.points[i].y);
        }
        targetCtx.closePath();
        targetCtx.strokeStyle = '#2563EB';
        targetCtx.lineWidth = Math.max(1.5, 2 * displayScale);
        targetCtx.setLineDash([6 * displayScale, 4 * displayScale]);
        targetCtx.stroke();

        if (editVertices) {
          wall.points.forEach((pt, ptIdx) => {
            targetCtx.fillStyle = ptIdx === 0 ? '#10B981' : '#2563EB';
            targetCtx.strokeStyle = '#FFFFFF';
            targetCtx.lineWidth = Math.max(1.5, 2 * displayScale);
            targetCtx.setLineDash([]);
            targetCtx.beginPath();
            targetCtx.arc(pt.x, pt.y, Math.max(4, 6.5 * displayScale), 0, Math.PI * 2);
            targetCtx.fill();
            targetCtx.stroke();
          });
        }
        targetCtx.restore();
      }
    }
  });
}

/**
 * Triggers a genuine PNG file download from a canvas element via Blob URL.
 */
export function downloadCanvasAsPng(canvas: HTMLCanvasElement, filename: string): Promise<void> {
  const safeName = filename.toLowerCase().replace(/[^a-z0-9-_]+/g, '-').replace(/^-+|-+$/g, '') || 'room-visualization';
  const finalName = safeName.endsWith('.png') ? safeName : `${safeName}.png`;

  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Could not encode PNG image. The room image may be blocked by cross-origin restrictions.'));
          return;
        }
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = finalName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
        resolve();
      }, 'image/png');
    } catch (err: any) {
      reject(new Error(err?.message || 'Unable to export PNG due to browser security restrictions on external images.'));
    }
  });
}

/**
 * Renders a saved project cleanly from its original image + wallSelections + settings and downloads as PNG.
 * Falls back to converting `processedImageUrl` to PNG if the original image cannot be rendered.
 */
export async function exportProjectAsPng(project: Project): Promise<void> {
  const filename = `${project.name || 'room-visualization'}-painted.png`;

  try {
    const baseImg = await loadImageForCanvas(project.originalImageUrl, false);
    const width = baseImg.naturalWidth || 1200;
    const height = baseImg.naturalHeight || 800;

    const patternCache = new Map<string, HTMLImageElement>();
    const uniquePatternUrls = Array.from(
      new Set(
        (project.wallSelections || [])
          .map((w) => w.patternUrl)
          .filter((url): url is string => !!url)
      )
    );

    await Promise.all(
      uniquePatternUrls.map(async (url) => {
        try {
          const pImg = await loadImageForCanvas(url, false);
          patternCache.set(url, pImg);
        } catch {
          // Skip unavailable pattern texture rather than aborting PNG export
        }
      })
    );

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context is unavailable.');

    const brightness = project.settings?.brightness ?? 100;
    const contrast = project.settings?.contrast ?? 100;
    const opacity = normalizeOpacity(project.settings?.opacity, 0.7);
    const blendMode = (project.settings?.blendMode || 'multiply') as GlobalCompositeOperation;

    ctx.save();
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
    ctx.drawImage(baseImg, 0, 0, width, height);
    ctx.restore();

    renderWallsToContext(ctx, width, height, project.wallSelections || [], {
      defaultOpacity: opacity,
      blendMode,
      patternCache,
      showOutlines: false,
    });

    await downloadCanvasAsPng(canvas, filename);
    return;
  } catch (primaryErr) {
    // Fallback: re-encode stored processedImageUrl (if any) into a true PNG blob
    if (project.processedImageUrl) {
      const snapImg = await loadImageForCanvas(project.processedImageUrl, false);
      const canvas = document.createElement('canvas');
      canvas.width = snapImg.naturalWidth || 1200;
      canvas.height = snapImg.naturalHeight || 800;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw primaryErr;
      ctx.drawImage(snapImg, 0, 0);
      await downloadCanvasAsPng(canvas, filename);
      return;
    }
    throw primaryErr;
  }
}

/**
 * Checks whether a canvas point hits a brushed wall after accounting for eraser strokes.
 */
export function isPointInBrushWall(
  wall: WallSelection,
  pt: { x: number; y: number },
  canvasWidth: number,
  canvasHeight: number
): boolean {
  if (!wall.brushStrokes || wall.brushStrokes.length === 0) return false;
  // Fast bounding check first
  const pad = Math.max(...wall.brushStrokes.map((s) => s.size || 20));
  let hitBounds = false;
  for (const stroke of wall.brushStrokes) {
    if (stroke.isEraser) continue;
    for (const sp of stroke.points) {
      if (Math.abs(pt.x - sp.x) <= pad && Math.abs(pt.y - sp.y) <= pad) {
        hitBounds = true;
        break;
      }
    }
    if (hitBounds) break;
  }
  if (!hitBounds) return false;

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = canvasWidth;
  maskCanvas.height = canvasHeight;
  const ctx = maskCanvas.getContext('2d');
  if (!ctx) return false;
  drawBrushMask(ctx, wall.brushStrokes);
  const px = Math.max(0, Math.min(canvasWidth - 1, Math.round(pt.x)));
  const py = Math.max(0, Math.min(canvasHeight - 1, Math.round(pt.y)));
  const alpha = ctx.getImageData(px, py, 1, 1).data[3];
  return alpha > 20;
}
