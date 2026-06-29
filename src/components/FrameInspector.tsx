import React, { useState } from 'react';
import { Layers, HelpCircle, Activity, Sparkles, AlertCircle } from 'lucide-react';

interface FrameInspectorProps {
  targetFps: number;
  interpolationMode: string;
}

export default function FrameInspector({ targetFps, interpolationMode }: FrameInspectorProps) {
  const [selectedFrameIndex, setSelectedFrameIndex] = useState<number>(3); // Default to an interpolated frame

  // Total simulated frames in the sequence based on targetFps
  // If target is 60fps, we have 1 original for every 2 interpolated, etc.
  const getFramePattern = () => {
    switch (targetFps) {
      case 60:
        return [
          { type: 'original', num: '0100', time: '0.0ms' },
          { type: 'interpolated', num: '0101', time: '16.6ms' },
          { type: 'original', num: '0102', time: '33.3ms' },
          { type: 'interpolated', num: '0103', time: '50.0ms' },
          { type: 'original', num: '0104', time: '66.6ms' },
          { type: 'interpolated', num: '0105', time: '83.3ms' },
          { type: 'original', num: '0106', time: '100.0ms' },
        ];
      case 120:
        return [
          { type: 'original', num: '0100', time: '0.0ms' },
          { type: 'interpolated', num: '0101', time: '8.3ms' },
          { type: 'interpolated', num: '0102', time: '16.6ms' },
          { type: 'interpolated', num: '0103', time: '25.0ms' },
          { type: 'original', num: '0104', time: '33.3ms' },
          { type: 'interpolated', num: '0105', time: '41.6ms' },
          { type: 'interpolated', num: '0106', time: '50.0ms' },
          { type: 'interpolated', num: '0107', time: '58.3ms' },
          { type: 'original', num: '0108', time: '66.6ms' },
        ];
      case 240:
        return [
          { type: 'original', num: '0100', time: '0.0ms' },
          { type: 'interpolated', num: '0101', time: '4.1ms' },
          { type: 'interpolated', num: '0102', time: '8.3ms' },
          { type: 'interpolated', num: '0103', time: '12.5ms' },
          { type: 'interpolated', num: '0104', time: '16.6ms' },
          { type: 'interpolated', num: '0105', time: '20.8ms' },
          { type: 'interpolated', num: '0106', time: '25.0ms' },
          { type: 'interpolated', num: '0107', time: '29.1ms' },
          { type: 'original', num: '0108', time: '33.3ms' },
        ];
      default: // 30fps
        return [
          { type: 'original', num: '0100', time: '0.0ms' },
          { type: 'original', num: '0101', time: '33.3ms' },
          { type: 'original', num: '0102', time: '66.6ms' },
          { type: 'original', num: '0103', time: '100.0ms' },
        ];
    }
  };

  const frames = getFramePattern();
  // Safe bounds check
  const activeFrame = frames[selectedFrameIndex] || frames[0];

  const getAlgorithmName = () => {
    switch (interpolationMode) {
      case 'rife': return 'RIFE v4.8 (التقدير المتدفق للإطارات)';
      case 'memc': return 'MEMC (تخمين وتعويض الحركة الذكي)';
      case 'deepflow': return 'DeepFlow Net (الشبكة البصرية العميقة)';
      default: return 'Linear Blending (الدمج الخطي المزدوج)';
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl" id="frame-inspector">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Layers className="text-blue-400" size={20} />
            مستكشف الفريمات الدقيق (Frame-by-Frame Analyzer)
          </h3>
          <p className="text-slate-400 text-xs mt-1">
            عند إيقاف الفيديو، يمكنك تفحص كل إطار مضاف بدقة ومعرفة كيف قام الذكاء الاصطناعي ببناء تفاصيل حركته.
          </p>
        </div>
      </div>

      {/* Frame timeline filmstrip */}
      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 mb-6">
        <div className="flex items-center justify-between mb-2 text-[10px] text-slate-500 font-mono text-right">
          <span>التسلسل الزمني للفريمات (0.0ms - 100ms)</span>
          <span className="text-blue-400 font-bold">معدل التوليد: 1 إطار أصلي + {targetFps / 30 - 1} إطارات ذكية</span>
        </div>

        <div className="flex items-stretch gap-1.5 overflow-x-auto pb-2 scrollbar-thin">
          {frames.map((frame, index) => {
            const isSelected = selectedFrameIndex === index;
            const isInterpolated = frame.type === 'interpolated';

            return (
              <button
                key={index}
                onClick={() => setSelectedFrameIndex(index)}
                className={`flex-1 min-w-[65px] h-[75px] rounded-lg border p-1.5 flex flex-col justify-between text-right transition-all cursor-pointer ${
                  isSelected
                    ? isInterpolated
                      ? 'border-blue-500 bg-blue-950/20 ring-1 ring-blue-500/30'
                      : 'border-blue-500 bg-blue-950/20 ring-1 ring-blue-500/30'
                    : 'border-slate-800 bg-slate-900/40 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`w-2 h-2 rounded-full ${isInterpolated ? 'bg-blue-500' : 'bg-blue-400'}`}></span>
                  <span className="text-[9px] text-slate-500 font-mono">#{frame.num}</span>
                </div>

                <div className="text-right">
                  <div className={`text-[10px] font-bold ${isInterpolated ? 'text-blue-400' : 'text-blue-300'}`}>
                    {isInterpolated ? 'إطار مولد' : 'إطار أصلي'}
                  </div>
                  <div className="text-[9px] text-slate-400 font-mono">{frame.time}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid Inspector detail view */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pixel Zoom Comparison Simulation */}
        <div className="lg:col-span-7 bg-slate-950 rounded-xl border border-slate-800 p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3 text-xs">
            <span className="text-slate-400 font-medium">مقارنة التكبير المجهري (بكسل 400x)</span>
            <span className="text-[10px] font-mono text-slate-500">إصلاح وتنعيم الحواف الحركية</span>
          </div>

          <div className="grid grid-cols-2 gap-3 h-[180px]">
            {/* Blurry Low Res Micro-Grid */}
            <div className="bg-slate-900 rounded-lg border border-slate-800/60 p-3 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute inset-0 opacity-15" style={{
                backgroundImage: 'radial-gradient(circle, #ffffff 1.5px, transparent 1.5px)',
                backgroundSize: '12px 12px'
              }}></div>
              
              <div className="text-[10px] text-slate-400 font-bold z-10">قبل: الإطار الأصلي (بلوري)</div>
              
              <div className="flex justify-center items-center h-20 z-10">
                {/* Simulated blurry circle outline */}
                <div className="w-14 h-14 rounded-full border-[6px] border-slate-600/60 blur-[2px] animate-pulse"></div>
              </div>
              
              <div className="text-[9px] font-mono text-slate-500 text-center z-10">أطراف متعرجة وضبابية سرعة عالية</div>
            </div>

            {/* Sharp Super Res Micro-Grid */}
            <div className="bg-blue-950/10 rounded-lg border border-blue-500/20 p-3 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute inset-0 opacity-20" style={{
                backgroundImage: 'radial-gradient(circle, #3b82f6 1px, transparent 1px)',
                backgroundSize: '6px 6px'
              }}></div>

              <div className="text-[10px] text-blue-400 font-bold z-10 flex items-center gap-1">
                <Sparkles size={10} className="animate-spin" />
                بعد: ترقية 4K التنبؤية بالذكاء
              </div>

              <div className="flex justify-center items-center h-20 z-10">
                {/* Simulated sharp clear outline */}
                <div className="w-14 h-14 rounded-full border-[6px] border-blue-400 shadow-[0_0_12px_rgba(59,130,246,0.3)]"></div>
              </div>

              <div className="text-[9px] font-mono text-blue-400 text-center z-10">حواف هندسية حادة بفضل Super-Resolution</div>
            </div>
          </div>
          
          <div className="mt-3 flex gap-2 items-center bg-slate-900/40 p-2.5 rounded border border-slate-800/50 text-[10px] text-slate-400">
            <AlertCircle size={14} className="text-blue-400 shrink-0" />
            <span>يقوم المطور بمقارنة البكسلات السابقة واللاحقة لإنشاء حشو ناعم للجسيمات السريعة دون تشويه.</span>
          </div>
        </div>

        {/* Selected Frame Metrics Panel */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div className="bg-slate-950 rounded-xl border border-slate-800 p-4 h-full flex flex-col justify-between">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
              تفاصيل الإطار المحدد: #{activeFrame.num}
            </h4>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between pb-2 border-b border-slate-850">
                <span className="text-slate-500">طبيعة الإطار:</span>
                <span className={`font-bold ${activeFrame.type === 'interpolated' ? 'text-blue-400' : 'text-blue-400'}`}>
                  {activeFrame.type === 'interpolated' ? '✨ إطار ذكي مولد' : '📼 إطار أصلي (مفتاحي)'}
                </span>
              </div>

              <div className="flex justify-between pb-2 border-b border-slate-850">
                <span className="text-slate-500">الفارق الزمني الفعلي:</span>
                <span className="font-mono text-white">{activeFrame.time}</span>
              </div>

              <div className="flex justify-between pb-2 border-b border-slate-850">
                <span className="text-slate-500">خوارزمية الإدراج:</span>
                <span className="text-slate-300 font-semibold">{getAlgorithmName()}</span>
              </div>

              <div className="flex justify-between pb-2 border-b border-slate-850">
                <span className="text-slate-500">دقة التخمين البصري:</span>
                <span className="text-blue-400 font-mono font-bold">
                  {activeFrame.type === 'interpolated' ? '99.78%' : '100% (أصلي)'}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500">حجم توفير البيانات:</span>
                <span className="text-slate-300 font-mono font-semibold">
                  {activeFrame.type === 'interpolated' ? '4.2x ضغط حركي' : '1.0x (كامل)'}
                </span>
              </div>
            </div>

            {/* Highlighted explanation */}
            <div className="mt-4 p-3 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 text-xs leading-relaxed text-right">
              {activeFrame.type === 'interpolated' ? (
                <span>
                  تم إنشاء الإطار <strong className="text-blue-400 font-mono">#{activeFrame.num}</strong> تلقائياً بدقة حوسبة فائقة. عبر تتبع مسارات اتجاه الحركة (Optical Flow vectors) بين الإطارات الحقيقية المجاورة، وحشو البكسلات لتعويض النقص وجعل سرعة الفيديو فائقة النعومة.
                </span>
              ) : (
                <span>
                  هذا الإطار <strong className="text-blue-400 font-mono">#{activeFrame.num}</strong> هو إطار حقيقي مستخرج مباشرة من مصدر الفيديو المرفوع الخاص بك (Keyframe). يتم اعتماده كمرجع بصري أساسي لتوليد الفريمات الأخرى.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
