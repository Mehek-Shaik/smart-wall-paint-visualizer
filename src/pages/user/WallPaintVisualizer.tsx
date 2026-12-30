import React, { useEffect, useRef, useState, useCallback } from 'react';
import { api, authStorage } from '../../services/api';
import { Color, Pattern, Project, User, WallSelection, WallPoint, BrushStroke } from '../../types';
import {
  buildAppliedColors,
  buildAppliedPatterns,
  downloadCanvasAsPng,
  drawBrushMask,
  getPatternScale,
  isPointInBrushWall,
  normalizeOpacity,
  renderWallsToContext,
} from '../../utils/canvasRenderer';
import {
  Paintbrush,
  Save,
  RotateCcw,
  Download,
  Undo2,
  Redo2,
  Square,
  Brush,
  Eraser,
  Heart,
  Upload,
  AlertCircle,
  X,
  Search,
  Move,
  ArrowLeftRight,
  Trash2,
  CheckCircle2,
  Pencil,
  Check,
  CopyPlus,
  Plus,
  Loader2,
} from 'lucide-react';

interface WallPaintVisualizerProps {
  projectId?: string;
  onUserUpdated?: (user: User) => void;
  navigate: (route: string, param?: string) => void;
}

export const WallPaintVisualizer: React.FC<WallPaintVisualizerProps> = ({
  projectId,
  onUserUpdated,
  navigate,
}) => {
  // Data State
  const [project, setProject] = useState<Project | null>(null);
  const [colors, setColors] = useState<Color[]>([]);
  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [favoriteColorIds, setFavoriteColorIds] = useState<string[]>([]);
  const [favoritePatternIds, setFavoritePatternIds] = useState<string[]>([]);

  // Selection & Mode State
  const [selectionMode, setSelectionMode] = useState<'polygon' | 'brush' | 'edit_points' | 'view'>('polygon');
  const [isDrawingPolygon, setIsDrawingPolygon] = useState(false);
  const [currentPolygonPoints, setCurrentPolygonPoints] = useState<WallPoint[]>([]);

  // Brush State
  const [isPaintingBrush, setIsPaintingBrush] = useState(false);
  const [brushMode, setBrushMode] = useState<'paint' | 'eraser'>('paint');
  const [brushSize, setBrushSize] = useState<number>(35);
  const [editingBrushWallIndex, setEditingBrushWallIndex] = useState<number | null>(null);
  const [currentBrushStrokes, setCurrentBrushStrokes] = useState<BrushStroke[]>([]);
  const [activeStrokePoints, setActiveStrokePoints] = useState<WallPoint[]>([]);
  const [hoverPoint, setHoverPoint] = useState<WallPoint | null>(null);

  // Wall Selections & Multi-Wall Manager
  const [wallSelections, setWallSelections] = useState<WallSelection[]>([]);
  const [activeWallIndex, setActiveWallIndex] = useState<number | null>(null);
  const [draggingVertexIndex, setDraggingVertexIndex] = useState<number | null>(null);
  const [renamingWallIndex, setRenamingWallIndex] = useState<number | null>(null);
  const [wallNameDraft, setWallNameDraft] = useState('');

  // Undo / Redo History Stack
  const [history, setHistory] = useState<WallSelection[][]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  // Optical & Visualizer Settings
  const [opacity, setOpacity] = useState(0.70);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [blendMode, setBlendMode] = useState<GlobalCompositeOperation>('multiply');

  // Before / After & Comparison Mode
  const [viewMode, setViewMode] = useState<'after' | 'before' | 'split'>('after');
  const [splitPosition, setSplitPosition] = useState(0.5); // 0.0 to 1.0
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);

  // Palette & Sidebar State
  const [activeTab, setActiveTab] = useState<'colors' | 'patterns' | 'tuning' | 'walls'>('colors');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [colorSearchQuery, setColorSearchQuery] = useState('');
  const [patternSearchQuery, setPatternSearchQuery] = useState('');
  const [selectedColor, setSelectedColor] = useState<Color | null>(null);
  const [selectedPattern, setSelectedPattern] = useState<Pattern | null>(null);
  const [selectedFinish, setSelectedFinish] = useState('Eggshell');

  // Project Management UI State
  const [isRenamingProject, setIsRenamingProject] = useState(false);
  const [projectNameDraft, setProjectNameDraft] = useState('');
  const [showSaveAsModal, setShowSaveAsModal] = useState(false);
  const [saveAsName, setSaveAsName] = useState('');
  const [showResetModal, setShowResetModal] = useState(false);

  // Status & Notifications
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showNoWallWarning, setShowNoWallWarning] = useState(false);

  // Refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const patternImageCache = useRef<Map<string, HTMLImageElement>>(new Map());
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const wallSelectionsRef = useRef<WallSelection[]>([]);
  const historyRef = useRef<WallSelection[][]>([]);
  const historyIndexRef = useRef<number>(-1);
  const activeWallIndexRef = useRef<number | null>(null);
  const statusTimerRef = useRef<number | null>(null);

  useEffect(() => {
    wallSelectionsRef.current = wallSelections;
  }, [wallSelections]);

  useEffect(() => {
    historyRef.current = history;
  }, [history]);

  useEffect(() => {
    historyIndexRef.current = historyIndex;
  }, [historyIndex]);

  useEffect(() => {
    activeWallIndexRef.current = activeWallIndex;
  }, [activeWallIndex]);

  const showStatus = useCallback((msg: string) => {
    setErrorMessage('');
    setStatusMessage(msg);
    if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
    statusTimerRef.current = window.setTimeout(() => setStatusMessage(''), 4000);
  }, []);

  const showError = useCallback((msg: string) => {
    setStatusMessage('');
    setErrorMessage(msg);
  }, []);

  // Record History State for Undo / Redo (ref-safe to prevent stale closures)
  const commitToHistory = useCallback((newWalls: WallSelection[]) => {
    const clone: WallSelection[] = JSON.parse(JSON.stringify(newWalls));
    const currentIdx = historyIndexRef.current;
    const base = historyRef.current.slice(0, currentIdx + 1);
    base.push(clone);
    if (base.length > 30) {
      base.shift();
    }
    const nextIdx = base.length - 1;
    historyRef.current = base;
    historyIndexRef.current = nextIdx;
    setHistory(base);
    setHistoryIndex(nextIdx);
  }, []);

  // Load Initial Resources (Colors, Patterns, User Profile, Project)
  const initializeStudio = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const [loadedColors, loadedPatterns, userProfile] = await Promise.all([
        api.getColors(),
        api.getPatterns(),
        api.getProfile().catch(() => null),
      ]);

      setColors(loadedColors);
      setPatterns(loadedPatterns);

      if (userProfile) {
        setFavoriteColorIds(userProfile.favoriteColors || []);
        setFavoritePatternIds(userProfile.favoritePatterns || []);
        const token = authStorage.getToken();
        if (token) {
          authStorage.setSession(token, userProfile);
          onUserUpdated?.(userProfile);
        }
      }

      if (loadedColors.length > 0) {
        setSelectedColor(loadedColors[0]);
        if (loadedColors[0].finishOptions?.length) {
          setSelectedFinish(loadedColors[0].finishOptions[0]);
        }
      }

      const applyLoadedProject = (loadedProj: Project) => {
        setProject(loadedProj);
        setProjectNameDraft(loadedProj.name || '');

        const normalizedWalls: WallSelection[] = (loadedProj.wallSelections || []).map((w) => ({
          ...w,
          opacity: w.opacity !== undefined ? normalizeOpacity(w.opacity, 0.7) : undefined,
        }));

        setWallSelections(normalizedWalls);
        if (normalizedWalls.length > 0) {
          setActiveWallIndex(0);
          if (normalizedWalls[0].colorHex) {
            const matched = loadedColors.find(
              (c) => c.hex.toLowerCase() === normalizedWalls[0].colorHex?.toLowerCase()
            );
            if (matched) setSelectedColor(matched);
          }
          if (normalizedWalls[0].finish) {
            setSelectedFinish(normalizedWalls[0].finish);
          }
          if (normalizedWalls[0].opacity !== undefined) {
            setOpacity(normalizedWalls[0].opacity);
          }
          if (normalizedWalls[0].patternUrl || normalizedWalls[0].patternName) {
            const matchedPat = loadedPatterns.find(
              (p) => p._id === normalizedWalls[0].patternId || p.name === normalizedWalls[0].patternName
            );
            if (matchedPat) setSelectedPattern(matchedPat);
          }
        } else {
          setActiveWallIndex(null);
        }

        if (loadedProj.settings) {
          const op = normalizeOpacity(loadedProj.settings.opacity, 0.7);
          if (!normalizedWalls.length || normalizedWalls[0].opacity === undefined) {
            setOpacity(op);
          }
          setBrightness(loadedProj.settings.brightness ?? 100);
          setContrast(loadedProj.settings.contrast ?? 100);
          if (loadedProj.settings.blendMode) {
            setBlendMode(loadedProj.settings.blendMode as GlobalCompositeOperation);
          }
        }

        const initialHistory = [JSON.parse(JSON.stringify(normalizedWalls))];
        historyRef.current = initialHistory;
        historyIndexRef.current = 0;
        wallSelectionsRef.current = normalizedWalls;
        setHistory(initialHistory);
        setHistoryIndex(0);
      };

      if (projectId) {
        const loadedProj = await api.getProjectById(projectId);
        applyLoadedProject(loadedProj);
      } else {
        const userProjects = await api.getProjects();
        if (userProjects.length > 0) {
          applyLoadedProject(userProjects[0]);
        } else {
          const demoProj = await api.createProject({
            name: 'Living Room Color Studio',
            originalImageUrl:
              'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&auto=format&fit=crop&q=80',
            wallSelections: [
              {
                id: `wall-${Date.now()}`,
                name: 'Feature Accent Wall',
                type: 'polygon',
                points: [
                  { x: 120, y: 70 },
                  { x: 640, y: 65 },
                  { x: 630, y: 490 },
                  { x: 130, y: 500 },
                ],
                colorHex: '#2B6CB0',
                colorName: 'Ocean Breeze Blue',
                finish: 'Eggshell',
                opacity: 0.70,
              },
            ],
            appliedColors: [
              {
                wallId: 'demo-wall-1',
                colorName: 'Ocean Breeze Blue',
                hex: '#2B6CB0',
                finish: 'Eggshell',
              },
            ],
            appliedPatterns: [],
            settings: {
              brightness: 100,
              contrast: 100,
              opacity: 70,
              blendMode: 'multiply',
            },
          });
          applyLoadedProject(demoProj);
        }
      }
    } catch (err: any) {
      console.error('Initialization error in visualizer:', err);
      setLoadError(err?.message || 'Failed to load visualizer project and palette data.');
    } finally {
      setIsLoading(false);
    }
  }, [projectId, onUserUpdated]);

  useEffect(() => {
    initializeStudio();
  }, [initializeStudio]);

  // Preload and cache room image with CORS retry fallback
  useEffect(() => {
    if (!project?.originalImageUrl) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageRef.current = img;
      renderCanvas();
    };
    img.onerror = () => {
      const fallback = new Image();
      fallback.onload = () => {
        imageRef.current = fallback;
        renderCanvas();
      };
      fallback.src = project.originalImageUrl;
    };
    img.src = project.originalImageUrl;
  }, [project?.originalImageUrl]);

  // Preload Wallpaper Pattern Textures (from library and existing project walls)
  useEffect(() => {
    const urlsToCache: string[] = [];
    patterns.forEach((pat) => urlsToCache.push(pat.imageUrl));
    wallSelections.forEach((w) => {
      if (w.patternUrl && !urlsToCache.includes(w.patternUrl)) {
        urlsToCache.push(w.patternUrl);
      }
    });

    urlsToCache.forEach((url) => {
      if (!patternImageCache.current.has(url)) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          patternImageCache.current.set(url, img);
          renderCanvas();
        };
        img.onerror = () => {
          const fallback = new Image();
          fallback.onload = () => {
            patternImageCache.current.set(url, fallback);
            renderCanvas();
          };
          fallback.src = url;
        };
        img.src = url;
      }
    });
  }, [patterns, wallSelections]);

  // Coordinate Conversion Helper: Client mouse/touch to Canvas internal resolution
  const getCanvasCoordinates = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ): WallPoint | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;

    let clientX = 0;
    let clientY = 0;
    if ('touches' in e) {
      if (e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else if ('changedTouches' in e && e.changedTouches.length > 0) {
        clientX = e.changedTouches[0].clientX;
        clientY = e.changedTouches[0].clientY;
      } else {
        return null;
      }
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: Math.max(0, Math.min(canvas.width, (clientX - rect.left) * scaleX)),
      y: Math.max(0, Math.min(canvas.height, (clientY - rect.top) * scaleY)),
    };
  };

  // Helper to render all paint layers onto any target 2D context
  // Critical constraint: A selected colour must NOT appear outside the selected wall
  const renderPaintLayer = useCallback(
    (targetCtx: CanvasRenderingContext2D, showOutlines: boolean, skipWallIndex: number | null = null) => {
      const img = imageRef.current;
      if (!img) return;
      const width = img.naturalWidth || 1200;
      const height = img.naturalHeight || 800;

      const wallsToDraw =
        skipWallIndex !== null
          ? wallSelections.filter((_, idx) => idx !== skipWallIndex)
          : wallSelections;

      const adjustedActive =
        skipWallIndex !== null && activeWallIndex !== null
          ? activeWallIndex === skipWallIndex
            ? null
            : activeWallIndex > skipWallIndex
            ? activeWallIndex - 1
            : activeWallIndex
          : activeWallIndex;

      renderWallsToContext(targetCtx, width, height, wallsToDraw, {
        defaultOpacity: opacity,
        blendMode,
        patternCache: patternImageCache.current,
        showOutlines,
        activeWallIndex: adjustedActive,
        editVertices: selectionMode === 'edit_points',
      });
    },
    [opacity, blendMode, wallSelections, activeWallIndex, selectionMode]
  );

  // Generates a pristine offscreen canvas for PNG download and saved project snapshots
  // Free of UI handles, split divider bars, text banners, or draft lines
  const getCleanVisualizationCanvas = useCallback((): HTMLCanvasElement | null => {
    const img = imageRef.current;
    if (!img) return null;
    const width = img.naturalWidth || 1200;
    const height = img.naturalHeight || 800;

    const offscreen = document.createElement('canvas');
    offscreen.width = width;
    offscreen.height = height;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return null;

    // 1. Draw base photo with user brightness and contrast
    ctx.save();
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
    ctx.drawImage(img, 0, 0, width, height);
    ctx.restore();

    // 2. Render all wall paint without UI handles/outlines
    renderPaintLayer(ctx, false);
    return offscreen;
  }, [brightness, contrast, renderPaintLayer]);

  // Main Canvas Rendering Engine
  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = img.naturalWidth || 1200;
    const height = img.naturalHeight || 800;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // 1. Draw Base Image Layer with Optical Filters
    ctx.save();
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
    ctx.drawImage(img, 0, 0, width, height);
    ctx.restore();

    // In 'before' mode: Show original unpainted photo
    if (viewMode === 'before') {
      return;
    }

    // 2. Render Based on View Mode (After vs Split Slider)
    if (viewMode === 'split') {
      const splitX = Math.round(width * splitPosition);

      // Create an offscreen canvas for the full painted visualization
      const fullPaintedCanvas = document.createElement('canvas');
      fullPaintedCanvas.width = width;
      fullPaintedCanvas.height = height;
      const fpCtx = fullPaintedCanvas.getContext('2d');
      if (fpCtx) {
        fpCtx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
        fpCtx.drawImage(img, 0, 0, width, height);
        fpCtx.filter = 'none';
        renderPaintLayer(fpCtx, false);

        // Draw the right side ("AFTER" Painted)
        ctx.save();
        ctx.beginPath();
        ctx.rect(splitX, 0, width - splitX, height);
        ctx.clip();
        ctx.drawImage(fullPaintedCanvas, 0, 0);
        ctx.restore();

        // Draw the vertical divider line
        ctx.save();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.moveTo(splitX, 0);
        ctx.lineTo(splitX, height);
        ctx.stroke();

        // Draw draggable center handle circle
        const handleY = height / 2;
        ctx.fillStyle = '#2563EB';
        ctx.beginPath();
        ctx.arc(splitX, handleY, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Double arrow glyph
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⬌', splitX, handleY);
        ctx.restore();

        // Indicators
        ctx.save();
        ctx.font = 'bold 13px sans-serif';
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(20, 20, 95, 30);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('BEFORE', 67, 36);

        ctx.fillStyle = 'rgba(37, 99, 235, 0.85)';
        ctx.fillRect(width - 115, 20, 95, 30);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('AFTER', width - 67, 36);
        ctx.restore();
      }
    } else {
      // Normal 'after' view mode: show outlines only in edit/polygon modes
      // When editing an existing brush wall, hide its saved layer so erasing previews cleanly without ghosting
      const shouldShowOutlines = selectionMode === 'edit_points' || selectionMode === 'polygon';
      renderPaintLayer(ctx, shouldShowOutlines, selectionMode === 'brush' ? editingBrushWallIndex : null);
    }

    // 3. Render In-Progress Polygon Draft
    if (isDrawingPolygon && currentPolygonPoints.length > 0) {
      ctx.save();
      ctx.strokeStyle = '#2563EB';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(currentPolygonPoints[0].x, currentPolygonPoints[0].y);
      for (let i = 1; i < currentPolygonPoints.length; i++) {
        ctx.lineTo(currentPolygonPoints[i].x, currentPolygonPoints[i].y);
      }
      if (hoverPoint) {
        ctx.lineTo(hoverPoint.x, hoverPoint.y);
      }
      ctx.stroke();

      // Vertex dots
      currentPolygonPoints.forEach((pt, i) => {
        ctx.fillStyle = i === 0 ? '#10B981' : '#2563EB';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, i === 0 ? 8 : 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Highlight starting vertex if hover is within snap radius
      if (currentPolygonPoints.length >= 3 && hoverPoint) {
        const start = currentPolygonPoints[0];
        const snapRadius = Math.max(25, width * 0.02);
        if (Math.hypot(hoverPoint.x - start.x, hoverPoint.y - start.y) < snapRadius) {
          ctx.strokeStyle = '#10B981';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(start.x, start.y, 12, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 4. Render In-Progress Brush Strokes (Real Masking with True Real-Time Eraser)
    if (selectionMode === 'brush' && (currentBrushStrokes.length > 0 || activeStrokePoints.length > 0)) {
      const allStrokes = [...currentBrushStrokes];
      if (activeStrokePoints.length > 0) {
        allStrokes.push({
          points: activeStrokePoints,
          size: brushSize,
          isEraser: brushMode === 'eraser',
        });
      }

      const offscreen = document.createElement('canvas');
      offscreen.width = width;
      offscreen.height = height;
      const offCtx = offscreen.getContext('2d');
      if (offCtx) {
        drawBrushMask(offCtx, allStrokes);

        const editingWall = editingBrushWallIndex !== null ? wallSelections[editingBrushWallIndex] : null;

        // Fill mask with paint color or pattern of the wall being edited (or selected swatch)
        offCtx.save();
        offCtx.globalCompositeOperation = 'source-in';
        if (editingWall?.patternUrl && patternImageCache.current.has(editingWall.patternUrl)) {
          const patImg = patternImageCache.current.get(editingWall.patternUrl)!;
          const pat = offCtx.createPattern(patImg, 'repeat');
          if (pat) {
            if (typeof DOMMatrix !== 'undefined' && editingWall.patternScale && editingWall.patternScale !== 1) {
              try {
                pat.setTransform(new DOMMatrix().scale(editingWall.patternScale, editingWall.patternScale));
              } catch {
                // Ignore unsupported transform
              }
            }
            offCtx.fillStyle = pat;
            offCtx.fillRect(0, 0, width, height);
          }
        } else {
          offCtx.fillStyle = editingWall?.colorHex || selectedColor?.hex || '#2563EB';
          offCtx.fillRect(0, 0, width, height);
        }
        offCtx.restore();

        // Composite onto canvas preserving lighting
        ctx.save();
        ctx.globalCompositeOperation = blendMode;
        ctx.globalAlpha = editingWall?.opacity !== undefined ? normalizeOpacity(editingWall.opacity, opacity) : opacity;
        ctx.drawImage(offscreen, 0, 0);
        ctx.restore();
      }
    }

    // 5. Render Brush / Eraser Cursor Reticle
    if (selectionMode === 'brush' && hoverPoint) {
      ctx.save();
      ctx.strokeStyle = brushMode === 'eraser' ? '#EF4444' : '#3B82F6';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(hoverPoint.x, hoverPoint.y, brushSize / 2, 0, Math.PI * 2);
      ctx.stroke();

      // Center crosshair
      ctx.fillStyle = brushMode === 'eraser' ? '#EF4444' : '#3B82F6';
      ctx.beginPath();
      ctx.arc(hoverPoint.x, hoverPoint.y, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }, [
    brightness,
    contrast,
    viewMode,
    splitPosition,
    wallSelections,
    activeWallIndex,
    selectionMode,
    blendMode,
    opacity,
    isDrawingPolygon,
    currentPolygonPoints,
    currentBrushStrokes,
    activeStrokePoints,
    brushSize,
    brushMode,
    selectedColor,
    hoverPoint,
    editingBrushWallIndex,
    renderPaintLayer,
  ]);

  // Trigger Canvas Re-render on Dependency Changes
  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  // Undo and Redo Functionality (ref-safe)
  const handleUndo = useCallback(() => {
    const idx = historyIndexRef.current;
    const stack = historyRef.current;
    if (idx > 0) {
      const nextIdx = idx - 1;
      const targetState = stack[nextIdx];
      if (targetState) {
        const cloned: WallSelection[] = JSON.parse(JSON.stringify(targetState));
        historyIndexRef.current = nextIdx;
        wallSelectionsRef.current = cloned;
        setHistoryIndex(nextIdx);
        setWallSelections(cloned);
        const curActive = activeWallIndexRef.current;
        if (curActive !== null && curActive >= cloned.length) {
          setActiveWallIndex(cloned.length > 0 ? 0 : null);
        }
        setEditingBrushWallIndex(null);
        setCurrentBrushStrokes([]);
        showStatus('Reverted previous change.');
      }
    }
  }, [showStatus]);

  const handleRedo = useCallback(() => {
    const idx = historyIndexRef.current;
    const stack = historyRef.current;
    if (idx < stack.length - 1) {
      const nextIdx = idx + 1;
      const targetState = stack[nextIdx];
      if (targetState) {
        const cloned: WallSelection[] = JSON.parse(JSON.stringify(targetState));
        historyIndexRef.current = nextIdx;
        wallSelectionsRef.current = cloned;
        setHistoryIndex(nextIdx);
        setWallSelections(cloned);
        const curActive = activeWallIndexRef.current;
        if (curActive !== null && curActive >= cloned.length) {
          setActiveWallIndex(cloned.length > 0 ? 0 : null);
        }
        setEditingBrushWallIndex(null);
        setCurrentBrushStrokes([]);
        showStatus('Redone change.');
      }
    }
  }, [showStatus]);

  // Keyboard shortcuts (Ctrl+Z / Ctrl+Y), ignored while typing in form fields
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  // Mouse / Touch Event Handlers
  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const pt = getCanvasCoordinates(e);
    if (!pt) return;

    // Check Split Slider Dragging
    if (viewMode === 'split') {
      const canvas = canvasRef.current;
      if (canvas) {
        const splitX = canvas.width * splitPosition;
        if (Math.abs(pt.x - splitX) < 35) {
          setIsDraggingSplit(true);
          return;
        }
      }
    }

    // Edit Points Mode: Check if user clicked a vertex handle to drag
    if (selectionMode === 'edit_points' && activeWallIndex !== null) {
      const wall = wallSelections[activeWallIndex];
      if (wall && wall.points) {
        const grabRadius = Math.max(18, (canvasRef.current?.width || 1200) * 0.015);
        for (let i = 0; i < wall.points.length; i++) {
          const v = wall.points[i];
          if (Math.hypot(pt.x - v.x, pt.y - v.y) <= grabRadius) {
            setDraggingVertexIndex(i);
            return;
          }
        }
      }
    }

    // Brush Painting Mode
    if (selectionMode === 'brush') {
      setIsPaintingBrush(true);
      setActiveStrokePoints([pt]);
      return;
    }

    // Polygon Selection Mode
    if (selectionMode === 'polygon') {
      if (!isDrawingPolygon) {
        setIsDrawingPolygon(true);
        setCurrentPolygonPoints([pt]);
      } else {
        // Auto-close if clicked near starting vertex
        if (currentPolygonPoints.length >= 3) {
          const start = currentPolygonPoints[0];
          const snapRadius = Math.max(25, (canvasRef.current?.width || 1200) * 0.02);
          if (Math.hypot(pt.x - start.x, pt.y - start.y) < snapRadius) {
            finishPolygonSelection();
            return;
          }
        }
        // Avoid inserting duplicate points right on top of previous point
        const lastPt = currentPolygonPoints[currentPolygonPoints.length - 1];
        if (!lastPt || Math.hypot(pt.x - lastPt.x, pt.y - lastPt.y) > 3) {
          setCurrentPolygonPoints((prev) => [...prev, pt]);
        }
      }
      return;
    }

    // Default View/Select: Detect Click on Existing Wall to SELECT (WITHOUT overwriting its paint)
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        let clickedWallIndex: number | null = null;

        for (let i = wallSelections.length - 1; i >= 0; i--) {
          const w = wallSelections[i];
          if (w.type === 'brush' && w.brushStrokes) {
            if (isPointInBrushWall(w, pt, canvas.width, canvas.height)) {
              clickedWallIndex = i;
              break;
            }
          } else if (w.points && w.points.length >= 3) {
            ctx.beginPath();
            ctx.moveTo(w.points[0].x, w.points[0].y);
            for (let p = 1; p < w.points.length; p++) {
              ctx.lineTo(w.points[p].x, w.points[p].y);
            }
            ctx.closePath();
            if (ctx.isPointInPath(pt.x, pt.y)) {
              clickedWallIndex = i;
              break;
            }
          }
          if (clickedWallIndex !== null) break;
        }

        if (clickedWallIndex !== null) {
          setActiveWallIndex(clickedWallIndex);
          setShowNoWallWarning(false);
          const w = wallSelections[clickedWallIndex];
          if (w.finish) setSelectedFinish(w.finish);
          if (w.opacity !== undefined) setOpacity(normalizeOpacity(w.opacity, opacity));
          if (w.colorHex) {
            const matched = colors.find((c) => c.hex.toLowerCase() === w.colorHex?.toLowerCase());
            if (matched) setSelectedColor(matched);
          }
          showStatus(`Selected ${w.name || `Wall #${clickedWallIndex + 1}`}`);
        } else {
          setActiveWallIndex(null);
        }
      }
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const pt = getCanvasCoordinates(e);
    if (!pt) return;
    setHoverPoint(pt);

    // Split Slider Dragging
    if (isDraggingSplit && canvasRef.current) {
      const newPos = Math.max(0.05, Math.min(0.95, pt.x / canvasRef.current.width));
      setSplitPosition(newPos);
      return;
    }

    // Dragging Vertex Handle in Edit Mode
    if (draggingVertexIndex !== null && activeWallIndex !== null) {
      setWallSelections((prev) =>
        prev.map((w, wIdx) => {
          if (wIdx !== activeWallIndex) return w;
          const newPts = [...w.points];
          newPts[draggingVertexIndex] = pt;
          return { ...w, points: newPts };
        })
      );
      return;
    }

    // Brush Stroke Appending
    if (isPaintingBrush && selectionMode === 'brush') {
      setActiveStrokePoints((prev) => [...prev, pt]);
      return;
    }
  };

  const handleCanvasMouseUp = () => {
    if (isDraggingSplit) {
      setIsDraggingSplit(false);
    }

    if (draggingVertexIndex !== null) {
      setDraggingVertexIndex(null);
      commitToHistory(wallSelectionsRef.current);
    }

    if (isPaintingBrush) {
      setIsPaintingBrush(false);
      if (activeStrokePoints.length > 0) {
        const newStroke: BrushStroke = {
          points: [...activeStrokePoints],
          size: brushSize,
          isEraser: brushMode === 'eraser',
        };
        setCurrentBrushStrokes((prev) => [...prev, newStroke]);
        setActiveStrokePoints([]);
      }
    }
  };

  // Global Mouse/Touch Release Listener to prevent stuck drag states
  useEffect(() => {
    const handleGlobalRelease = () => {
      if (isDraggingSplit) {
        setIsDraggingSplit(false);
      }
      if (draggingVertexIndex !== null) {
        setDraggingVertexIndex(null);
        commitToHistory(wallSelectionsRef.current);
      }
      if (isPaintingBrush) {
        setIsPaintingBrush(false);
        setActiveStrokePoints((prev) => {
          if (prev.length > 0) {
            const newStroke: BrushStroke = {
              points: [...prev],
              size: brushSize,
              isEraser: brushMode === 'eraser',
            };
            setCurrentBrushStrokes((strokes) => [...strokes, newStroke]);
          }
          return [];
        });
      }
    };

    window.addEventListener('mouseup', handleGlobalRelease);
    window.addEventListener('touchend', handleGlobalRelease);
    return () => {
      window.removeEventListener('mouseup', handleGlobalRelease);
      window.removeEventListener('touchend', handleGlobalRelease);
    };
  }, [isDraggingSplit, draggingVertexIndex, isPaintingBrush, brushSize, brushMode, commitToHistory]);

  // Finish Polygon Wall Selection
  const finishPolygonSelection = () => {
    if (currentPolygonPoints.length < 3) {
      showError('A polygon wall selection requires at least 3 corner points.');
      return;
    }

    const newWall: WallSelection = {
      id: `wall-${Date.now()}`,
      name: `Wall Region ${wallSelections.length + 1}`,
      type: 'polygon',
      points: [...currentPolygonPoints],
      colorHex: selectedColor?.hex || '#2B6CB0',
      colorName: selectedColor?.name || 'Selected Paint',
      finish: selectedFinish,
      opacity: opacity,
    };

    const updatedWalls = [...wallSelections, newWall];
    setWallSelections(updatedWalls);
    setActiveWallIndex(updatedWalls.length - 1);
    setCurrentPolygonPoints([]);
    setIsDrawingPolygon(false);
    setShowNoWallWarning(false);
    commitToHistory(updatedWalls);
    showStatus(`Wall Region ${updatedWalls.length} added! Choose paint color from the right panel.`);
  };

  // Finish Brush Wall Selection
  const finishBrushSelection = () => {
    if (currentBrushStrokes.length === 0) {
      showError('Please brush paint an area on the canvas first.');
      return;
    }

    // Calculate bounding box for reference
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    currentBrushStrokes.forEach((stroke) => {
      stroke.points.forEach((p) => {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
      });
    });

    const boundingPoints: WallPoint[] = [
      { x: minX, y: minY },
      { x: maxX, y: minY },
      { x: maxX, y: maxY },
      { x: minX, y: maxY },
    ];

    // If explicitly editing an existing brushed wall, update it
    if (editingBrushWallIndex !== null && wallSelections[editingBrushWallIndex]?.type === 'brush') {
      const updatedWalls = wallSelections.map((w, idx) =>
        idx === editingBrushWallIndex
          ? {
              ...w,
              points: boundingPoints,
              brushStrokes: [...currentBrushStrokes],
            }
          : w
      );
      setWallSelections(updatedWalls);
      setCurrentBrushStrokes([]);
      setActiveStrokePoints([]);
      setEditingBrushWallIndex(null);
      setSelectionMode('view');
      commitToHistory(updatedWalls);
      showStatus(`${wallSelections[editingBrushWallIndex].name || `Brushed Wall #${editingBrushWallIndex + 1}`} updated!`);
      return;
    }

    // Otherwise create a new brushed wall
    const newWall: WallSelection = {
      id: `brush-wall-${Date.now()}`,
      name: `Brushed Wall ${wallSelections.length + 1}`,
      type: 'brush',
      points: boundingPoints,
      brushStrokes: [...currentBrushStrokes],
      colorHex: selectedColor?.hex || '#2B6CB0',
      colorName: selectedColor?.name || 'Selected Paint',
      finish: selectedFinish,
      opacity: opacity,
    };

    const updatedWalls = [...wallSelections, newWall];
    setWallSelections(updatedWalls);
    setActiveWallIndex(updatedWalls.length - 1);
    setCurrentBrushStrokes([]);
    setActiveStrokePoints([]);
    setEditingBrushWallIndex(null);
    setShowNoWallWarning(false);
    commitToHistory(updatedWalls);
    showStatus(`Brushed Wall ${updatedWalls.length} added! Apply any colour or wallpaper from the right panel.`);
  };

  // Start editing an existing wall selection
  const handleEditWall = (index: number) => {
    const w = wallSelections[index];
    if (!w) return;
    setActiveWallIndex(index);
    setShowNoWallWarning(false);
    if (w.finish) setSelectedFinish(w.finish);
    if (w.opacity !== undefined) setOpacity(normalizeOpacity(w.opacity, opacity));
    if (w.type === 'brush') {
      setIsDrawingPolygon(false);
      setEditingBrushWallIndex(index);
      setCurrentBrushStrokes(JSON.parse(JSON.stringify(w.brushStrokes || [])));
      setActiveStrokePoints([]);
      setBrushMode('paint');
      setSelectionMode('brush');
      showStatus(`Editing ${w.name || `Brushed Wall #${index + 1}`}. Paint or erase, then click 'Save Brush Edits'.`);
    } else {
      setEditingBrushWallIndex(null);
      setCurrentBrushStrokes([]);
      setIsDrawingPolygon(false);
      setSelectionMode('edit_points');
      showStatus(`Reshaping ${w.name || `Wall #${index + 1}`}. Drag corner handles to refine.`);
    }
  };

  // Rename an individual wall region
  const handleSaveWallName = (index: number) => {
    const trimmed = wallNameDraft.trim();
    if (!trimmed) {
      setRenamingWallIndex(null);
      return;
    }
    const updated = wallSelections.map((w, idx) => (idx === index ? { ...w, name: trimmed } : w));
    setWallSelections(updated);
    commitToHistory(updated);
    setRenamingWallIndex(null);
    showStatus(`Renamed wall to "${trimmed}".`);
  };

  // Cancel Current Selection Draft
  const cancelSelectionDraft = () => {
    setCurrentPolygonPoints([]);
    setIsDrawingPolygon(false);
    setCurrentBrushStrokes([]);
    setActiveStrokePoints([]);
    setEditingBrushWallIndex(null);
    setSelectionMode('view');
    showStatus('Selection closed.');
  };

  // Clear Selection Points / Strokes
  const clearSelectionPoints = () => {
    setCurrentPolygonPoints([]);
    setCurrentBrushStrokes([]);
    setActiveStrokePoints([]);
    showStatus('Cleared current draft strokes/points.');
  };

  // Apply Color to Focused Wall (clears all pattern metadata so saved data stays consistent)
  const applyColorToWall = (
    wallIndex: number,
    hex: string,
    colorName: string,
    finish: string
  ) => {
    if (wallIndex < 0 || wallIndex >= wallSelections.length) return;
    const next = wallSelections.map((w, idx) =>
      idx === wallIndex
        ? {
            ...w,
            colorHex: hex,
            colorName,
            finish,
            patternUrl: undefined,
            patternId: undefined,
            patternName: undefined,
            patternScale: undefined,
          }
        : w
    );
    setWallSelections(next);
    commitToHistory(next);
  };

  // Apply Pattern / Wallpaper to Focused Wall
  const applyPatternToWall = (wallIndex: number, pat: Pattern) => {
    if (wallIndex < 0 || wallIndex >= wallSelections.length) return;
    const scale = getPatternScale(pat);
    const next = wallSelections.map((w, idx) =>
      idx === wallIndex
        ? {
            ...w,
            patternId: pat._id,
            patternName: pat.name,
            patternUrl: pat.imageUrl,
            patternScale: scale,
            colorHex: undefined,
            colorName: undefined,
          }
        : w
    );
    setWallSelections(next);
    commitToHistory(next);
  };

  // User selects a color swatch
  const handleSelectColor = (color: Color) => {
    setSelectedColor(color);
    const finishToUse = color.finishOptions?.length ? color.finishOptions[0] : selectedFinish;
    setSelectedFinish(finishToUse);

    if (activeWallIndex !== null && wallSelections[activeWallIndex]) {
      applyColorToWall(activeWallIndex, color.hex, color.name, finishToUse);
      showStatus(`Applied "${color.name}" to ${wallSelections[activeWallIndex].name || `Wall #${activeWallIndex + 1}`}.`);
      setShowNoWallWarning(false);
    } else if (wallSelections.length === 1) {
      setActiveWallIndex(0);
      applyColorToWall(0, color.hex, color.name, finishToUse);
      showStatus(`Applied "${color.name}" to ${wallSelections[0].name || 'Wall #1'}.`);
      setShowNoWallWarning(false);
    } else if (wallSelections.length > 1) {
      showStatus(`Select which wall to paint with "${color.name}" from the Walls bar below.`);
    } else {
      setShowNoWallWarning(true);
    }
  };

  // User selects a wallpaper pattern
  const handleSelectPattern = (pat: Pattern) => {
    setSelectedPattern(pat);
    if (activeWallIndex !== null && wallSelections[activeWallIndex]) {
      applyPatternToWall(activeWallIndex, pat);
      showStatus(`Applied "${pat.name}" wallpaper to ${wallSelections[activeWallIndex].name || `Wall #${activeWallIndex + 1}`}.`);
      setShowNoWallWarning(false);
    } else if (wallSelections.length === 1) {
      setActiveWallIndex(0);
      applyPatternToWall(0, pat);
      showStatus(`Applied "${pat.name}" wallpaper to ${wallSelections[0].name || 'Wall #1'}.`);
      setShowNoWallWarning(false);
    } else if (wallSelections.length > 1) {
      showStatus(`Select which wall to apply wallpaper to from the Walls bar below.`);
    } else {
      setShowNoWallWarning(true);
    }
  };

  // Match favourites by either ID or seeded name
  const isColorFavorited = (c: Color) =>
    favoriteColorIds.includes(c._id) || favoriteColorIds.includes(c.name);

  const isPatternFavorited = (p: Pattern) =>
    favoritePatternIds.includes(p._id) || favoritePatternIds.includes(p.name);

  const syncUserFavorites = (updates: { favoriteColors?: string[]; favoritePatterns?: string[] }) => {
    const token = authStorage.getToken();
    const existingUser = authStorage.getUser();
    if (token && existingUser) {
      const nextUser: User = {
        ...existingUser,
        ...(updates.favoriteColors !== undefined ? { favoriteColors: updates.favoriteColors } : {}),
        ...(updates.favoritePatterns !== undefined ? { favoritePatterns: updates.favoritePatterns } : {}),
      };
      authStorage.setSession(token, nextUser);
      onUserUpdated?.(nextUser);
    }
  };

  // Toggle Favorite Color (real DB persistence — surfaces errors instead of faking local success)
  const handleToggleFavoriteColor = async (color: Color, e: React.MouseEvent) => {
    e.stopPropagation();
    const key = favoriteColorIds.includes(color._id)
      ? color._id
      : favoriteColorIds.includes(color.name)
      ? color.name
      : color._id;
    try {
      const res = await api.toggleFavoriteColor(key);
      setFavoriteColorIds(res.favoriteColors);
      syncUserFavorites({ favoriteColors: res.favoriteColors });
      const nowFav = res.favoriteColors.includes(color._id) || res.favoriteColors.includes(color.name);
      showStatus(nowFav ? `Saved "${color.name}" to favourites.` : `Removed "${color.name}" from favourites.`);
    } catch (err: any) {
      showError(err?.message || 'Could not update favourite colour. Please ensure you are signed in.');
    }
  };

  // Toggle Favorite Pattern (real DB persistence)
  const handleToggleFavoritePattern = async (pattern: Pattern, e: React.MouseEvent) => {
    e.stopPropagation();
    const key = favoritePatternIds.includes(pattern._id)
      ? pattern._id
      : favoritePatternIds.includes(pattern.name)
      ? pattern.name
      : pattern._id;
    try {
      const res = await api.toggleFavoritePattern(key);
      setFavoritePatternIds(res.favoritePatterns);
      syncUserFavorites({ favoritePatterns: res.favoritePatterns });
      const nowFav = res.favoritePatterns.includes(pattern._id) || res.favoritePatterns.includes(pattern.name);
      showStatus(nowFav ? `Saved "${pattern.name}" to favourites.` : `Removed "${pattern.name}" from favourites.`);
    } catch (err: any) {
      showError(err?.message || 'Could not update favourite wallpaper. Please ensure you are signed in.');
    }
  };

  // Remove / Delete Wall
  const handleDeleteWall = (index: number) => {
    const updated = wallSelections.filter((_, idx) => idx !== index);
    setWallSelections(updated);
    if (editingBrushWallIndex === index) {
      setEditingBrushWallIndex(null);
      setCurrentBrushStrokes([]);
      setSelectionMode('view');
    } else if (editingBrushWallIndex !== null && editingBrushWallIndex > index) {
      setEditingBrushWallIndex(editingBrushWallIndex - 1);
    }
    if (activeWallIndex === index) {
      setActiveWallIndex(updated.length > 0 ? 0 : null);
    } else if (activeWallIndex !== null && activeWallIndex > index) {
      setActiveWallIndex(activeWallIndex - 1);
    }
    commitToHistory(updated);
    showStatus('Wall region removed.');
  };

  // Reset Everything to Unpainted State (confirmed via in-page modal)
  const confirmResetAll = () => {
    const empty: WallSelection[] = [];
    setWallSelections(empty);
    setActiveWallIndex(null);
    setEditingBrushWallIndex(null);
    setCurrentPolygonPoints([]);
    setCurrentBrushStrokes([]);
    setActiveStrokePoints([]);
    setShowResetModal(false);
    commitToHistory(empty);
    showStatus('Visualization reset to unpainted state.');
  };

  // Rename Current Project
  const handleRenameProject = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!project) return;
    const trimmed = projectNameDraft.trim();
    if (!trimmed) {
      showError('Project name cannot be empty.');
      return;
    }
    if (trimmed === project.name) {
      setIsRenamingProject(false);
      return;
    }
    setIsSaving(true);
    try {
      const updated = await api.updateProject(project._id, { name: trimmed });
      setProject(updated);
      setProjectNameDraft(updated.name);
      setIsRenamingProject(false);
      showStatus(`Project renamed to "${updated.name}".`);
    } catch (err: any) {
      showError(err?.message || 'Failed to rename project.');
    } finally {
      setIsSaving(false);
    }
  };

  // Helper to build full project payload for Save / Save As New
  const buildProjectPayload = (nameOverride?: string) => {
    const appliedColorsList = buildAppliedColors(wallSelections, selectedFinish);
    const appliedPatternsList = buildAppliedPatterns(wallSelections);
    const cleanCanvas = getCleanVisualizationCanvas();
    let snapshot: string | undefined;
    try {
      snapshot = cleanCanvas ? cleanCanvas.toDataURL('image/jpeg', 0.88) : undefined;
    } catch {
      snapshot = undefined;
    }

    return {
      ...(nameOverride ? { name: nameOverride } : project?.name ? { name: project.name } : {}),
      wallSelections,
      appliedColors: appliedColorsList,
      appliedPatterns: appliedPatternsList,
      processedImageUrl: snapshot,
      settings: {
        brightness,
        contrast,
        opacity: Math.round(opacity * 100),
        blendMode: blendMode as any,
      },
    };
  };

  // Save Project (Update existing)
  const handleSaveProject = async () => {
    if (!project) return;
    setIsSaving(true);
    setErrorMessage('');

    try {
      const payload = buildProjectPayload();
      const updated = await api.updateProject(project._id, payload);
      setProject(updated);
      showStatus('Project saved successfully to your account!');
    } catch (err: any) {
      showError(err?.message || 'Failed to save project.');
    } finally {
      setIsSaving(false);
    }
  };

  // Save As New Project
  const handleSaveAsNewProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project) return;
    const trimmed = saveAsName.trim();
    if (!trimmed) {
      showError('Please enter a name for the new project.');
      return;
    }
    setIsSaving(true);
    setErrorMessage('');
    try {
      const payload = buildProjectPayload(trimmed);
      const created = await api.createProject({
        ...payload,
        name: trimmed,
        originalImageUrl: project.originalImageUrl,
      });
      setProject(created);
      setProjectNameDraft(created.name);
      setShowSaveAsModal(false);
      setSaveAsName('');
      showStatus(`Saved as new project "${created.name}".`);
      navigate('visualizer', created._id);
    } catch (err: any) {
      showError(err?.message || 'Failed to save new project.');
    } finally {
      setIsSaving(false);
    }
  };

  // Download Rendered Visualization Image as true PNG
  const handleDownloadVisualization = async () => {
    const cleanCanvas = getCleanVisualizationCanvas();
    if (!cleanCanvas) {
      showError('Room canvas is not ready yet. Please wait for the image to load.');
      return;
    }
    setIsDownloading(true);
    try {
      const fileBase = `${project?.name || 'room-visualization'}-painted.png`;
      await downloadCanvasAsPng(cleanCanvas, fileBase);
      showStatus('Clean painted visualization downloaded as PNG!');
    } catch (err: any) {
      showError(err?.message || 'Failed to export PNG image.');
    } finally {
      setIsDownloading(false);
    }
  };

  // Upload New Room Photo (uploads to backend with base64 persistence fallback)
  const handleUploadNewImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !project) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    const lowerName = file.name.toLowerCase();
    const hasValidExt = lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg') || lowerName.endsWith('.png');
    if (!validTypes.includes(file.type) || !hasValidExt) {
      showError('Please choose a valid JPG, JPEG, or PNG room image.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showError('File size exceeds the 10MB limit.');
      return;
    }

    setIsUploadingImage(true);
    setErrorMessage('');
    try {
      const uploaded = await api.uploadRoomImage(file);
      const finalImageUrl = uploaded.imageUrl;

      const updated = await api.updateProject(project._id, {
        originalImageUrl: finalImageUrl,
        processedImageUrl: '',
        wallSelections: [],
        appliedColors: [],
        appliedPatterns: [],
      });
      setProject(updated);
      setWallSelections([]);
      setActiveWallIndex(null);
      setEditingBrushWallIndex(null);
      setCurrentPolygonPoints([]);
      setCurrentBrushStrokes([]);
      setActiveStrokePoints([]);
      const resetHist = [[]];
      historyRef.current = resetHist;
      historyIndexRef.current = 0;
      wallSelectionsRef.current = [];
      setHistory(resetHist);
      setHistoryIndex(0);
      showStatus('New room photograph loaded! Select a wall to begin painting.');
    } catch (err: any) {
      showError(err?.message || 'Failed to upload new room photograph.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  // Dynamic Color Categories from real database values + Favourites
  const dynamicCategories = Array.from(
    new Set(colors.map((c) => c.category).filter((cat): cat is string => !!cat && cat.trim().length > 0))
  );
  const categories = ['All', 'Favourites', ...dynamicCategories];

  const filteredColors = colors.filter((c) => {
    const matchesCategory =
      selectedCategory === 'All'
        ? true
        : selectedCategory === 'Favourites'
        ? isColorFavorited(c)
        : c.category === selectedCategory;

    const q = colorSearchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.hex.toLowerCase().includes(q) ||
      (c.brand && c.brand.toLowerCase().includes(q)) ||
      (c.category && c.category.toLowerCase().includes(q));

    return matchesCategory && matchesSearch;
  });

  const filteredPatterns = patterns.filter((p) => {
    const matchesFav = selectedCategory === 'Favourites' ? isPatternFavorited(p) : true;
    const q = patternSearchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      (p.style && p.style.toLowerCase().includes(q)) ||
      (p.category && p.category.toLowerCase().includes(q));
    return matchesFav && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-4">
      {/* Hidden File Input for Toolbar Upload Button */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleUploadNewImage}
        accept="image/jpeg,image/png,.jpg,.jpeg,.png"
        className="hidden"
      />

      {/* TOP STUDIO TOOLBAR */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 mb-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Project Title (with inline Rename) and Stats */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-xs shrink-0">
              <Paintbrush className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {isRenamingProject ? (
                  <form onSubmit={handleRenameProject} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={projectNameDraft}
                      onChange={(e) => setProjectNameDraft(e.target.value)}
                      autoFocus
                      maxLength={120}
                      className="px-2 py-0.5 border border-blue-400 rounded-lg text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 w-44 sm:w-64"
                    />
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="p-1 rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer disabled:opacity-50"
                      title="Save project name"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsRenamingProject(false);
                        setProjectNameDraft(project?.name || '');
                      }}
                      className="p-1 rounded-md bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
                      title="Cancel rename"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </form>
                ) : (
                  <>
                    <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-tight truncate max-w-[200px] sm:max-w-[320px]">
                      {project?.name || 'Smart Wall Paint Visualizer'}
                    </h1>
                    {project && (
                      <button
                        onClick={() => {
                          setProjectNameDraft(project.name);
                          setIsRenamingProject(true);
                        }}
                        className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 cursor-pointer transition-colors"
                        title="Rename project"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold uppercase tracking-wider shrink-0">
                      Live Canvas
                    </span>
                  </>
                )}
              </div>
              <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                <span>{wallSelections.length} Defined Wall {wallSelections.length === 1 ? 'Zone' : 'Zones'}</span>
                <span>&bull;</span>
                <span className="capitalize">
                  {activeWallIndex !== null && wallSelections[activeWallIndex]
                    ? `Active: ${wallSelections[activeWallIndex].name || `Wall #${activeWallIndex + 1}`}`
                    : 'No Wall Selected'}
                </span>
              </div>
            </div>
          </div>

          {/* Primary Toolbar Actions */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Upload Room Button */}
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingImage || !project}
              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
              title="Upload different room photo"
            >
              {isUploadingImage ? (
                <Loader2 className="w-3.5 h-3.5 text-blue-600 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5 text-slate-500" />
              )}
              <span className="hidden md:inline">{isUploadingImage ? 'Uploading...' : 'Upload'}</span>
            </button>

            {/* Undo Button */}
            <button
              onClick={handleUndo}
              disabled={historyIndex <= 0}
              className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center cursor-pointer transition-colors disabled:opacity-40"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-4 h-4" />
            </button>

            {/* Redo Button */}
            <button
              onClick={handleRedo}
              disabled={historyIndex >= history.length - 1}
              className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center cursor-pointer transition-colors disabled:opacity-40"
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="w-4 h-4" />
            </button>

            {/* Before / After Comparison Controls */}
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              <button
                onClick={() => setViewMode('after')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'after' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
                title="View painted visualization"
              >
                After
              </button>
              <button
                onClick={() => setViewMode('before')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'before' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
                title="View original unpainted room photo"
              >
                Before
              </button>
              <button
                onClick={() => setViewMode('split')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                  viewMode === 'split' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Interactive comparison split slider"
              >
                <ArrowLeftRight className="w-3 h-3" />
                <span className="hidden sm:inline">Split Slider</span>
              </button>
            </div>

            {/* Reset Button */}
            <button
              onClick={() => setShowResetModal(true)}
              className="p-2 rounded-lg border border-slate-200 hover:bg-red-50 text-slate-600 hover:text-red-600 text-xs font-semibold cursor-pointer transition-colors"
              title="Reset all paints"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Download Button */}
            <button
              onClick={handleDownloadVisualization}
              disabled={isDownloading || isLoading}
              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
              title="Download high-resolution visualization as PNG"
            >
              {isDownloading ? (
                <Loader2 className="w-3.5 h-3.5 text-emerald-600 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5 text-emerald-600" />
              )}
              <span>{isDownloading ? 'Exporting...' : 'Download PNG'}</span>
            </button>

            {/* Save As New Button */}
            <button
              onClick={() => {
                setSaveAsName(`${project?.name || 'Room Design'} (Variant)`);
                setShowSaveAsModal(true);
              }}
              disabled={isSaving || !project}
              className="px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
              title="Save a copy as a new project"
            >
              <CopyPlus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Save As New</span>
            </button>

            {/* Save Project Button */}
            <button
              onClick={handleSaveProject}
              disabled={isSaving || !project}
              className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>{isSaving ? 'Saving...' : 'Save'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Initialization Error Banner */}
      {loadError && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span className="font-semibold">{loadError}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={initializeStudio}
              className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg cursor-pointer"
            >
              Retry
            </button>
            <button
              onClick={() => navigate('saved-designs')}
              className="px-3 py-1 bg-white border border-red-200 text-red-700 font-semibold rounded-lg hover:bg-red-50 cursor-pointer"
            >
              Saved Designs
            </button>
          </div>
        </div>
      )}

      {/* Action Error Banner */}
      {errorMessage && (
        <div className="mb-4 p-2.5 bg-red-50 border border-red-200 text-red-800 text-xs font-medium rounded-xl flex items-center justify-between gap-2 shadow-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage('')} className="text-red-500 hover:text-red-800 p-0.5 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* "Select a wall area first" Warning Banner */}
      {showNoWallWarning && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-300 rounded-xl text-amber-900 text-xs flex items-start sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="font-semibold">
              Select a wall area first. Use Polygon or Brush tool below to define a wall region on your photo before choosing paint.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                setSelectionMode('polygon');
                setIsDrawingPolygon(true);
                setCurrentPolygonPoints([]);
                setShowNoWallWarning(false);
              }}
              className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-[11px] cursor-pointer"
            >
              Start Polygon
            </button>
            <button
              onClick={() => {
                setSelectionMode('brush');
                setIsDrawingPolygon(false);
                setEditingBrushWallIndex(null);
                setCurrentBrushStrokes([]);
                setShowNoWallWarning(false);
              }}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-lg text-[11px] cursor-pointer"
            >
              Start Brush
            </button>
            <button
              onClick={() => setShowNoWallWarning(false)}
              className="text-amber-700 hover:text-amber-900 p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Success / Status Banner */}
      {statusMessage && (
        <div className="mb-4 p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium rounded-xl flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* MAIN STUDIO GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT / CANVAS WORK AREA */}
        <div className="lg:col-span-8 flex flex-col space-y-3">
          {/* Canvas Viewport Box */}
          <div className="relative bg-slate-950 rounded-2xl overflow-hidden border border-slate-200 shadow-md min-h-[420px] flex items-center justify-center select-none">
            {isLoading ? (
              <div className="text-white text-sm flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
                <span>Loading room canvas...</span>
              </div>
            ) : (
              <canvas
                ref={canvasRef}
                onMouseDown={handleCanvasMouseDown}
                onMouseMove={handleCanvasMouseMove}
                onMouseUp={handleCanvasMouseUp}
                onTouchStart={handleCanvasMouseDown}
                onTouchMove={handleCanvasMouseMove}
                onTouchEnd={handleCanvasMouseUp}
                className={`max-w-full max-h-[580px] w-auto h-auto block mx-auto touch-none ${
                  selectionMode === 'brush'
                    ? 'cursor-crosshair'
                    : selectionMode === 'polygon'
                    ? 'cursor-crosshair'
                    : selectionMode === 'edit_points'
                    ? 'cursor-move'
                    : 'cursor-pointer'
                }`}
              />
            )}

            {/* Live Polygon Drawing State Overlay */}
            {isDrawingPolygon && (
              <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-xs border border-white/20 text-white text-xs px-3 py-2 rounded-xl flex flex-wrap items-center gap-2 shadow-xl z-20">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>
                  Click corners around the wall ({currentPolygonPoints.length} points). Click starting point or 'Finish'.
                </span>
                <button
                  onClick={finishPolygonSelection}
                  disabled={currentPolygonPoints.length < 3}
                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 rounded-lg text-[11px] font-bold cursor-pointer"
                >
                  Finish Selection
                </button>
                <button
                  onClick={clearSelectionPoints}
                  className="px-2 py-1 bg-slate-700 hover:bg-slate-600 rounded-lg text-[11px] cursor-pointer"
                >
                  Clear
                </button>
                <button
                  onClick={cancelSelectionDraft}
                  className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-[11px] cursor-pointer text-slate-300"
                >
                  Cancel
                </button>
              </div>
            )}

            {/* Live Brush Painting State Overlay */}
            {selectionMode === 'brush' && (
              <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-xs border border-white/20 text-white text-xs px-3 py-2 rounded-xl flex flex-wrap items-center gap-3 shadow-xl z-20">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                  <span className="font-semibold">Brush Tool Active</span>
                </div>
                <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded-lg">
                  <button
                    onClick={() => setBrushMode('paint')}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                      brushMode === 'paint' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Brush className="w-3 h-3 inline mr-1" />
                    Paint
                  </button>
                  <button
                    onClick={() => setBrushMode('eraser')}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                      brushMode === 'eraser' ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Eraser className="w-3 h-3 inline mr-1" />
                    Eraser
                  </button>
                </div>
                <div className="flex items-center gap-1.5 text-[11px]">
                  <span>Size:</span>
                  <input
                    type="range"
                    min="10"
                    max="90"
                    value={brushSize}
                    onChange={(e) => setBrushSize(parseInt(e.target.value))}
                    className="w-20 cursor-pointer"
                  />
                  <span>{brushSize}px</span>
                </div>
                <button
                  onClick={finishBrushSelection}
                  disabled={currentBrushStrokes.length === 0}
                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 rounded-lg text-[11px] font-bold cursor-pointer"
                >
                  {editingBrushWallIndex !== null && wallSelections[editingBrushWallIndex]?.type === 'brush'
                    ? 'Save Brush Edits'
                    : 'Add Brushed Wall'}
                </button>
                <button
                  onClick={clearSelectionPoints}
                  className="px-2 py-1 bg-slate-700 hover:bg-slate-600 rounded-lg text-[11px] cursor-pointer"
                >
                  Clear
                </button>
                <button
                  onClick={cancelSelectionDraft}
                  className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-[11px] cursor-pointer text-slate-300"
                >
                  Close
                </button>
              </div>
            )}
          </div>

          {/* CANVAS INTERACTION CONTROLS BAR */}
          <div className="bg-white border border-slate-200 rounded-2xl p-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
            {/* Selection Mode Switchers */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Mode:</span>

              {/* Polygon Mode Button */}
              <button
                onClick={() => {
                  setSelectionMode('polygon');
                  setEditingBrushWallIndex(null);
                  setCurrentBrushStrokes([]);
                  setIsDrawingPolygon(true);
                  setCurrentPolygonPoints([]);
                  setShowNoWallWarning(false);
                  showStatus('Polygon Mode: Click corners of a wall on your photograph.');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors border ${
                  selectionMode === 'polygon'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Square className="w-3.5 h-3.5" />
                <span>Polygon Select</span>
              </button>

              {/* Brush Mode Button (always starts a fresh brush wall; edit existing via Walls tab) */}
              <button
                onClick={() => {
                  setSelectionMode('brush');
                  setIsDrawingPolygon(false);
                  setEditingBrushWallIndex(null);
                  setCurrentBrushStrokes([]);
                  setActiveStrokePoints([]);
                  setBrushMode('paint');
                  setShowNoWallWarning(false);
                  showStatus('Brush Mode: Paint over a new wall surface, then click "Add Brushed Wall".');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors border ${
                  selectionMode === 'brush'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Brush className="w-3.5 h-3.5" />
                <span>{editingBrushWallIndex !== null ? 'New Brush Wall' : 'Brush Paint'}</span>
              </button>

              {/* Edit Points Mode */}
              {wallSelections.length > 0 && (
                <button
                  onClick={() => {
                    const targetIdx =
                      activeWallIndex !== null ? activeWallIndex : 0;
                    handleEditWall(targetIdx);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors border ${
                    selectionMode === 'edit_points' || editingBrushWallIndex !== null
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Move className="w-3.5 h-3.5" />
                  <span>
                    {activeWallIndex !== null && wallSelections[activeWallIndex]?.type === 'brush'
                      ? 'Edit Brush Wall'
                      : 'Reshape Points'}
                  </span>
                </button>
              )}
            </div>

            {/* Multi-Wall Zone Manager Badges */}
            <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 sm:pb-0">
              {wallSelections.map((w, idx) => (
                <div
                  key={w.id}
                  onClick={() => {
                    setActiveWallIndex(idx);
                    setShowNoWallWarning(false);
                    if (w.finish) setSelectedFinish(w.finish);
                    if (w.opacity !== undefined) setOpacity(normalizeOpacity(w.opacity, opacity));
                    if (w.colorHex) {
                      const matched = colors.find((c) => c.hex.toLowerCase() === w.colorHex?.toLowerCase());
                      if (matched) setSelectedColor(matched);
                    }
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer border transition-all shrink-0 ${
                    activeWallIndex === idx
                      ? 'bg-blue-50 border-blue-500 text-blue-800 ring-2 ring-blue-300'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/20"
                    style={{ backgroundColor: w.colorHex || '#94A3B8' }}
                  />
                  <span>{w.name || `Wall #${idx + 1}`}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteWall(idx);
                    }}
                    className="text-slate-400 hover:text-red-600 ml-1 p-0.5 cursor-pointer"
                    title="Remove this wall"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR: PALETTES, FINISHES & CONTROLS */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col h-full space-y-4">
          {/* Main Navigation Tabs */}
          <div className="flex border-b border-slate-200 pb-1">
            <button
              onClick={() => setActiveTab('colors')}
              className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider text-center border-b-2 cursor-pointer transition-colors ${
                activeTab === 'colors'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Paint Colours
            </button>
            <button
              onClick={() => setActiveTab('patterns')}
              className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider text-center border-b-2 cursor-pointer transition-colors ${
                activeTab === 'patterns'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Wallpapers
            </button>
            <button
              onClick={() => setActiveTab('tuning')}
              className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider text-center border-b-2 cursor-pointer transition-colors ${
                activeTab === 'tuning'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Opacity & Tone
            </button>
            <button
              onClick={() => setActiveTab('walls')}
              className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider text-center border-b-2 cursor-pointer transition-colors ${
                activeTab === 'walls'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Walls ({wallSelections.length})
            </button>
          </div>

          {/* TAB 1: PAINT COLOURS */}
          {activeTab === 'colors' && (
            <div className="flex flex-col flex-1 space-y-3">
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search colours, brands, or hex..."
                  value={colorSearchQuery}
                  onChange={(e) => setColorSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-500 focus:bg-white transition-colors"
                />
              </div>

              {/* Category Pills */}
              <div className="flex flex-wrap gap-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                      selectedCategory === cat
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Selected Colour Active Spotlight */}
              {selectedColor && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-10 h-10 rounded-xl border border-black/10 shadow-xs shrink-0"
                      style={{ backgroundColor: selectedColor.hex }}
                    />
                    <div className="overflow-hidden">
                      <div className="text-xs font-bold text-slate-900 truncate">{selectedColor.name}</div>
                      <div className="text-[10px] text-slate-500">
                        {selectedColor.brand || 'Architectural Palette'} &bull; {selectedColor.hex}
                      </div>
                    </div>
                  </div>

                  {/* Sheen / Finish Dropdown */}
                  <div className="shrink-0">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">
                      Finish
                    </label>
                    <select
                      value={selectedFinish}
                      onChange={(e) => {
                        const nextFinish = e.target.value;
                        setSelectedFinish(nextFinish);
                        if (activeWallIndex !== null && selectedColor) {
                          applyColorToWall(activeWallIndex, selectedColor.hex, selectedColor.name, nextFinish);
                        }
                      }}
                      className="text-xs bg-white border border-slate-300 rounded-lg px-2 py-1 font-medium cursor-pointer"
                    >
                      {(selectedColor.finishOptions || ['Matte', 'Eggshell', 'Satin', 'Semi-Gloss']).map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Apply Paint Button */}
              <button
                onClick={() => {
                  if (selectedColor) {
                    handleSelectColor(selectedColor);
                  }
                }}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              >
                <Paintbrush className="w-3.5 h-3.5" />
                <span>Apply Colour to Selected Wall</span>
              </button>

              {/* Colour Swatch Palette Grid */}
              {filteredColors.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-slate-200 rounded-xl text-xs text-slate-500">
                  {selectedCategory === 'Favourites'
                    ? 'No favourite colours saved yet. Click the heart icon on any colour to save it.'
                    : 'No colours match your search or category filter.'}
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-[290px] overflow-y-auto pr-1">
                  {filteredColors.map((c) => {
                    const isFav = isColorFavorited(c);
                    const isChosen = selectedColor?.hex === c.hex;
                    return (
                      <div
                        key={c._id}
                        onClick={() => handleSelectColor(c)}
                        className={`relative flex flex-col items-center p-2 rounded-xl border text-center transition-all cursor-pointer group ${
                          isChosen
                            ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-400 shadow-xs'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        {/* Heart / Favourite Button */}
                        <button
                          onClick={(e) => handleToggleFavoriteColor(c, e)}
                          className={`absolute top-1 right-1 p-1 rounded-full text-xs transition-colors cursor-pointer ${
                            isFav ? 'text-red-500' : 'text-slate-300 hover:text-red-400'
                          }`}
                          title={isFav ? 'Remove from favourites' : 'Save to favourites'}
                        >
                          <Heart className={`w-3 h-3 ${isFav ? 'fill-current' : ''}`} />
                        </button>

                        <div
                          className="w-8 h-8 rounded-full border border-black/10 shadow-xs mb-1 group-hover:scale-105 transition-transform"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span className="text-[10px] font-semibold text-slate-800 line-clamp-1 w-full">
                          {c.name}
                        </span>
                        <span className="text-[9px] text-slate-400">{c.hex}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: WALLPAPERS & PATTERNS */}
          {activeTab === 'patterns' && (
            <div className="flex flex-col flex-1 space-y-3">
              <div className="text-xs text-slate-500">
                Apply wallpaper textures and designer patterns to your selected wall region:
              </div>

              {/* Pattern Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search wallpapers or styles..."
                  value={patternSearchQuery}
                  onChange={(e) => setPatternSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-500 focus:bg-white transition-colors"
                />
              </div>

              {/* All vs Favourites toggle for patterns */}
              <div className="flex items-center gap-1.5">
                {['All', 'Favourites'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setSelectedCategory(tab === 'Favourites' ? 'Favourites' : 'All')}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                      (tab === 'Favourites' ? selectedCategory === 'Favourites' : selectedCategory !== 'Favourites')
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {filteredPatterns.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-slate-200 rounded-xl text-xs text-slate-500">
                  {selectedCategory === 'Favourites'
                    ? 'No favourite wallpapers saved yet. Click the heart icon on any pattern to save it.'
                    : 'No wallpaper patterns match your search.'}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
                  {filteredPatterns.map((p) => {
                    const isFav = isPatternFavorited(p);
                    const isChosen = selectedPattern?._id === p._id;
                    return (
                      <div
                        key={p._id}
                        onClick={() => handleSelectPattern(p)}
                        className={`relative border rounded-xl overflow-hidden cursor-pointer transition-all ${
                          isChosen ? 'border-blue-600 ring-2 ring-blue-400 shadow-sm' : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <button
                          onClick={(e) => handleToggleFavoritePattern(p, e)}
                          className={`absolute top-1.5 right-1.5 p-1 rounded-full bg-black/40 backdrop-blur-xs text-xs transition-colors cursor-pointer ${
                            isFav ? 'text-red-400' : 'text-white/80 hover:text-white'
                          }`}
                          title={isFav ? 'Remove from favourites' : 'Save to favourites'}
                        >
                          <Heart className={`w-3 h-3 ${isFav ? 'fill-current' : ''}`} />
                        </button>

                        <img src={p.imageUrl} alt={p.name} className="w-full h-20 object-cover" />
                        <div className="p-2 bg-white">
                          <div className="text-xs font-bold text-slate-900 truncate">{p.name}</div>
                          <div className="text-[10px] text-slate-500 truncate">{p.style}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Active Wallpaper Scale Control */}
              {activeWallIndex !== null && wallSelections[activeWallIndex]?.patternUrl && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span>Pattern Scale ({wallSelections[activeWallIndex].name || `Wall #${activeWallIndex + 1}`})</span>
                    <span className="font-mono">{(wallSelections[activeWallIndex].patternScale || 1).toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.4"
                    max="2.5"
                    step="0.1"
                    value={wallSelections[activeWallIndex].patternScale || 1}
                    onChange={(e) => {
                      const nextScale = parseFloat(e.target.value);
                      setWallSelections((prev) =>
                        prev.map((w, idx) =>
                          idx === activeWallIndex ? { ...w, patternScale: nextScale } : w
                        )
                      );
                    }}
                    onMouseUp={() => commitToHistory(wallSelectionsRef.current)}
                    onTouchEnd={() => commitToHistory(wallSelectionsRef.current)}
                    className="w-full cursor-pointer"
                  />
                </div>
              )}
            </div>
          )}

          {/* TAB 3: OPACITY & OPTICAL TUNING */}
          {activeTab === 'tuning' && (
            <div className="flex flex-col flex-1 space-y-4">
              {/* Opacity Slider */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Paint Opacity / Saturation</span>
                  <span className="font-mono">{Math.round(opacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="1.0"
                  step="0.05"
                  value={opacity}
                  onChange={(e) => {
                    const newOp = parseFloat(e.target.value);
                    setOpacity(newOp);
                    if (activeWallIndex !== null) {
                      setWallSelections((prev) =>
                        prev.map((w, idx) => (idx === activeWallIndex ? { ...w, opacity: newOp } : w))
                      );
                    }
                  }}
                  onMouseUp={() => {
                    if (activeWallIndex !== null) commitToHistory(wallSelectionsRef.current);
                  }}
                  onTouchEnd={() => {
                    if (activeWallIndex !== null) commitToHistory(wallSelectionsRef.current);
                  }}
                  className="w-full cursor-pointer"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Higher opacity yields full coverage; lower opacity allows underlying wall texture and sunlight to shine through.
                </p>
              </div>

              {/* Lighting Blend Mode */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Lighting Blend Mode
                </label>
                <select
                  value={blendMode}
                  onChange={(e) => setBlendMode(e.target.value as GlobalCompositeOperation)}
                  className="w-full p-2 bg-white border border-slate-300 rounded-xl text-xs font-medium cursor-pointer"
                >
                  <option value="multiply">Multiply (Photorealistic Shadow Blend - Recommended)</option>
                  <option value="soft-light">Soft Light (Subtle Ambient Daylight)</option>
                  <option value="overlay">Overlay (High Contrast Dramatic)</option>
                  <option value="source-over">Solid Opaque (Direct Coat)</option>
                </select>
              </div>

              {/* Room Brightness */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Room Exposure / Brightness</span>
                  <span className="font-mono">{brightness}%</span>
                </div>
                <input
                  type="range"
                  min="60"
                  max="140"
                  value={brightness}
                  onChange={(e) => setBrightness(parseInt(e.target.value))}
                  className="w-full cursor-pointer"
                />
              </div>

              {/* Surface Contrast */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Wall Contour Contrast</span>
                  <span className="font-mono">{contrast}%</span>
                </div>
                <input
                  type="range"
                  min="60"
                  max="140"
                  value={contrast}
                  onChange={(e) => setContrast(parseInt(e.target.value))}
                  className="w-full cursor-pointer"
                />
              </div>

              <button
                onClick={() => {
                  setOpacity(0.70);
                  setBrightness(100);
                  setContrast(100);
                  setBlendMode('multiply');
                  showStatus('Optical tuning reset to defaults.');
                }}
                className="text-xs text-blue-600 hover:underline pt-2 cursor-pointer flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Optical Defaults</span>
              </button>
            </div>
          )}

          {/* TAB 4: WALL REGIONS (MULTI-WALL MANAGER) */}
          {activeTab === 'walls' && (
            <div className="flex flex-col flex-1 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs text-slate-500">
                  Dual-tone studio: each wall keeps its own colour, pattern, finish & opacity.
                </div>
                <button
                  onClick={() => {
                    setSelectionMode('polygon');
                    setEditingBrushWallIndex(null);
                    setIsDrawingPolygon(true);
                    setCurrentPolygonPoints([]);
                  }}
                  className="px-2 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-[11px] font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Wall</span>
                </button>
              </div>

              {wallSelections.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-slate-200 rounded-xl">
                  <Square className="w-6 h-6 mx-auto text-slate-400 mb-2" />
                  <div className="text-xs font-bold text-slate-700">No Walls Defined</div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Use Polygon Select or Brush Paint on the canvas to outline wall regions.
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                  {wallSelections.map((w, idx) => (
                    <div
                      key={w.id}
                      onClick={() => {
                        setActiveWallIndex(idx);
                        if (w.finish) setSelectedFinish(w.finish);
                        if (w.opacity !== undefined) setOpacity(normalizeOpacity(w.opacity, opacity));
                        if (w.colorHex) {
                          const matched = colors.find((c) => c.hex.toLowerCase() === w.colorHex?.toLowerCase());
                          if (matched) setSelectedColor(matched);
                        }
                      }}
                      className={`p-3 rounded-xl border transition-all cursor-pointer ${
                        activeWallIndex === idx
                          ? 'border-blue-500 bg-blue-50/40 ring-1 ring-blue-300'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          {w.patternUrl ? (
                            <img
                              src={w.patternUrl}
                              alt={w.patternName || 'Pattern'}
                              className="w-4 h-4 rounded-full object-cover border border-black/10 shrink-0"
                            />
                          ) : (
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                              style={{ backgroundColor: w.colorHex || '#CBD5E1' }}
                            />
                          )}
                          {renamingWallIndex === idx ? (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                handleSaveWallName(idx);
                              }}
                              onClick={(e) => e.stopPropagation()}
                              className="flex items-center gap-1 flex-1 min-w-0"
                            >
                              <input
                                type="text"
                                value={wallNameDraft}
                                onChange={(e) => setWallNameDraft(e.target.value)}
                                autoFocus
                                className="px-1.5 py-0.5 text-xs border border-blue-400 rounded w-full min-w-0 focus:outline-none"
                              />
                              <button
                                type="submit"
                                className="p-0.5 rounded bg-blue-600 text-white cursor-pointer"
                                title="Save wall name"
                              >
                                <Check className="w-3 h-3" />
                              </button>
                            </form>
                          ) : (
                            <>
                              <span className="text-xs font-bold text-slate-900 truncate">
                                {w.name || `Wall #${idx + 1}`}
                              </span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono shrink-0">
                                {w.type || 'polygon'}
                              </span>
                            </>
                          )}
                        </div>

                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setRenamingWallIndex(idx);
                              setWallNameDraft(w.name || `Wall #${idx + 1}`);
                            }}
                            className="text-slate-400 hover:text-blue-600 p-1 cursor-pointer"
                            title="Rename wall"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditWall(idx);
                            }}
                            className="text-slate-400 hover:text-blue-600 p-1 cursor-pointer"
                            title={w.type === 'brush' ? 'Edit brush strokes' : 'Reshape polygon points'}
                          >
                            {w.type === 'brush' ? <Brush className="w-3 h-3" /> : <Move className="w-3 h-3" />}
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteWall(idx);
                            }}
                            className="text-slate-400 hover:text-red-500 p-1 cursor-pointer"
                            title="Delete wall"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-600 flex items-center justify-between">
                        <span className="truncate">
                          {w.patternName ? `Pattern: ${w.patternName}` : w.colorName || w.colorHex || 'Unpainted'}
                        </span>
                        <span className="text-slate-400 shrink-0">
                          {Math.round(normalizeOpacity(w.opacity, opacity) * 100)}% &bull; {w.finish || 'Eggshell'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Save As New Project Modal */}
      {showSaveAsModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveAsNewProject}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Save as New Project</h3>
              <button
                type="button"
                onClick={() => setShowSaveAsModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Creates an independent copy of this room design with all current wall selections, colours, patterns, and settings.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                New Project Name
              </label>
              <input
                type="text"
                value={saveAsName}
                onChange={(e) => setSaveAsName(e.target.value)}
                required
                autoFocus
                maxLength={120}
                placeholder="e.g. Living Room - Sage Variant"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSaveAsModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                <span>Create Project Copy</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirm Reset Modal (replaces browser confirm) */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Reset Room Visualization?</h3>
            <p className="text-xs text-slate-600">
              This will clear all wall selections and applied paint layers from the canvas. Your original room photo will remain untouched, and you can undo if needed.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmResetAll}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
              >
                Reset All Walls
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
