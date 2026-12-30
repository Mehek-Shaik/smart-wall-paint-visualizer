import React, { useState, useRef } from 'react';
import { api } from '../../services/api';
import { UploadCloud, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';

interface UploadRoomProps {
  navigate: (route: string, param?: string) => void;
}

const SAMPLE_ROOMS = [
  {
    name: 'Modern Minimalist Living Room',
    url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&auto=format&fit=crop&q=80',
    type: 'Living Room',
  },
  {
    name: 'Warm Scandinavian Bedroom',
    url: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=1200&auto=format&fit=crop&q=80',
    type: 'Bedroom',
  },
  {
    name: 'Contemporary Dining Space',
    url: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=1200&auto=format&fit=crop&q=80',
    type: 'Dining Room',
  },
];

export const UploadRoom: React.FC<UploadRoomProps> = ({ navigate }) => {
  const [projectName, setProjectName] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    const ext = file.name.toLowerCase().split('.').pop() || '';
    const validExts = ['jpg', 'jpeg', 'png'];
    if (!validTypes.includes(file.type) || !validExts.includes(ext)) {
      setErrorMessage('Please upload a valid image file (JPG, JPEG, or PNG).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage('File size exceeds 10MB limit.');
      return;
    }

    setErrorMessage('');
    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    if (!projectName) {
      setProjectName(file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '));
    }
  };

  const handleSelectSample = (sample: typeof SAMPLE_ROOMS[0]) => {
    setSelectedFile(null);
    setPreviewUrl(sample.url);
    setProjectName(sample.name);
    setErrorMessage('');
  };

  const handleCreateProject = async () => {
    if (!previewUrl) {
      setErrorMessage('Please select or upload a room photo first.');
      return;
    }
    if (!projectName.trim()) {
      setErrorMessage('Please give your room project a title.');
      return;
    }

    setIsUploading(true);
    setErrorMessage('');

    try {
      let finalImageUrl = previewUrl;

      // If custom file uploaded, upload to backend
      if (selectedFile) {
        try {
          const uploadRes = await api.uploadRoomImage(selectedFile);
          finalImageUrl = uploadRes.imageUrl;
        } catch {
          // Fallback to persistent base64 data URL so it never expires when reopening
          finalImageUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(selectedFile);
          });
        }
      }

      // Create project in MongoDB
      const newProj = await api.createProject({
        name: projectName.trim(),
        originalImageUrl: finalImageUrl,
        wallSelections: [],
        appliedColors: [],
        appliedPatterns: [],
        settings: {
          brightness: 100,
          contrast: 100,
          opacity: 70,
          blendMode: 'multiply',
        },
      });

      navigate('visualizer', newProj._id);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to initialize project.');
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Upload Room Photograph</h1>
        <p className="text-sm text-slate-500 mt-1">
          Provide a clear photo of your room with well-lit wall surfaces for the best visualization results.
        </p>
      </div>

      {errorMessage && (
        <div className="mb-6 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
        {/* Project Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
            Project Room Name
          </label>
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="e.g. Master Bedroom Accent Wall"
            className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
          />
        </div>

        {/* Drag & Drop Upload Zone */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
            Room Photo
          </label>
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 hover:bg-blue-50/20 rounded-xl p-8 text-center cursor-pointer transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              className="hidden"
            />

            {previewUrl ? (
              <div className="space-y-4">
                <img
                  src={previewUrl}
                  alt="Room Preview"
                  className="max-h-64 mx-auto rounded-lg shadow-sm border border-slate-200 object-cover"
                />
                <div className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Photo selected (Click or drop to replace)</span>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 shadow-xs text-blue-600 inline-flex items-center justify-center">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div className="text-sm font-semibold text-slate-800">
                  Drag and drop your room photo here, or <span className="text-blue-600">browse files</span>
                </div>
                <div className="text-xs text-slate-500">
                  Supports JPG, JPEG, or PNG up to 10MB
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sample Rooms Selection */}
        <div className="pt-4 border-t border-slate-100">
          <div className="text-xs font-semibold text-slate-600 mb-3">Or choose a pre-loaded architectural sample:</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {SAMPLE_ROOMS.map((sample) => (
              <div
                key={sample.name}
                onClick={() => handleSelectSample(sample)}
                className={`flex items-center gap-3 p-2.5 rounded-xl border cursor-pointer transition-all ${
                  previewUrl === sample.url
                    ? 'border-blue-600 bg-blue-50/50 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-slate-50/60'
                }`}
              >
                <img
                  src={sample.url}
                  alt={sample.name}
                  className="w-12 h-12 rounded-lg object-cover shrink-0"
                />
                <div className="overflow-hidden">
                  <div className="text-xs font-bold text-slate-900 truncate">{sample.name}</div>
                  <div className="text-[10px] text-slate-500">{sample.type}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <button
          onClick={handleCreateProject}
          disabled={isUploading || !previewUrl}
          className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm shadow-sm shadow-blue-500/20 transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
        >
          {isUploading ? (
            <span>Preparing Canvas Studio...</span>
          ) : (
            <>
              <span>Launch in Visualizer Studio</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
