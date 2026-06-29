export interface PresetVideo {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  category: 'sports' | 'nature' | 'cinematic' | 'gaming';
  url: string;
  originalFps: number;
  originalResolution: string;
  duration: string;
}

export interface EnhancementSettings {
  targetResolution: '1080p' | '1440p' | '2160p'; // 2160p is 4K
  targetFps: 30 | 60 | 120 | 240;
  interpolationMode: 'rife' | 'memc' | 'deepflow' | 'blend';
  speedMultiplier: 0.25 | 0.5 | 1.0 | 2.0;
  sharpnessLevel: number; // 0 to 100
  motionBlur: boolean;
  vectorOverlay: boolean;
  denoise: boolean;
  hdrSimulation: boolean;
}

export interface AnalysisData {
  recommendedModel: string;
  recommendedFps: number;
  recommendedAlgorithm: string;
  justificationArabic: string;
  estimatedUpscaleTimeSec: number;
  qualityBoostPercentage: {
    sharpness: number;
    fluidity: number;
    colorDepth: number;
  };
  steps: {
    title: string;
    description: string;
    durationMs: number;
  }[];
  tips: string[];
  isFallback?: boolean;
}

export interface ExportStep {
  id: string;
  titleAr: string;
  titleEn: string;
  progress: number;
  status: 'idle' | 'processing' | 'completed' | 'failed';
}
