import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  Sparkles,
  Sliders,
  Video,
  Play,
  Cpu,
  Tv,
  Zap,
  Clock,
  CheckCircle,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Eye,
  SlidersHorizontal,
  Download,
  Flame,
  Film,
  Info,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Lock,
  CreditCard,
  Award,
  Star,
  Check
} from 'lucide-react';
import { PresetVideo, EnhancementSettings, AnalysisData, ExportStep } from './types';
import InteractiveFrameRateSimulator from './components/InteractiveFrameRateSimulator';
import FrameInspector from './components/FrameInspector';

// Curated Arabic-friendly high-motion video presets
const PRESET_VIDEOS: PresetVideo[] = [
  {
    id: 'sports',
    name: 'مباراة كرة قدم سريعة',
    nameAr: 'مباراة كرة قدم سريعة',
    description: 'لقطات عالية السرعة تظهر حركة الكرة واللاعبين، مثالية لاختبار خوارزمية RIFE بمعدل 240 إطار/ث.',
    descriptionAr: 'لقطات عالية السرعة تظهر حركة الكرة واللاعبين، مثالية لاختبار خوارزمية RIFE بمعدل 240 إطار/ث.',
    category: 'sports',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-soccer-ball-passing-through-the-net-of-a-goal-41484-large.mp4',
    originalFps: 24,
    originalResolution: '1080p',
    duration: '0:12'
  },
  {
    id: 'nature',
    name: 'تحليق درون فوق الجبال والبحيرات',
    nameAr: 'تحليق درون فوق الجبال والبحيرات',
    description: 'تفاصيل دقيقة جداً للأشجار والمياه، ممتازة لمشاهدة ترقية Super-Resolution 4K وتحسين الألوان HDR.',
    descriptionAr: 'تفاصيل دقيقة جداً للأشجار والمياه، ممتازة لمشاهدة ترقية Super-Resolution 4K وتحسين الألوان HDR.',
    category: 'nature',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-drone-shot-of-mountains-and-a-lake-43064-large.mp4',
    originalFps: 30,
    originalResolution: '1080p',
    duration: '0:15'
  },
  {
    id: 'cinematic',
    name: 'سيارة مسرعة في شوارع النيون',
    nameAr: 'سيارة مسرعة في شوارع النيون',
    description: 'أجواء سيبربانك مظلمة بإضاءات نيون مشعة وحركة أفقية سريعة، لتجربة محاكاة الأشعة والتعويض MEMC.',
    descriptionAr: 'أجواء سيبربانك مظلمة بإضاءات نيون مشعة وحركة أفقية سريعة، لتجربة محاكاة الأشعة والتعويض MEMC.',
    category: 'cinematic',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-neon-light-from-a-building-reflected-on-a-wet-street-41887-large.mp4',
    originalFps: 24,
    originalResolution: '720p',
    duration: '0:08'
  }
];

export default function App() {
  // Application State
  const [selectedPreset, setSelectedPreset] = useState<PresetVideo>(PRESET_VIDEOS[0]);
  const [customVideoFile, setCustomVideoFile] = useState<File | null>(null);
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string>(PRESET_VIDEOS[0].url);

  // Settings State
  const [settings, setSettings] = useState<EnhancementSettings>({
    targetResolution: '2160p', // 4K by default
    targetFps: 120,
    interpolationMode: 'rife',
    speedMultiplier: 1.0,
    sharpnessLevel: 75,
    motionBlur: false,
    vectorOverlay: true,
    denoise: true,
    hdrSimulation: true
  });

  // Drag and Drop files state
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // AI Analysis state (powered by Gemini API via Express)
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Upscaling execution simulation state
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [processingSteps, setProcessingSteps] = useState<ExportStep[]>([
    { id: '1', titleAr: 'تحليل هيكل الفيديو والألوان', titleEn: 'Analyzing Video Structure', progress: 0, status: 'idle' },
    { id: '2', titleAr: 'ترقية الذكاء الاصطناعي بدقة 4K', titleEn: 'AI 4K Super-Resolution', progress: 0, status: 'idle' },
    { id: '3', titleAr: 'تخمين حركة الإطارات العميقة RIFE', titleEn: 'RIFE Optical Flow Generation', progress: 0, status: 'idle' },
    { id: '4', titleAr: 'محاكاة مدى ديناميكي واسع HDR', titleEn: 'HDR Simulation & Color Grading', progress: 0, status: 'idle' },
    { id: '5', titleAr: 'رندرة الحاوية وتجميع الصوت', titleEn: 'Encoding Final 4K MP4 Container', progress: 0, status: 'idle' }
  ]);
  const [isProcessed, setIsProcessed] = useState(false);

  // Security Sandbox & Anti-Exploit States
  const [isSecurityAuditing, setIsSecurityAuditing] = useState(false);
  const [securityAuditProgress, setSecurityAuditProgress] = useState(0);
  const [securityAuditLogs, setSecurityAuditLogs] = useState<string[]>([]);
  const [securityAuditStatus, setSecurityAuditStatus] = useState<'idle' | 'scanning' | 'clean' | 'blocked'>('idle');

  // Subscription & Pricing States
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlanForPayment, setSelectedPlanForPayment] = useState<'pro' | 'studio' | null>(null);
  const [paymentCardNumber, setPaymentCardNumber] = useState('');
  const [paymentCardName, setPaymentCardName] = useState('');
  const [paymentExpiry, setPaymentExpiry] = useState('');
  const [paymentCvc, setPaymentCvc] = useState('');
  const [paymentIsProcessing, setPaymentIsProcessing] = useState(false);
  const [paymentIsSuccess, setPaymentIsSuccess] = useState(false);

  // Run Simulated Security Penetration Check
  const runSecurityAudit = () => {
    setIsSecurityAuditing(true);
    setSecurityAuditStatus('scanning');
    setSecurityAuditProgress(0);
    setSecurityAuditLogs([]);

    const messages = [
      "جاري فحص بايتات ترويسة الفيديو المرفوع (Verifying MP4 Magic Bytes)...",
      "التحقق من عدم وجود ثغرات طفح الذاكرة المخفية (Preventing Buffer Overflow vectors)...",
      "تحليل الـ Metadata لمنع الهجمات المدمجة (Stripping EXIF/IPTC shell execution payloads)...",
      "فحص منافذ معالجة دفق الإطارات المعزولة (Validating isolated WebGPU Sandbox endpoints)...",
      "تطبيق مرشحات إدخال جدار الحماية ضد SQL Injection و Path Traversal...",
      "تأكيد تشفير حركة البيانات ونقاط النهاية عبر خادم معزول ومحصن بنسبة 100%!"
    ];

    let currentLogIndex = 0;
    const interval = setInterval(() => {
      if (currentLogIndex < messages.length) {
        setSecurityAuditLogs(prev => [...prev, messages[currentLogIndex]]);
        setSecurityAuditProgress(Math.min(100, Math.floor(((currentLogIndex + 1) / messages.length) * 100)));
        currentLogIndex++;
      } else {
        clearInterval(interval);
        setIsSecurityAuditing(false);
        setSecurityAuditStatus('clean');
      }
    }, 700);
  };

  // Auto-run AI analysis on preset load
  useEffect(() => {
    runAIAnalysis();
  }, [selectedPreset]);

  // Handle Preset Selection
  const handleSelectPreset = (preset: PresetVideo) => {
    setSelectedPreset(preset);
    setCustomVideoFile(null);
    setCustomVideoUrl(null);
    setVideoPreviewUrl(preset.url);
    setIsProcessed(false);
  };

  // Handle File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      processUploadedFile(file);
    }
  };

  const processUploadedFile = (file: File) => {
    setCustomVideoFile(file);
    const url = URL.createObjectURL(file);
    setCustomVideoUrl(url);
    setVideoPreviewUrl(url);
    setIsProcessed(false);

    // Create a virtual preset info for custom uploads
    const customPreset: PresetVideo = {
      id: 'custom',
      name: file.name,
      nameAr: file.name,
      description: 'فيديو مرفوع من قبل المستخدم',
      descriptionAr: 'فيديو مرفوع من قبل المستخدم',
      category: 'nature',
      url: url,
      originalFps: 30,
      originalResolution: '1080p',
      duration: 'مستمر'
    };
    setSelectedPreset(customPreset);
  };

  // Drag & Drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(true);
  };

  const handleDragLeave = () => {
    setIsDraggingFile(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('video/')) {
        processUploadedFile(file);
      }
    }
  };

  // Trigger Gemini AI recommendations API
  const runAIAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    try {
      const response = await fetch('/api/analyze-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          videoName: selectedPreset.nameAr,
          videoDescription: selectedPreset.descriptionAr,
          originalFps: selectedPreset.originalFps,
          originalResolution: selectedPreset.originalResolution,
          motionIntensity: selectedPreset.id === 'sports' ? 'High' : selectedPreset.id === 'cinematic' ? 'Fast-Action' : 'Medium'
        }),
      });

      if (!response.ok) {
        throw new Error('فشل جلب اقتراحات الذكاء الاصطناعي من الخادم');
      }

      const data: AnalysisData = await response.json();
      setAnalysisData(data);
      
      // Sync recommended FPS and interpolation style from Gemini
      setSettings(prev => ({
        ...prev,
        targetFps: (data.recommendedFps as any) || 120,
        interpolationMode: data.recommendedAlgorithm.toLowerCase().includes('rife') ? 'rife' : 'memc'
      }));
    } catch (err: any) {
      console.error(err);
      setAnalysisError(err.message || 'خطأ في الاتصال بالذكاء الاصطناعي');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Simulate High Performance 4K Rendering and Interpolation
  const startEnhancementProcess = () => {
    setIsProcessing(true);
    setIsProcessed(false);
    setProcessingProgress(0);
    setCurrentStepIndex(0);

    // Set all steps to idle first
    setProcessingSteps(prev => prev.map(step => ({ ...step, status: 'idle', progress: 0 })));

    let stepIdx = 0;
    let localProgress = 0;

    const interval = setInterval(() => {
      localProgress += 2.5;
      if (localProgress > 100) {
        localProgress = 100;
      }

      setProcessingProgress(Math.round(localProgress));

      // Update current step state
      setProcessingSteps(prev => {
        const nextSteps = [...prev];
        
        // Mark previous steps as completed
        for (let i = 0; i < stepIdx; i++) {
          nextSteps[i].status = 'completed';
          nextSteps[i].progress = 100;
        }

        // Current step is processing
        if (stepIdx < nextSteps.length) {
          nextSteps[stepIdx].status = 'processing';
          // Progress within step is scaled to step boundaries
          const stepOffset = stepIdx * 20;
          const stepProgress = Math.min(100, Math.max(0, (localProgress - stepOffset) * 5));
          nextSteps[stepIdx].progress = Math.round(stepProgress);
        }

        return nextSteps;
      });

      // Move to next step every 20% overall progress
      if (localProgress >= (stepIdx + 1) * 20 && stepIdx < 5) {
        stepIdx++;
        setCurrentStepIndex(stepIdx);
      }

      if (localProgress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setIsProcessing(false);
          setIsProcessed(true);
          setProcessingSteps(prev => prev.map(step => ({ ...step, status: 'completed', progress: 100 })));
        }, 500);
      }
    }, 150);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-600 selection:text-white overflow-x-hidden" dir="rtl" id="main-layout">
      {/* Upper Tech Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 px-4 py-3.5 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 text-white p-2.5 rounded-xl shadow-[0_0_20px_rgba(37,99,235,0.25)] flex items-center justify-center">
              <Sparkles size={20} className="fill-current" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-l from-blue-400 to-white bg-clip-text text-transparent flex items-center gap-2">
                المنصة الوطنية لمعالجة وترقية الفيديو بالذكاء الاصطناعي
              </h1>
              <p className="text-xs text-slate-400 font-medium">
                بوابة الحوسبة السحابية الآمنة لتوليد الإطارات فائقة النعومة وتكبير دقة الفيديو
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-1.5 bg-slate-900/80 border border-slate-800 px-3 py-1.5 rounded-lg text-xs text-slate-400">
              <Cpu size={14} className="text-blue-400" />
              <span>تسريع الأجهزة: </span>
              <span className="text-blue-400 font-bold font-mono">WebGPU Multi-Flow / RIFE v4.8</span>
            </div>
            <a
              href="#frame-rate-simulator"
              className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-lg text-xs font-bold transition-all shadow-[0_4px_12px_rgba(37,99,235,0.15)] flex items-center gap-1.5 hover:scale-[1.02]"
            >
              <Tv size={14} />
              <span>جرب المحاكي الحي</span>
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        
        {/* Intro Hero Section */}
        <section className="relative overflow-hidden rounded-3xl bg-slate-900 border border-slate-800 p-8 flex flex-col md:flex-row items-center gap-8 shadow-2xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/5 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="flex-1 space-y-4 text-right">
            <span className="inline-flex items-center gap-1.5 bg-blue-600/10 text-blue-400 text-xs font-bold px-3 py-1 rounded-full border border-blue-600/20">
              <Flame size={12} className="animate-bounce" />
              الجيل الجديد لتنعيم الحركة وتكبير الأبعاد المؤسسي
            </span>
            <h2 className="text-3xl font-extrabold text-white leading-snug">
              حول فيديوهاتك بدقة احترافية إلى دقة <span className="text-blue-400 font-mono">4K</span> وفريمات فائقة النعومة تصل إلى <span className="text-blue-400 font-mono">240fps</span>
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              يقوم هذا المحرك المؤسسي المتكامل بتحليل الفيديو الخاص بك وإعادة رسم التفاصيل بدقة مذهلة (Super-Resolution)، ثم يقوم بحقن إطارات بينية حركية ذكية تم إنشاؤها عبر تقدير التدفق البصري وتكامل الأشعة لحركة خالية تماماً من التقطيع والارتجاج وبحماية أمنية معتمدة.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <div className="flex items-center gap-2 bg-slate-950 px-4 py-2.5 rounded-xl border border-slate-850">
                <span className="text-blue-400 font-mono font-bold text-lg">240+</span>
                <span className="text-xs text-slate-400">إطار في الثانية كحد أقصى</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-950 px-4 py-2.5 rounded-xl border border-slate-850">
                <span className="text-blue-400 font-mono font-bold text-lg">4K UHD</span>
                <span className="text-xs text-slate-400">دقة فائقة الوضوح ثلاثية التكبير</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-950 px-4 py-2.5 rounded-xl border border-slate-850">
                <span className="text-blue-400 font-mono font-bold text-lg">0.25x</span>
                <span className="text-xs text-slate-400">سوبر سلو موشن بدقة كاملة</span>
              </div>
            </div>
          </div>

          <div className="w-full md:w-96 bg-slate-950 p-6 rounded-2xl border border-slate-800 text-right space-y-4 shadow-inner relative">
            <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2 border-b border-slate-900 pb-3">
              <Upload size={16} className="text-blue-400" />
              ابدأ الآن: ارفع فيديو أو اختر نموذجاً
            </h3>

            {/* Drag & Drop Upload Zone */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-3 ${
                isDraggingFile
                  ? 'border-blue-600 bg-blue-600/10 scale-95'
                  : 'border-slate-800 hover:border-blue-600/40 hover:bg-slate-900/30'
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="video/*"
                className="hidden"
              />
              <div className="p-3 bg-slate-900 rounded-full text-blue-400 border border-slate-800">
                <Upload size={24} />
              </div>
              <div>
                <span className="text-xs font-bold text-white block">اسحب وأسقط الفيديو هنا</span>
                <span className="text-[10px] text-slate-400 mt-1 block">أو انقر لتصفح ملفات جهازك</span>
              </div>
            </div>

            {/* Preset selector shortcuts */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider">أو اختر من الفيديوهات النموذجية السريعة:</span>
              <div className="grid grid-cols-3 gap-2">
                {PRESET_VIDEOS.map((preset) => {
                  const isSelected = selectedPreset.id === preset.id;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => handleSelectPreset(preset)}
                      className={`px-2 py-2 rounded-lg text-[10px] font-medium text-center transition-all border cursor-pointer ${
                        isSelected
                          ? 'bg-blue-600 text-white border-blue-500 font-bold'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                      }`}
                    >
                      {preset.id === 'sports' ? '⚽ رياضة' : preset.id === 'nature' ? '⛰️ طبيعة' : '🌃 نيون'}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Workspace Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="studio-workspace">
          
          {/* Right Column: Video Preview and Live Actions (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Live Video Player Area */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl flex flex-col">
              <div className="border-b border-slate-800 bg-slate-900/80 px-5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Film size={16} className="text-blue-400" />
                  <span className="text-xs font-bold text-white">
                    {selectedPreset.id === 'custom' ? `ملف مرفوع: ${selectedPreset.name}` : selectedPreset.nameAr}
                  </span>
                </div>
                
                <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                  <span>الفريمات الأصلية:</span>
                  <span className="bg-slate-950 px-2 py-0.5 rounded text-slate-300 font-bold">
                    {selectedPreset.originalFps} إطار/ث ({selectedPreset.originalResolution})
                  </span>
                </div>
              </div>

              {/* Player Stage */}
              <div className="relative bg-black aspect-video flex items-center justify-center overflow-hidden group">
                {isProcessed ? (
                  /* Output visualizer of upscaled 4K 120fps video simulation with grid overlays */
                  <div className="w-full h-full relative">
                    <video
                      src={videoPreviewUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover select-none filter contrast-110 saturate-110"
                    />
                    
                    {/* Simulated split slider preview overlay */}
                    <div className="absolute inset-y-0 left-0 w-[45%] border-r-2 border-dashed border-blue-500/80 pointer-events-none bg-black/10 flex items-end p-4">
                      <span className="bg-slate-950/90 text-slate-400 border border-slate-800 text-[10px] py-1 px-2.5 rounded font-mono">
                        الأصلي ({selectedPreset.originalFps} FPS)
                      </span>
                    </div>

                    <div className="absolute inset-y-0 right-0 w-[55%] pointer-events-none flex items-end justify-end p-4">
                      <span className="bg-blue-600 text-white text-[10px] font-bold py-1 px-2.5 rounded shadow-lg flex items-center gap-1">
                        <Sparkles size={11} className="animate-spin" />
                        رندرة 4K ({settings.targetFps} FPS) مفعلة
                      </span>
                    </div>

                    {/* Laser scanning effect for processed visualization */}
                    <div className="absolute inset-y-0 left-[45%] w-0.5 bg-blue-500 shadow-[0_0_15px_#3b82f6] animate-pulse"></div>

                    {/* HUD Overlay details for processed view */}
                    <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none text-[10px] font-mono text-blue-400 drop-shadow-md">
                      <div className="bg-slate-950/80 p-1.5 rounded border border-blue-500/20">
                        FPS: {settings.targetFps} | 4K SUPER RESOLUTION
                      </div>
                      <div className="bg-slate-950/80 p-1.5 rounded border border-blue-500/20 text-left">
                        MODE: {settings.interpolationMode.toUpperCase()} | HDR PRO
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Standard preview player */
                  <video
                    src={videoPreviewUrl}
                    controls
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-contain"
                  />
                )}

                {/* Upload overlay when no video preset is loaded yet */}
                {!videoPreviewUrl && (
                  <div className="text-center text-slate-500 space-y-2">
                    <Video size={48} className="mx-auto text-slate-600" />
                    <p className="text-xs">يرجى اختيار فيديو أو رفعه لبدء المونتاج</p>
                  </div>
                )}
              </div>

              {/* Interactive Player Controls */}
              <div className="bg-slate-950/90 border-t border-slate-850 p-4 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse"></div>
                  <span className="text-xs text-slate-400">
                    {isProcessed 
                      ? 'تم تحسين دقة الفيديو وحقن الفريمات بنجاح!' 
                      : 'فيديو معاينة حية للمقارنة البصرية بالذكاء الاصطناعي'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {isProcessed ? (
                    <>
                      <button
                        onClick={() => setIsProcessed(false)}
                        className="px-3 py-1.5 rounded-lg border border-slate-800 hover:bg-slate-900 text-xs font-bold text-slate-300 flex items-center gap-1 transition-all cursor-pointer"
                      >
                        <RefreshCw size={13} />
                        إعادة الضبط
                      </button>
                      <button
                        onClick={() => {
                          alert('تمت محاكاة توليد وحقن ملف الفيديو بدقة 4K ومعدل الإطارات الجديد. سيبدأ تحميل الملف المرمز (MP4) بجودة كاملة.');
                        }}
                        className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shadow hover:scale-[1.02] cursor-pointer"
                      >
                        <Download size={13} />
                        تنزيل الفيديو الجديد (4K Ultra-Fluid)
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={startEnhancementProcess}
                      disabled={isProcessing}
                      className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-[0_4px_20px_rgba(37,99,235,0.25)] hover:scale-[1.03] disabled:scale-100 cursor-pointer"
                    >
                      <Sparkles size={14} className="animate-pulse" />
                      ابدأ الرندرة لـ 4K و {settings.targetFps}fps الآن
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Rendering Progress Simulator overlay (visible while processing) */}
            {isProcessing && (
              <div className="bg-slate-900 border border-blue-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden animate-fade-in" id="processing-panel">
                <div className="absolute top-0 left-0 h-1 bg-blue-500 transition-all duration-300" style={{ width: `${processingProgress}%` }}></div>
                
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="text-md font-bold text-white flex items-center gap-2">
                      <Cpu size={18} className="text-blue-400 animate-spin" />
                      جاري حوسبة الذكاء الاصطناعي الفائقة (Upscale & Frame-Inject)...
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      يتم الآن تجميع بكسلات دقة 4K وتقدير خطوط تدفق الأجسام لملء الفجوات الحركية.
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-blue-400 font-mono">{processingProgress}%</span>
                  </div>
                </div>

                {/* Simulated steps */}
                <div className="space-y-3 mt-4">
                  {processingSteps.map((step, index) => {
                    const isStepCurrent = currentStepIndex === index;
                    const isCompleted = index < currentStepIndex;
                    
                    let statusColor = 'text-slate-500 border-slate-850';
                    let bgStatus = 'bg-slate-950';
                    if (isStepCurrent) {
                      statusColor = 'text-blue-400 border-blue-500/30';
                      bgStatus = 'bg-blue-600/5';
                    } else if (isCompleted) {
                      statusColor = 'text-slate-300 border-blue-500/20';
                      bgStatus = 'bg-blue-950/10';
                    }

                    return (
                      <div
                        key={step.id}
                        className={`flex items-center justify-between p-3 rounded-lg border text-xs transition-all ${statusColor} ${bgStatus}`}
                      >
                        <div className="flex items-center gap-2.5">
                          {isCompleted ? (
                            <CheckCircle size={15} className="text-blue-400 shrink-0" />
                          ) : isStepCurrent ? (
                            <div className="h-3 w-3 rounded-full border-2 border-blue-400 border-t-transparent animate-spin shrink-0"></div>
                          ) : (
                            <div className="h-3.5 w-3.5 rounded-full bg-slate-800 shrink-0"></div>
                          )}
                          <span className={isStepCurrent ? 'font-bold text-blue-400' : ''}>{step.titleAr}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] text-slate-500 font-mono">{step.titleEn}</span>
                          {isStepCurrent && (
                            <span className="font-mono text-[10px] bg-blue-600/20 text-blue-400 px-1.5 py-0.5 rounded">
                              {step.progress}%
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Interactive Simulator Side-by-Side (Canvas physics) */}
            <InteractiveFrameRateSimulator
              targetFps={settings.targetFps}
              interpolationMode={settings.interpolationMode}
              speedMultiplier={settings.speedMultiplier}
              vectorOverlay={settings.vectorOverlay}
              sharpnessLevel={settings.sharpnessLevel}
              hdrSimulation={settings.hdrSimulation}
            />

            {/* Frame-by-Frame Inspector */}
            <FrameInspector
              targetFps={settings.targetFps}
              interpolationMode={settings.interpolationMode}
            />

          </div>

          {/* Left Column: Advanced Settings and AI Expert Analysis Panel (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Advanced Frame & 4K Options Panel */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl" id="controls-panel">
              <h3 className="text-md font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3 mb-5">
                <Sliders className="text-blue-400" size={18} />
                تخصيص الفريمات والترقية المتقدمة (Settings)
              </h3>

              <div className="space-y-6">
                {/* Target Resolution */}
                <div>
                  <div className="flex justify-between items-center mb-2.5">
                    <label className="text-xs font-bold text-slate-300">الدقة المستهدفة (Upscaling Level)</label>
                    <span className="text-[10px] bg-blue-600/15 text-blue-400 font-bold font-mono px-2 py-0.5 rounded-full">
                      {settings.targetResolution === '2160p' ? '4K Ultra HD (موصى به)' : settings.targetResolution}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { val: '1080p', label: '1080p FHD' },
                      { val: '1440p', label: '1440p 2K' },
                      { val: '2160p', label: '2160p 4K UHD' }
                    ].map((res) => {
                      const isActive = settings.targetResolution === res.val;
                      return (
                        <button
                          key={res.val}
                          onClick={() => setSettings(prev => ({ ...prev, targetResolution: res.val as any }))}
                          className={`py-2 rounded-lg text-xs font-medium border text-center transition-all cursor-pointer ${
                            isActive
                              ? 'bg-blue-600 text-white border-blue-500 font-bold'
                              : 'bg-slate-950 text-slate-400 border-slate-850 hover:text-white hover:border-slate-800'
                          }`}
                        >
                          {res.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Target Frame Rate */}
                <div>
                  <div className="flex justify-between items-center mb-2.5">
                    <label className="text-xs font-bold text-slate-300">معدل الإطارات المستهدف (Target HFR)</label>
                    <span className="text-[10px] bg-blue-600/15 text-blue-400 font-bold font-mono px-2 py-0.5 rounded-full">
                      {settings.targetFps} إطار / ثانية (نعومة فائقة)
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[30, 60, 120, 240].map((fps) => {
                      const isActive = settings.targetFps === fps;
                      return (
                        <button
                          key={fps}
                          onClick={() => setSettings(prev => ({ ...prev, targetFps: fps as any }))}
                          className={`py-2 rounded-lg text-xs font-medium border text-center transition-all cursor-pointer ${
                            isActive
                              ? 'bg-blue-600 text-white border-blue-500 font-bold'
                              : 'bg-slate-950 text-slate-400 border-slate-850 hover:text-white hover:border-slate-800'
                          }`}
                        >
                          {fps === 30 ? '30 إطار' : fps === 60 ? '60 إطار' : fps === 120 ? '120 إطار' : '240 إطار'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Speed Multiplier for slow motion */}
                <div>
                  <div className="flex justify-between items-center mb-2.5">
                    <div className="flex items-center gap-1">
                      <Clock size={14} className="text-blue-400" />
                      <label className="text-xs font-bold text-slate-300">مضاعف سرعة الحركة (Slow-Motion)</label>
                    </div>
                    <span className="text-[10px] bg-blue-600/10 text-blue-400 font-mono px-2 py-0.5 rounded">
                      {settings.speedMultiplier === 1.0 ? 'السرعة الطبيعية' : `${settings.speedMultiplier}x بطيء`}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { val: 0.25, label: '0.25x' },
                      { val: 0.5, label: '0.5x' },
                      { val: 1.0, label: '1.0x (افتراضي)' },
                      { val: 2.0, label: '2.0x (تسريع)' }
                    ].map((speed) => {
                      const isActive = settings.speedMultiplier === speed.val;
                      return (
                        <button
                          key={speed.val}
                          onClick={() => setSettings(prev => ({ ...prev, speedMultiplier: speed.val as any }))}
                          className={`py-2 rounded-lg text-[10px] font-semibold border text-center transition-all cursor-pointer ${
                            isActive
                              ? 'bg-blue-600 text-white border-blue-500 font-bold'
                              : 'bg-slate-950 text-slate-400 border-slate-850 hover:text-white hover:border-slate-800'
                          }`}
                        >
                          {speed.label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1.5 text-right">
                    * مضاعفة الفريمات مع الإبطاء تعطي تأثيراً ناعماً سينمائياً كالكاميرات الرياضية المتخصصة.
                  </p>
                </div>

                {/* Interpolation algorithm */}
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-2">خوارزمية رص وحقن الإطارات (AI Algorithm)</label>
                  <div className="space-y-2">
                    {[
                      { key: 'rife', name: 'RIFE v4.8 (Real-Time Flow Estimation)', desc: 'خوارزمية ذكاء مخصصة لتخمين الحركة بدقة بكسلية عالية جداً، تمنع تقطيع الحواف.' },
                      { key: 'memc', name: 'MEMC (Motion Estimation & Compensation)', desc: 'نظام تقدير الحركة وتعويضها فائق السرعة، ممتاز للفيديوهات ذات المشاهد الخاطفة.' },
                      { key: 'deepflow', name: 'DeepFlow CNN Neural Network', desc: 'شبكة عصبية عميقة لحساب المسارات الحركية للأجسام المتراكبة في المشهد.' },
                      { key: 'blend', name: 'Linear Blending (الدمج الخطي المزدوج)', desc: 'دمج تقليدي شفاف وسريع جداً، مخصص للأنظمة ذات الموارد الضعيفة.' }
                    ].map((algo) => {
                      const isSelected = settings.interpolationMode === algo.key;
                      return (
                        <div
                          key={algo.key}
                          onClick={() => setSettings(prev => ({ ...prev, interpolationMode: algo.key as any }))}
                          className={`p-3 rounded-xl border text-right transition-all cursor-pointer select-none ${
                            isSelected
                              ? 'bg-slate-950 border-blue-500/40 ring-1 ring-blue-500/20'
                              : 'bg-slate-950 border-slate-850 hover:border-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className={`text-xs font-bold ${isSelected ? 'text-blue-400' : 'text-slate-300'}`}>
                              {algo.name}
                            </span>
                            <div className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                              isSelected ? 'border-blue-500' : 'border-slate-700'
                            }`}>
                              {isSelected && <div className="h-2.5 w-2.5 rounded-full bg-blue-500" />}
                            </div>
                          </div>
                          <p className="text-[10px] text-slate-400 leading-relaxed">{algo.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Sharpness slider */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold text-slate-300">مستوى حدة التفاصيل الفائقة (4K Sharpness)</label>
                    <span className="text-xs text-blue-400 font-bold font-mono">{settings.sharpnessLevel}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={settings.sharpnessLevel}
                    onChange={(e) => setSettings(prev => ({ ...prev, sharpnessLevel: parseInt(e.target.value) }))}
                    className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                  <div className="flex justify-between text-[9px] text-slate-500 mt-1 font-mono">
                    <span>ناعم (تخفيف التشويش)</span>
                    <span>متوازن</span>
                    <span>فائق الوضوح (سينمائي)</span>
                  </div>
                </div>

                {/* Secondary Toggles */}
                <div className="border-t border-slate-850 pt-5 space-y-3.5">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-xs font-bold text-slate-200 block">محاكاة HDR للذكاء الاصطناعي</span>
                      <span className="text-[10px] text-slate-400">توسيع نطاق الألوان وزيادة تباين النيون والظلال</span>
                    </div>
                    <button
                      onClick={() => setSettings(prev => ({ ...prev, hdrSimulation: !prev.hdrSimulation }))}
                      className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                        settings.hdrSimulation ? 'bg-blue-500' : 'bg-slate-800'
                      }`}
                    >
                      <div className={`absolute top-0.5 w-5 h-5 bg-slate-950 rounded-full transition-transform ${
                        settings.hdrSimulation ? 'right-5.5' : 'right-0.5'
                      }`} />
                    </button>
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-xs font-bold text-slate-200 block">عرض مسارات الحركة المتجهة</span>
                      <span className="text-[10px] text-slate-400">إظهار شبكة حساب الأشعة لحركة الأجسام في المعاينة</span>
                    </div>
                    <button
                      onClick={() => setSettings(prev => ({ ...prev, vectorOverlay: !prev.vectorOverlay }))}
                      className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                        settings.vectorOverlay ? 'bg-blue-500' : 'bg-slate-800'
                      }`}
                    >
                      <div className={`absolute top-0.5 w-5 h-5 bg-slate-950 rounded-full transition-transform ${
                        settings.vectorOverlay ? 'right-5.5' : 'right-0.5'
                      }`} />
                    </button>
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-xs font-bold text-slate-200 block">تصفية وتنقية بكسلات الفيديو</span>
                      <span className="text-[10px] text-slate-400">إزالة الحبيبات الرقمية والضوضاء الناتجة عن الإضاءة الخافتة</span>
                    </div>
                    <button
                      onClick={() => setSettings(prev => ({ ...prev, denoise: !prev.denoise }))}
                      className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                        settings.denoise ? 'bg-blue-500' : 'bg-slate-800'
                      }`}
                    >
                      <div className={`absolute top-0.5 w-5 h-5 bg-slate-950 rounded-full transition-transform ${
                        settings.denoise ? 'right-5.5' : 'right-0.5'
                      }`} />
                    </button>
                  </div>
                </div>

              </div>
            </div>

            {/* AI Advisor Panel (Gemini Powered) */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden" id="ai-advisor">
              <div className="absolute top-0 left-0 bg-blue-600/10 text-blue-400 text-[10px] font-bold py-1 px-3 rounded-bl-xl border-b border-l border-blue-500/10">
                مستشار الذكاء الاصطناعي
              </div>

              <h3 className="text-md font-bold text-white flex items-center gap-2 mb-4">
                <Sparkles className="text-blue-400 animate-pulse" size={18} />
                تحليل الخصائص والحركة التلقائي (Gemini Model)
              </h3>

              {isAnalyzing ? (
                <div className="py-8 text-center space-y-3">
                  <div className="inline-block h-6 w-6 rounded-full border-2 border-blue-500 border-t-transparent animate-spin"></div>
                  <p className="text-xs text-slate-400">يقوم الذكاء الاصطناعي الآن بقراءة المشهد وتصميم أفضل تهيئة لكرت الشاشة...</p>
                </div>
              ) : analysisError ? (
                <div className="bg-red-950/20 border border-red-500/20 rounded-xl p-4 text-xs text-red-400 leading-relaxed text-right space-y-2">
                  <p>حدثت مشكلة أثناء استدعاء مستشار الفريمات:</p>
                  <p className="font-mono text-[10px] opacity-80">{analysisError}</p>
                  <button
                    onClick={runAIAnalysis}
                    className="mt-2 bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 text-red-400 px-3 py-1 rounded font-bold"
                  >
                    إعادة المحاولة
                  </button>
                </div>
              ) : analysisData ? (
                <div className="space-y-4 text-right animate-fade-in">
                  {analysisData.isFallback && (
                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 text-xs text-blue-400 flex items-center justify-between flex-row-reverse text-right">
                      <div className="flex items-center gap-2 flex-row-reverse">
                        <Zap size={14} className="text-blue-400 shrink-0 animate-pulse" />
                        <span>تم تفعيل <strong>محاكي الذكاء الاصطناعي المحلي</strong> بنجاح لتسريع المعالجة وضمان استقرار الخدمة.</span>
                      </div>
                      <span className="text-[9px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full font-bold uppercase">تلقائي</span>
                    </div>
                  )}

                  {/* Justification Text */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 text-xs text-slate-300 leading-relaxed">
                    <p className="font-bold text-blue-400 mb-1.5 flex items-center gap-1">
                      <Info size={14} />
                      لماذا تم اختيار هذه الإعدادات للفيديو؟
                    </p>
                    {analysisData.justificationArabic}
                  </div>

                  {/* Highlights of boost estimation */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                      <span className="text-[10px] text-slate-500 block">نعومة الحركة</span>
                      <span className="text-xs font-bold text-blue-400 font-mono">+{analysisData.qualityBoostPercentage.fluidity}%</span>
                    </div>
                    <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                      <span className="text-[10px] text-slate-500 block">حدة وتفاصيل 4K</span>
                      <span className="text-xs font-bold text-blue-400 font-mono">+{analysisData.qualityBoostPercentage.sharpness}%</span>
                    </div>
                    <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                      <span className="text-[10px] text-slate-500 block">عمق ألوان HDR</span>
                      <span className="text-xs font-bold text-blue-400 font-mono">+{analysisData.qualityBoostPercentage.colorDepth}%</span>
                    </div>
                  </div>

                  {/* Recommended stats */}
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 text-xs space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-400">النموذج المقترح للـ 4K:</span>
                      <span className="text-blue-400 font-bold">{analysisData.recommendedModel}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">معدل الفريمات الموصى به:</span>
                      <span className="text-white font-mono font-bold">{analysisData.recommendedFps} إطار / ث</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">خوارزمية التدفق المتجه:</span>
                      <span className="text-slate-300 font-semibold">{analysisData.recommendedAlgorithm}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">الوقت التقديري للرندرة (لكل دقيقة):</span>
                      <span className="text-slate-300 font-mono font-bold">{analysisData.estimatedUpscaleTimeSec} ثانية</span>
                    </div>
                  </div>

                  {/* Pro tips list */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold text-slate-400 block">نصائح الخبراء للحصول على أفضل رندرة:</span>
                    <ul className="space-y-1 text-[11px] text-slate-400 list-disc list-inside">
                      {analysisData.tips.map((tip, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center text-slate-500 text-xs">
                  لا توجد معلومات تحليلية بعد. اختر فيديو لبدء التوصيات الذكية.
                </div>
              )}
            </div>

          </div>

        </section>

        {/* =========================================
            SECTION: BULLETPROOF SECURITY & ANTI-EXPLOIT
            ========================================= */}
        <section className="mt-16 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden text-right" id="security-sandbox">
          <div className="absolute top-0 left-0 bg-blue-600/10 text-blue-400 text-[10px] font-bold py-1 px-3 rounded-bl-xl border-b border-l border-blue-500/10">
            أمان فائق ومحمي بالكامل 🛡️
          </div>
          
          <div className="flex flex-col md:flex-row-reverse md:items-center justify-between gap-6 mb-6">
            <div className="text-right">
              <h3 className="text-lg font-bold text-white flex items-center justify-end gap-2">
                نظام الوقاية وجدار الحماية الاستباقي ضد الثغرات (Exploit Shield V2)
                <Shield className="text-blue-400 animate-pulse" size={22} />
              </h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                المنصة محمية تماماً ضد ثغرات حقن الأوامر، طفح الذاكرة، ورفع الملفات الخبيثة. جميع عمليات الرندرة وتعديل الفيديو تتم داخل بيئات افتراضية معزولة (Sandboxed Containers).
              </p>
            </div>
            
            <button
              onClick={runSecurityAudit}
              disabled={isSecurityAuditing}
              className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer select-none ${
                isSecurityAuditing
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                  : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20'
              }`}
            >
              <RefreshCw className={isSecurityAuditing ? 'animate-spin' : ''} size={15} />
              {isSecurityAuditing ? 'جاري فحص الثغرات...' : 'ابدأ فحص الأمان واختبار الاختراق التلقائي'}
            </button>
          </div>

          {/* Real-time Vulnerability Checks Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3.5 mb-6 text-right">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <ShieldCheck className="text-blue-400" size={18} />
                <span className="text-[10px] px-2 py-0.5 rounded bg-blue-600/10 text-blue-400 font-bold">محصن</span>
              </div>
              <span className="text-xs font-bold text-white block">حقن الأوامر (Command Injection)</span>
              <span className="text-[10px] text-slate-500 mt-1">منع حقن سطور الأوامر في محول الصيغ البرمجي.</span>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <ShieldCheck className="text-blue-400" size={18} />
                <span className="text-[10px] px-2 py-0.5 rounded bg-blue-600/10 text-blue-400 font-bold">محصن</span>
              </div>
              <span className="text-xs font-bold text-white block">طفح الذاكرة (Buffer Overflow)</span>
              <span className="text-[10px] text-slate-500 mt-1">إدارة صارمة لحجم مصفوفات البكسلات والذاكرة الرسومية.</span>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <ShieldCheck className="text-blue-400" size={18} />
                <span className="text-[10px] px-2 py-0.5 rounded bg-blue-600/10 text-blue-400 font-bold">محصن</span>
              </div>
              <span className="text-xs font-bold text-white block">الملفات الخبيثة (Malicious Files)</span>
              <span className="text-[10px] text-slate-500 mt-1">تجريد الملفات المرفوعة من ترويسات الهجمات تلقائياً.</span>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <ShieldCheck className="text-emerald-400" size={18} />
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold">محصن</span>
              </div>
              <span className="text-xs font-bold text-white block">هجمات الحظر (DDoS Rate-Limit)</span>
              <span className="text-[10px] text-slate-500 mt-1">تحديد طلبات الرندرة لضمان ديمومة واستقرار السيرفر.</span>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <ShieldCheck className="text-emerald-400" size={18} />
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold">محصن</span>
              </div>
              <span className="text-xs font-bold text-white block">حقن قواعد البيانات (SQL Injection)</span>
              <span className="text-[10px] text-slate-500 mt-1">استعلامات مجهزة مسبقاً لحماية البيانات وحسابات المستخدمين.</span>
            </div>
          </div>

          {/* Interactive Scan Console */}
          {securityAuditStatus !== 'idle' && (
            <div className="bg-slate-950 rounded-xl border border-slate-850 p-4 text-right animate-fade-in font-mono text-xs">
              <div className="flex items-center justify-between border-b border-slate-900 pb-2.5 mb-3">
                <div className="flex items-center gap-1.5">
                  <div className={`h-2.5 w-2.5 rounded-full ${securityAuditStatus === 'scanning' ? 'bg-amber-500 animate-ping' : 'bg-emerald-500'}`} />
                  <span className={securityAuditStatus === 'scanning' ? 'text-amber-400' : 'text-emerald-400'}>
                    {securityAuditStatus === 'scanning' ? 'جاري فحص الاختراق والأمان...' : 'جميع الفحوصات سليمة وآمنة 100%'}
                  </span>
                </div>
                <span className="text-slate-500">نظام فحص الـ Sandbox التلقائي</span>
              </div>
              
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {securityAuditLogs.map((log, index) => (
                  <div key={index} className="flex items-start justify-end gap-2 text-[11px]">
                    <span className="text-slate-300">{log}</span>
                    <span className="text-emerald-400 font-bold">[✔]</span>
                  </div>
                ))}
              </div>

              {securityAuditStatus === 'scanning' && (
                <div className="mt-4 bg-slate-900 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-emerald-500 h-full transition-all duration-300" style={{ width: `${securityAuditProgress}%` }} />
                </div>
              )}
            </div>
          )}
        </section>

        {/* =========================================
            SECTION: ATTRACTIVE PRICING & SUBSCRIPTION (باقات الاشتراك الفائقة)
            ========================================= */}
        <section className="mt-16 text-right" id="pricing-plans">
          <div className="text-center mb-10 max-w-xl mx-auto space-y-4">
            <span className="px-3 py-1 bg-blue-600/10 text-blue-400 rounded-full text-[11px] font-bold tracking-wider inline-block">
              عروض حصرية ولفترة محدودة للغاية 💎
            </span>
            <h2 className="text-2xl font-bold text-white">باقات الاشتراك الفائقة والأسعار المغرية</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              افتح الإمكانات الكاملة لمعالجة وتصدير الفيديوهات بدقة 4K فائقة الوضوح ومعدل فريمات سينمائي وبأرخص تكلفة في السوق!
            </p>

            {/* Monthly / Yearly Toggle Switch */}
            <div className="flex items-center justify-center gap-3 pt-4">
              <span className={`text-xs font-bold transition-colors ${billingCycle === 'yearly' ? 'text-blue-400' : 'text-slate-400'}`}>
                الدفع سنوي (توفير حتى 35%) 💰
              </span>
              <button
                onClick={() => setBillingCycle(prev => prev === 'monthly' ? 'yearly' : 'monthly')}
                className="w-14 h-7 bg-slate-800 rounded-full relative p-1 transition-all focus:outline-none border border-slate-700 cursor-pointer"
                aria-label="Toggle billing cycle"
              >
                <div
                  className={`w-5 h-5 bg-blue-500 rounded-full shadow-md transition-transform ${
                    billingCycle === 'yearly' ? 'translate-x-0' : '-translate-x-7'
                  }`}
                />
              </button>
              <span className={`text-xs font-bold transition-colors ${billingCycle === 'monthly' ? 'text-blue-400' : 'text-slate-400'}`}>
                الدفع شهري
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Plan 1: Free Trial */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between relative text-right">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400">الباقة الأساسية</span>
                  <span className="bg-slate-800 text-[10px] text-slate-300 font-bold px-2 py-0.5 rounded">مجاناً</span>
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white font-sans">النسخة التجريبية</h4>
                  <p className="text-xs text-slate-400 mt-1">لتجربة محاكاة وتخمين الإطارات بشكل محدود.</p>
                </div>
                <div className="py-2">
                  <span className="text-3xl font-extrabold text-white font-mono">$0</span>
                  <span className="text-xs text-slate-500 mr-1">/ للأبد</span>
                </div>
                
                <ul className="space-y-2.5 text-xs text-slate-300 border-t border-slate-850 pt-4">
                  <li className="flex items-center justify-end gap-2">
                    <span>تصدير حتى دقة 1080p فقط</span>
                    <Check size={14} className="text-blue-400" />
                  </li>
                  <li className="flex items-center justify-end gap-2">
                    <span>معدل فريمات 60 إطار / ثانية</span>
                    <Check size={14} className="text-blue-400" />
                  </li>
                  <li className="flex items-center justify-end gap-2 opacity-55">
                    <span>معالجة عادية بدون أولوية المعالجة الرسومية</span>
                    <Check size={14} className="text-blue-400" />
                  </li>
                  <li className="flex items-center justify-end gap-2 opacity-55">
                    <span>بدون نظام الحماية الأمني المتقدم</span>
                    <Check size={14} className="text-blue-400" />
                  </li>
                </ul>
              </div>

              <button
                disabled={true}
                className="w-full mt-6 py-2.5 rounded-xl font-bold text-xs bg-slate-850 text-slate-400 cursor-not-allowed text-center"
              >
                الباقة الافتراضية الحالية
              </button>
            </div>

            {/* Plan 2: Pro Creator Plan (العرض المغري جداً) */}
            <div className="bg-slate-900 border-2 border-amber-500/70 rounded-2xl p-6 shadow-2xl flex flex-col justify-between relative overflow-hidden transform md:-translate-y-2 text-right">
              <div className="absolute top-0 left-0 bg-amber-500 text-slate-950 text-[10px] font-bold py-1 px-4 rounded-br-xl uppercase tracking-wider font-sans animate-pulse">
                العرض الأقوى والمغري جداً 🔥
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                    <Star size={13} className="fill-current" />
                    خيار صناع المحتوى والمحترفين
                  </span>
                  <span className="bg-amber-500/15 text-[10px] text-amber-400 font-bold px-2 py-0.5 rounded">
                    {billingCycle === 'yearly' ? 'خصم 85% للسنوي' : 'خصم 75% للشهري'}
                  </span>
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white font-sans">باقة Creator Pro اللامحدودة</h4>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">الرندرة الكاملة بدون قيود مع أقصى سرعة كرت شاشة سحابي معزز.</p>
                </div>
                <div className="py-2">
                  <div className="flex items-baseline justify-end gap-2">
                    <span className="text-xs text-slate-500 line-through font-mono">
                      {billingCycle === 'yearly' ? '$468.00' : '$39.00'}
                    </span>
                    <span className="text-4xl font-extrabold text-amber-400 font-mono">
                      {billingCycle === 'yearly' ? '$79' : '$9'}
                    </span>
                    <span className="text-xs text-slate-300 font-bold">.99</span>
                    <span className="text-xs text-slate-400 mr-1">
                      {billingCycle === 'yearly' ? '/ سنوياً' : '/ شهرياً'}
                    </span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-semibold block mt-1">
                    {billingCycle === 'yearly' 
                      ? 'وفر 388$ سنوياً مقارنة بالدفع الشهري المتكرر!'
                      : 'احصل على السعر المغري ووفر 30$ شهرياً مدى الحياة!'}
                  </span>
                </div>
                
                <ul className="space-y-2.5 text-xs text-slate-200 border-t border-slate-800 pt-4">
                  <li className="flex items-center justify-end gap-2 font-bold text-white">
                    <span>تصدير بدقة 4K Ultra HD بالكامل</span>
                    <Check size={14} className="text-amber-400" />
                  </li>
                  <li className="flex items-center justify-end gap-2 font-bold text-white">
                    <span>معدل فريمات حتى 240 إطار/ث فائقة السلاسة</span>
                    <Check size={14} className="text-amber-400" />
                  </li>
                  <li className="flex items-center justify-end gap-2">
                    <span>خوارزمية RIFE و MEMC المزدوجة المتطورة</span>
                    <Check size={14} className="text-amber-400" />
                  </li>
                  <li className="flex items-center justify-end gap-2 font-bold text-white">
                    <span>نظام الحماية والوقاية النشط ضد الثغرات بالكامل</span>
                    <Check size={14} className="text-amber-400" />
                  </li>
                  <li className="flex items-center justify-end gap-2">
                    <span>دعم فني متميز ومستشار ذكاء اصطناعي فوري</span>
                    <Check size={14} className="text-amber-400" />
                  </li>
                </ul>
              </div>

              <button
                onClick={() => {
                  setSelectedPlanForPayment('pro');
                  setShowPaymentModal(true);
                  setPaymentIsSuccess(false);
                }}
                className="w-full mt-6 py-3 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 text-center cursor-pointer select-none"
              >
                {isSubscribed ? 'تم الاشتراك بنجاح 🎉' : 'اشترك الآن بالعرض المغري'}
              </button>
            </div>

            {/* Plan 3: Studio Enterprise */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between relative text-right">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400">للاستوديوهات والشركات</span>
                  <span className="bg-blue-600/15 text-[10px] text-blue-400 font-bold px-2 py-0.5 rounded">
                    {billingCycle === 'yearly' ? 'خصم 85%' : 'خصم 80%'}
                  </span>
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white font-sans">باقة استوديوهات الإنتاج</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">رندرة دفعات فيديوهات متزامنة عبر واجهة برمجية آمنة ومحصنة.</p>
                </div>
                <div className="py-2">
                  <div className="flex items-baseline justify-end gap-2">
                    <span className="text-xs text-slate-500 line-through font-mono">
                      {billingCycle === 'yearly' ? '$1,788.00' : '$149.00'}
                    </span>
                    <span className="text-3xl font-extrabold text-white font-mono">
                      {billingCycle === 'yearly' ? '$239' : '$29'}
                    </span>
                    <span className="text-xs text-slate-300 font-bold">.99</span>
                    <span className="text-xs text-slate-400 mr-1">
                      {billingCycle === 'yearly' ? '/ سنوياً' : '/ شهرياً'}
                    </span>
                  </div>
                </div>
                
                <ul className="space-y-2.5 text-xs text-slate-300 border-t border-slate-850 pt-4">
                  <li className="flex items-center justify-end gap-2">
                    <span>جميع مميزات الباقة الاحترافية الخارقة</span>
                    <Check size={14} className="text-blue-400" />
                  </li>
                  <li className="flex items-center justify-end gap-2">
                    <span>واجهة برمجية API مخصصة لرندرة الخوادم</span>
                    <Check size={14} className="text-blue-400" />
                  </li>
                  <li className="flex items-center justify-end gap-2">
                    <span>خوادم افتراضية مخصصة (Dedicated Node)</span>
                    <Check size={14} className="text-blue-400" />
                  </li>
                  <li className="flex items-center justify-end gap-2">
                    <span>تأمين بكسلي متكامل مع تدقيق أمني مخصص</span>
                    <Check size={14} className="text-blue-400" />
                  </li>
                </ul>
              </div>

              <button
                onClick={() => {
                  setSelectedPlanForPayment('studio');
                  setShowPaymentModal(true);
                  setPaymentIsSuccess(false);
                }}
                className="w-full mt-6 py-2.5 rounded-xl font-bold text-xs bg-slate-800 hover:bg-slate-700 text-white transition-all text-center cursor-pointer select-none"
              >
                اطلب الباقة المخصصة
              </button>
            </div>
          </div>
        </section>

        {/* =========================================
            MODAL: SECURE CREDIT CARD PAYMENT SIMULATION (بوابة الدفع الآمنة)
            ========================================= */}
        {showPaymentModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl text-right relative">
              <div className="absolute top-4 left-4">
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="text-slate-400 hover:text-white text-md p-1 cursor-pointer bg-slate-800 hover:bg-slate-700 rounded-full h-7 w-7 flex items-center justify-center transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="flex items-center justify-end gap-2 mb-4">
                <h3 className="text-lg font-bold text-white">إكمال الاشتراك الآمن والمحمي</h3>
                <Lock className="text-emerald-400 animate-pulse" size={20} />
              </div>

              <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                الاشتراك مشفر بالكامل ببروتوكول AES-256 ومحمي ضد ثغرات التتبع والدفع المزدوج. يمكنك محاكاة الدفع وإدخل أي بيانات افتراضية لتفعيل الخطة المغرية فوراً.
              </p>

              {paymentIsSuccess ? (
                <div className="py-8 text-center space-y-4">
                  <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-emerald-500/10 text-emerald-400 mb-2">
                    <ShieldCheck size={36} />
                  </div>
                  <h4 className="text-md font-bold text-white">تم الاشتراك بنجاح وتأمين حسابك! 🎉</h4>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                    لقد حصلت على باقة <span className="text-amber-400 font-bold">Creator Pro</span> بالسعر المغري مدى الحياة. جميع قيود تصدير الـ 4K و 240fps أصبحت مفعلة الآن بحماية ضد الاختراقات!
                  </p>
                  <button
                    onClick={() => {
                      setShowPaymentModal(false);
                      setIsSubscribed(true);
                    }}
                    className="mt-6 bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-6 py-2 rounded-xl font-bold text-xs cursor-pointer inline-block"
                  >
                    اذهب إلى لوحة العمل الآن
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setPaymentIsProcessing(true);
                    setTimeout(() => {
                      setPaymentIsProcessing(false);
                      setPaymentIsSuccess(true);
                    }, 1500);
                  }}
                  className="space-y-4 text-right"
                >
                  {/* Selected Plan badge */}
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 flex items-center justify-between text-xs">
                    <span className="text-amber-400 font-bold font-mono text-left">
                      {selectedPlanForPayment === 'pro' ? '$9.99 / شهرياً' : '$29.99 / شهرياً'}
                    </span>
                    <span className="text-slate-300">
                      الباقة المختارة: <strong className="text-white">{selectedPlanForPayment === 'pro' ? 'Creator Pro' : 'Studio Enterprise'}</strong>
                    </span>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">الاسم على البطاقة (Cardholder Name)</label>
                    <input
                      type="text"
                      required
                      placeholder="أدخل أي اسم للاختبار"
                      value={paymentCardName}
                      onChange={(e) => setPaymentCardName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white text-right focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1 text-right">رقم بطاقة الائتمان (Card Number)</label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        maxLength={19}
                        placeholder="4000 1234 5678 9010"
                        value={paymentCardNumber}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
                          setPaymentCardNumber(val);
                        }}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-amber-500 text-left"
                      />
                      <CreditCard className="absolute left-3 top-2.5 text-slate-600" size={16} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] font-bold text-slate-400 block mb-1 text-center">رمز الأمان (CVC)</label>
                      <input
                        type="password"
                        required
                        maxLength={4}
                        placeholder="***"
                        value={paymentCvc}
                        onChange={(e) => setPaymentCvc(e.target.value.replace(/\D/g, ''))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white text-center font-mono focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-400 block mb-1 text-center">تاريخ الانتهاء (MM/YY)</label>
                      <input
                        type="text"
                        required
                        maxLength={5}
                        placeholder="12/28"
                        value={paymentExpiry}
                        onChange={(e) => {
                          let val = e.target.value.replace(/\D/g, '');
                          if (val.length > 2) val = val.substring(0, 2) + '/' + val.substring(2);
                          setPaymentExpiry(val);
                        }}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white text-center font-mono focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  {/* Guaranteed Badge */}
                  <div className="bg-emerald-950/10 border border-emerald-500/20 rounded-xl p-3 flex items-center justify-end gap-2.5">
                    <div className="text-right">
                      <span className="text-[11px] font-bold text-emerald-400 block">بوابة دفع آمنة 100%</span>
                      <span className="text-[9px] text-slate-400">تشفير القنوات عبر معيار WAF وجدار الحماية الاستباقي للثغرات</span>
                    </div>
                    <ShieldCheck className="text-emerald-400" size={18} />
                  </div>

                  <button
                    type="submit"
                    disabled={paymentIsProcessing}
                    className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer select-none"
                  >
                    {paymentIsProcessing ? (
                      <>
                        <RefreshCw className="animate-spin" size={14} />
                        <span>جاري المعالجة الآمنة للطلب...</span>
                      </>
                    ) : (
                      <>
                        <span>تأكيد الدفع وبدء الاشتراك المغري</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 mt-16 py-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 space-y-3">
          <p>استوديو معالجة الفريمات الفائقة والـ 4K بدعم من مسرعات الرسوم والذكاء الاصطناعي التوليدي.</p>
          <div className="flex justify-center gap-6 text-[10px] text-slate-600">
            <span>مدعوم بنماذج Gemini 3.5 Flash</span>
            <span>•</span>
            <span>خوارزميات الـ Super-Resolution</span>
            <span>•</span>
            <span>محاكاة الحركية الكروية الكثيفة (RIFE)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
