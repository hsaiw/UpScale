import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));

// Initialize GoogleGenAI with headers for telemetry
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// AI Video Analysis Endpoint
app.post('/api/analyze-video', async (req, res) => {
  const { videoName, videoDescription, originalFps, originalResolution, motionIntensity } = req.body;

  // Fallback builder in case Gemini is experiencing high demand (503 Error)
  const getFallbackData = () => {
    const name = (videoName || '').toLowerCase();
    
    if (name.includes('كرة') || name.includes('soccer') || name.includes('sports') || name.includes('رياضة')) {
      return {
        recommendedModel: "SportFlow Dynamic 4K",
        recommendedFps: 240,
        recommendedAlgorithm: "Optical Flow (RIFE v4.8) Ultra-Fluid",
        justificationArabic: "تم اختيار معدل 240 إطار بالثانية وخوارزمية RIFE لأن الحركة سريعة جداً في مباريات كرة القدم والرياضة. يساعد هذا في منع تمويه الأجسام السريعة كالكرة واللاعبين، بينما ترقية 4K تعيد بناء تفاصيل العشب ومدرجات الجمهور بدقة متناهية.",
        estimatedUpscaleTimeSec: 65,
        qualityBoostPercentage: { sharpness: 160, fluidity: 1000, colorDepth: 75 },
        steps: [
          { title: "فحص متجهات الحركة الكروية", description: "تحديد مسارات اللاعبين وسرعة الكرة بدقة بكسلية وتتبع الحركة.", durationMs: 1200 },
          { title: "ترقية دقة العشب والملامح لـ 4K", description: "إعادة بناء ملمس الملعب والجمهور بألوان غنية وتفاصيل واضحة.", durationMs: 1600 },
          { title: "توليد 216 إطار بيني ذكي", description: "ملء الفجوات الحركية بمعدل 240fps فائق السلاسة والنعومة.", durationMs: 1800 },
          { title: "محاكاة HDR حية للملاعب", description: "تعزيز السطوع والظلال ومستويات الإضاءة في الملعب لتطابق البث التلفزيوني الاحترافي.", durationMs: 1400 }
        ],
        tips: [
          "للحصول على أفضل تفاصيل تفصيلية، تأكد من تصوير المصدر الأصلي بحدود سرعة غالق عالية (Shutter Speed).",
          "يفضل حفظ الفيديو النهائي بصيغة MP4 مع ترميز H.265 لتقليل الحجم مع الاحتفاظ بجودة الـ 4K المكتسبة.",
          "استخدم كرت شاشة يدعم تسريع العتاد (Hardware Acceleration) لتسريع عملية تصدير الفريمات البينية."
        ]
      };
    } else if (name.includes('طبيعة') || name.includes('drone') || name.includes('nature') || name.includes('جبال')) {
      return {
        recommendedModel: "LandscapeSuperRes 4K",
        recommendedFps: 60,
        recommendedAlgorithm: "DeepFlow CNN Neural Network",
        justificationArabic: "في لقطات الطبيعة وحركة الطائرات بدون طيار (الدرون)، ينصب التركيز الأكبر على دقة التفاصيل الجغرافية والعمق البصري الجمالي. معدل 60 إطار كافٍ تماماً لإضفاء لمسة سينمائية انسيابية مع إبراز تفاصيل الجبال والبحيرات بدقة 4K فائقة الوضوح.",
        estimatedUpscaleTimeSec: 40,
        qualityBoostPercentage: { sharpness: 220, fluidity: 200, colorDepth: 140 },
        steps: [
          { title: "تحليل تباين الطبيعة والعمق البصري", description: "تحديد تفاصيل الأوراق والماء والغيوم لتفادي تداخل التفاصيل.", durationMs: 1000 },
          { title: "تكبير التفاصيل بدقة Super-Resolution", description: "ترقية البكسلات بمعدل 4 أضعاف لإنتاج صورة 4K سينمائية حادة للغاية.", durationMs: 1800 },
          { title: "تعديل تدفق الكاميرا البطيء", description: "تخفيف اهتزاز الكاميرا المحمولة جوداً وزيادة انسيابية لقطات التحليق.", durationMs: 1300 },
          { title: "توسيع الطيف اللوني HDR PRO", description: "تعزيز درجات الألوان الخضراء والزرقاء في السماء والماء والمناظر الطبيعية الخلابة.", durationMs: 1500 }
        ],
        tips: [
          "احرص على رفع الفيديوهات ذات معدل بت (Bitrate) مرتفع للاحتفاظ بملامح الطبيعة الدقيقة كالأشجار وموجات الماء.",
          "تفعيل نمط محاكاة HDR سينعكس روعةً على تباين السماء والغيوم ويعزز التناغم اللوني للمشهد.",
          "خيار DeepFlow يعتبر الأمثل للمشاهد التي تحتوي على عناصر متراكبة مثل حواف الجبال وأغصان الشجر المتأرجحة."
        ]
      };
    } else if (name.includes('سيارة') || name.includes('cyberpunk') || name.includes('cinematic') || name.includes('neon') || name.includes('نيون')) {
      return {
        recommendedModel: "CineRestore NeonUltra 4K",
        recommendedFps: 120,
        recommendedAlgorithm: "MEMC (Motion Estimation & Compensation)",
        justificationArabic: "مشاهد النيون الليلية والحركة السريعة للسيارات تستفيد بشكل مبهر من خوارزمية MEMC لحساب انعكاسات النيون المتوهجة على الإسفلت المبلل. دقة 4K ستقوم بتصفية الضوضاء الرقمية الناتجة عن الإضاءة الخافتة لتوفير مشهد ليلي فائق النقاء والجمال.",
        estimatedUpscaleTimeSec: 50,
        qualityBoostPercentage: { sharpness: 190, fluidity: 500, colorDepth: 180 },
        steps: [
          { title: "تصفية ضوضاء الإضاءة الخافتة (Denoise)", description: "إزالة الحبيبات الرقمية من المناطق المظلمة دون المساس بالتفاصيل البصرية الأصلية.", durationMs: 1400 },
          { title: "تحسين توهج النيون (Glow Enhancement)", description: "تحديد مصادر الإضاءة الليلية وتوسيع نطاق السطوع الديناميكي لمظهر مضيء خلاب.", durationMs: 1500 },
          { title: "توليد الفريمات البينية MEMC 120fps", description: "حقن إطارات ناعمة للسيارة المسرعة لتفادي التقطيع البصري والحصول على تتبع بكسلي رائع.", durationMs: 1600 },
          { title: "موازنة التباين التلقائي والظلال", description: "تحسين عمق اللون الأسود والظلال لتبدو تفاصيل المشهد أكثر سينمائية ودراماتيكية.", durationMs: 1200 }
        ],
        tips: [
          "في اللقطات الليلية المظلمة، نوصي بشدة بتفعيل زر 'تصفية وتنقية بكسلات الفيديو' لإزالة النويز والتشويش تماماً.",
          "تعطيل تأثير Motion Blur الاصطناعي في الألعاب يتيح للذكاء الاصطناعي بناء فريمات ليلية أكثر دقة وجمالاً وحرية.",
          "استخدم شاشة عرض تدعم HDR10 لتجربة روعة توهج النيون المشبع بالألوان بعد تحويله."
        ]
      };
    } else {
      return {
        recommendedModel: "UniversalNeural 4K-Studio",
        recommendedFps: 120,
        recommendedAlgorithm: "Real-Time Flow Estimation (RIFE)",
        justificationArabic: "تم تحليل خصائص الفيديو المرفوع الخاص بك وتصميم دقة 4K ذكية ومعدل 120 إطاراً بالثانية كخيار متوازن ومثالي. هذا الإعداد يوازن بين النعومة الفائقة للعين ودقة التفاصيل البصرية العالية، ليعيد إحياء الفيديو ويجعله ملائماً للشاشات الذكية الحديثة.",
        estimatedUpscaleTimeSec: 45,
        qualityBoostPercentage: { sharpness: 150, fluidity: 400, colorDepth: 95 },
        steps: [
          { title: "تحليل المشاهد الحركية والملامح", description: "مسح فريمات الفيديو لتحديد نوع الأجسام والسرعة النسبية والتنبؤ بالاتجاهات الحركية.", durationMs: 1100 },
          { title: "إعادة بناء البكسلات بدقة 4K", description: "سد الثغرات البكسلية وتنعيم الحواف لتجنب التشوهات لتبدو واضحة وحادة للغاية.", durationMs: 1500 },
          { title: "توليد وحقن الفريمات المزدوجة", description: "إضافة إطارات ذكاء اصطناعي للوصول لـ 120 إطار/ث ناعم بالكامل دون فقدان سرعة الصوت الطبيعية.", durationMs: 1700 },
          { title: "تحسين النطاق الديناميكي والألوان", description: "إضفاء مسحة ألوان زاهية وواقعية تناسب الشاشات الذكية وتعزز وضوح البشرة والخلفيات.", durationMs: 1300 }
        ],
        tips: [
          "يفضل دائماً رفع الفيديوهات بجودتها الأصلية القصوى المتاحة لديك لضمان دقة تحليل عالية للذكاء الاصطناعي.",
          "اضبط مستوى 'حدة التفاصيل الفائقة' ليكون بحدود 70-80% للحصول على أفضل موازنة بصرية دون تشويه الحواف حركياً.",
          "شاهد التغييرات الحية عبر استخدام محاكي الإطارات التفاعلي في أسفل الصفحة للمقارنة بدقة بين التقطيع الأصلي والانسياب المتولد."
        ]
      };
    }
  };

  // If API key is missing, skip the call and immediately return high-quality fallback data
  if (!process.env.GEMINI_API_KEY) {
    console.info('No GEMINI_API_KEY found in server environment, using high-quality local smart fallback data instantly.');
    const fallbackData = getFallbackData();
    return res.json({ ...fallbackData, isFallback: true });
  }

  try {
    const prompt = `
You are an advanced AI Video Enhancer Specialist. Analyze the following video properties and recommend the optimal 4K upscaling and high frame rate interpolation settings.

Video Name: ${videoName || 'Unnamed Video'}
Video Description/Content: ${videoDescription || 'General video content'}
Original FPS: ${originalFps || 30}
Original Resolution: ${originalResolution || '1080p'}
Motion Intensity: ${motionIntensity || 'Medium'}

Based on this, return a structured JSON configuration in Arabic with recommended parameters, quality gains, custom step-by-step processing workflow, and helpful tips. Keep justifications and tips professional, persuasive, and beautifully written in Arabic.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendedModel: {
              type: Type.STRING,
              description: 'The name of the recommended AI 4K Upscaling model (e.g. "NeuralSharp 4K v2", "CineRestore Ultra 4K", "AnimeMax Super-Resolution").'
            },
            recommendedFps: {
              type: Type.INTEGER,
              description: 'Recommended target frame rate: 60, 120, or 240.'
            },
            recommendedAlgorithm: {
              type: Type.STRING,
              description: 'Recommended frame interpolation algorithm (e.g. "Optical Flow (RIFE v4.8)", "Advanced MEMC", "DeepFlow Neural Network").'
            },
            justificationArabic: {
              type: Type.STRING,
              description: 'Detailed explanation in Arabic of why these settings were selected for this video.'
            },
            estimatedUpscaleTimeSec: {
              type: Type.INTEGER,
              description: 'Estimated processing time in seconds for a 1-minute video under these settings.'
            },
            qualityBoostPercentage: {
              type: Type.OBJECT,
              properties: {
                sharpness: { type: Type.INTEGER, description: 'Percentage increase in sharpness (e.g. 150)' },
                fluidity: { type: Type.INTEGER, description: 'Percentage increase in motion fluidity (e.g. 400)' },
                colorDepth: { type: Type.INTEGER, description: 'Percentage increase in HDR/color clarity (e.g. 80)' }
              },
              required: ['sharpness', 'fluidity', 'colorDepth']
            },
            steps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: 'Step name in Arabic' },
                  description: { type: Type.STRING, description: 'Step description in Arabic explaining what is being enhanced' },
                  durationMs: { type: Type.INTEGER, description: 'Mock execution duration in milliseconds (e.g. 1500)' }
                },
                required: ['title', 'description', 'durationMs']
              },
              description: 'Chronological processing steps for the video enhancement pipeline (4-5 steps).'
            },
            tips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3 professional tips in Arabic for achieving the best export results.'
            }
          },
          required: [
            'recommendedModel',
            'recommendedFps',
            'recommendedAlgorithm',
            'justificationArabic',
            'estimatedUpscaleTimeSec',
            'qualityBoostPercentage',
            'steps',
            'tips'
          ]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error('Empty response from Gemini');
    }

    const data = JSON.parse(resultText.trim());
    res.json(data);
  } catch (error: any) {
    console.warn('Gemini API high demand or error detected, using high-quality local smart fallback:', error.message || error);
    // Return custom fallback structured perfectly to prevent client-side failures
    const fallbackData = getFallbackData();
    res.json({ ...fallbackData, isFallback: true });
  }
});

// Setup Vite Dev Server / Static files
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

start();
