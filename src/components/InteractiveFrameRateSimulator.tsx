import React, { useRef, useEffect, useState } from 'react';
import { Play, Pause, Layers, Sparkles, Tv, Zap, Compass, AlertCircle } from 'lucide-react';

interface SimulatorProps {
  targetFps: number;
  interpolationMode: string;
  speedMultiplier: number;
  vectorOverlay: boolean;
  sharpnessLevel: number;
  hdrSimulation: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  size: number;
  life: number;
  maxLife: number;
}

export default function InteractiveFrameRateSimulator({
  targetFps,
  interpolationMode,
  speedMultiplier,
  vectorOverlay,
  sharpnessLevel,
  hdrSimulation,
}: SimulatorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [dimensions, setDimensions] = useState({ width: 640, height: 280 });
  const [sliderX, setSliderX] = useState<number>(320);
  const [isDragging, setIsDragging] = useState(false);
  const [activeTab, setActiveTab] = useState<'soccer' | 'cyberpunk' | 'drone'>('soccer');

  // Physics & Animation States
  const objectPos = useRef({ x: 320, y: 140 });
  const objectVelocity = useRef({ x: 4.5, y: 2.5 });
  const ballAngle = useRef(0);
  
  // High-performance time anchors
  const lastTime = useRef<number>(0);
  const lastUpdate24 = useRef<number>(0);
  const lastUpdateTarget = useRef<number>(0);

  // Position samplings representing real display frames
  const pos24 = useRef({ x: 320, y: 140 });
  const posTarget = useRef({ x: 320, y: 140 });
  const angle24 = useRef(0);
  const angleTarget = useRef(0);

  // Background parallax scrolling positions
  const scrollOffset = useRef(0);

  // Particle emission pool for physics realism
  const particles = useRef<Particle[]>([]);

  // Track cursor velocity or history for motion vectors
  const objectHistory = useRef<{ x: number; y: number; time: number }[]>([]);

  // Setup ResizeObserver for crisp Canvas sizing & High-DPI support
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Set initial size
    setDimensions({
      width: container.clientWidth || 640,
      height: container.clientHeight || 280,
    });
    setSliderX((container.clientWidth || 640) / 2);

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          setDimensions({ width, height });
          // Adjust slider proportionately
          setSliderX((prev) => {
            const ratio = prev / (dimensions.width || 640);
            return Math.max(20, Math.min(width - 20, width * ratio || width / 2));
          });
        }
      }
    });

    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, [dimensions.width]);

  // Handle preset tab physics configuration
  useEffect(() => {
    if (activeTab === 'soccer') {
      objectVelocity.current = { x: 5, y: 3.5 };
    } else if (activeTab === 'cyberpunk') {
      objectVelocity.current = { x: 7.5, y: 0 }; // horizontal flow
    } else {
      objectVelocity.current = { x: 2.5, y: 1.2 }; // cinematic wander
    }
    objectPos.current = { x: dimensions.width / 2, y: dimensions.height / 2 };
    pos24.current = { ...objectPos.current };
    posTarget.current = { ...objectPos.current };
    particles.current = [];
  }, [activeTab, dimensions.width, dimensions.height]);

  // Dragging slider logic (Unified Mouse + Touch)
  const handleMouseDown = () => setIsDragging(true);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      let x = e.clientX - rect.left;
      x = Math.max(20, Math.min(rect.width - 20, x));
      setSliderX(x);
    };

    const handleMouseUp = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const touch = e.touches[0];
    let x = touch.clientX - rect.left;
    x = Math.max(20, Math.min(rect.width - 20, x));
    setSliderX(x);
  };

  // Main high-fidelity animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const renderLoop = (time: number) => {
      if (!lastTime.current) lastTime.current = time;
      const deltaTime = Math.min(50, time - lastTime.current); // cap to avoid spikes
      lastTime.current = time;

      if (isPlaying) {
        // Increment scroll offset for parallax
        scrollOffset.current += speedMultiplier * 1.5;

        // 1. Update master physics coordinates
        const dt = speedMultiplier * (deltaTime / 16.67); // scale by multiplier and frame duration
        
        if (activeTab === 'soccer') {
          // Gravity physics
          objectVelocity.current.y += 0.18 * dt; // gravity constant
          objectPos.current.x += objectVelocity.current.x * dt;
          objectPos.current.y += objectVelocity.current.y * dt;

          const radius = 22;
          const grassLine = dimensions.height - 35;

          // Bounce off floor
          if (objectPos.current.y + radius >= grassLine) {
            objectPos.current.y = grassLine - radius;
            objectVelocity.current.y = -Math.abs(objectVelocity.current.y) * 0.88; // dampening
            
            // Add grass kick particles upon bounce
            for (let i = 0; i < 12; i++) {
              particles.current.push({
                x: objectPos.current.x,
                y: grassLine,
                vx: (Math.random() - 0.5) * 6,
                vy: -Math.random() * 4 - 2,
                color: Math.random() > 0.4 ? '#4ade80' : '#22c55e',
                alpha: 1,
                size: Math.random() * 3 + 2,
                life: 0,
                maxLife: 30 + Math.random() * 20,
              });
            }
          }

          // Bounce off walls
          if (objectPos.current.x - radius < 0) {
            objectPos.current.x = radius;
            objectVelocity.current.x = Math.abs(objectVelocity.current.x);
          } else if (objectPos.current.x + radius > dimensions.width) {
            objectPos.current.x = dimensions.width - radius;
            objectVelocity.current.x = -Math.abs(objectVelocity.current.x);
          }

          // Spin ball
          ballAngle.current += (objectVelocity.current.x * 0.04) * dt;

        } else if (activeTab === 'cyberpunk') {
          // Cyber ship hovering flight path (sinusoidal)
          objectPos.current.x += objectVelocity.current.x * dt;
          objectPos.current.y = (dimensions.height / 2) + Math.sin(time * 0.003) * 35;

          const radius = 28;
          if (objectPos.current.x - radius < 0) {
            objectPos.current.x = radius;
            objectVelocity.current.x = Math.abs(objectVelocity.current.x);
          } else if (objectPos.current.x + radius > dimensions.width) {
            objectPos.current.x = dimensions.width - radius;
            objectVelocity.current.x = -Math.abs(objectVelocity.current.x);
          }

          // Emit beautiful jet engine flare particles
          const nozzleX = objectVelocity.current.x > 0 ? objectPos.current.x - radius : objectPos.current.x + radius;
          if (Math.random() < 0.6) {
            particles.current.push({
              x: nozzleX,
              y: objectPos.current.y,
              vx: -objectVelocity.current.x * 0.4 + (Math.random() - 0.5) * 2,
              vy: (Math.random() - 0.5) * 3,
              color: hdrSimulation ? '#3b82f6' : '#60a5fa',
              alpha: 1,
              size: Math.random() * 5 + 3,
              life: 0,
              maxLife: 20 + Math.random() * 15,
            });
          }

        } else {
          // Drone cinematic sweeping float
          objectPos.current.x = (dimensions.width / 2) + Math.sin(time * 0.0012) * (dimensions.width * 0.4);
          objectPos.current.y = (dimensions.height / 2) + Math.cos(time * 0.0016) * (dimensions.height * 0.25);
        }

        // Keep position history for optical flow vectors
        objectHistory.current.push({ x: objectPos.current.x, y: objectPos.current.y, time });
        if (objectHistory.current.length > 25) {
          objectHistory.current.shift();
        }

        // 2. DISCRETE TIME SAMPLING (The Heart of Frame Rate Demonstration)
        // Simulate real display refreshing!
        // For 24 FPS: samples position at fixed 24Hz intervals (41.6ms)
        const interval24 = 1000 / 24;
        if (time - lastUpdate24.current >= interval24) {
          pos24.current = { ...objectPos.current };
          angle24.current = ballAngle.current;
          lastUpdate24.current = time - (time % interval24);
        }

        // For Target FPS (60, 120, 240): samples at extremely high refresh intervals
        const intervalTarget = 1000 / targetFps;
        if (time - lastUpdateTarget.current >= intervalTarget) {
          posTarget.current = { ...objectPos.current };
          angleTarget.current = ballAngle.current;
          lastUpdateTarget.current = time - (time % intervalTarget);
        }

        // Update active particles physics
        particles.current = particles.current
          .map((p) => {
            p.x += p.vx;
            p.y += p.vy;
            p.life++;
            p.alpha = Math.max(0, 1 - p.life / p.maxLife);
            return p;
          })
          .filter((p) => p.life < p.maxLife);
      }

      drawFrame();
      animationId = requestAnimationFrame(renderLoop);
    };

    const drawFrame = () => {
      // Set high pixel ratio scaling for crystal clear rendering
      const dpr = window.devicePixelRatio || 1;
      canvas.width = dimensions.width * dpr;
      canvas.height = dimensions.height * dpr;
      ctx.scale(dpr, dpr);

      ctx.clearRect(0, 0, dimensions.width, dimensions.height);

      // 1. DRAW SCENE BACKGROUNDS
      if (activeTab === 'soccer') {
        drawSoccerBackground();
      } else if (activeTab === 'cyberpunk') {
        drawCyberpunkBackground();
      } else {
        drawDroneBackground();
      }

      // 2. DRAW PARTICLES
      particles.current.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = hdrSimulation ? 8 : 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 3. RENDER ORIGINAL SIDE (Left) clipped to slider position
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, sliderX, dimensions.height);
      ctx.clip();
      // On the 24fps side, we also render optional low-quality indicator (e.g. motion blur/ghosting judder)
      drawMovingObject(pos24.current, angle24.current, false);
      ctx.restore();

      // 4. RENDER ENHANCED SIDE (Right) clipped to slider position
      ctx.save();
      ctx.beginPath();
      ctx.rect(sliderX, 0, dimensions.width - sliderX, dimensions.height);
      ctx.clip();
      drawMovingObject(posTarget.current, angleTarget.current, true);
      ctx.restore();

      // 5. DRAW THE SPLIT SLIDER DIVIDER
      ctx.save();
      ctx.strokeStyle = '#2563eb'; // Royal Blue theme
      ctx.lineWidth = 3;
      ctx.shadowColor = 'rgba(37, 99, 235, 0.7)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(sliderX, 0);
      ctx.lineTo(sliderX, dimensions.height);
      ctx.stroke();

      // Laser scanner glowing dot in the center of the bar
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sliderX, dimensions.height / 2, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 6. DRAW WATERMARK LABELS
      drawComparisonOverlays();
    };

    // background rendering helpers
    const drawSoccerBackground = () => {
      // Grass stripes
      const numStripes = 8;
      const stripeWidth = dimensions.width / numStripes;
      for (let i = 0; i < numStripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#14532d' : '#166534'; // Alternating lush green
        ctx.fillRect(i * stripeWidth, 0, stripeWidth, dimensions.height);
      }

      // Football Pitch White Lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 2.5;

      // Touchlines
      ctx.strokeRect(10, 10, dimensions.width - 20, dimensions.height - 20);

      // Center Line
      ctx.beginPath();
      ctx.moveTo(dimensions.width / 2, 10);
      ctx.lineTo(dimensions.width / 2, dimensions.height - 10);
      ctx.stroke();

      // Center Circle
      ctx.beginPath();
      ctx.arc(dimensions.width / 2, dimensions.height / 2, 50, 0, Math.PI * 2);
      ctx.stroke();

      // Penalty Box (Right goal outline)
      ctx.strokeRect(dimensions.width - 90, dimensions.height / 2 - 60, 80, 120);
      // Penalty Box (Left goal outline)
      ctx.strokeRect(10, dimensions.height / 2 - 60, 80, 120);

      // Grass touch texture footer
      ctx.fillStyle = '#15803d';
      ctx.fillRect(0, dimensions.height - 35, dimensions.width, 35);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.beginPath();
      ctx.moveTo(0, dimensions.height - 35);
      ctx.lineTo(dimensions.width, dimensions.height - 35);
      ctx.stroke();
    };

    const drawCyberpunkBackground = () => {
      // Space starry grid backdrop
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, dimensions.width, dimensions.height);

      // Perspective Grid vanishing lines converging in center back
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.15)';
      ctx.lineWidth = 1;
      const centerY = dimensions.height / 2;
      const centerX = dimensions.width / 2;

      // Draw horizontal scrolling grid lines
      const speedOffset = (scrollOffset.current) % 40;
      for (let y = speedOffset; y < dimensions.height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(dimensions.width, y);
        ctx.stroke();
      }

      // Draw vertical perspective grid
      for (let x = -200; x < dimensions.width + 200; x += 60) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + (x - centerX) * 0.8, dimensions.height);
        ctx.stroke();
      }

      // Add cyber glowing wireframe borders
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.3)';
      ctx.lineWidth = 2;
      ctx.strokeRect(4, 4, dimensions.width - 8, dimensions.height - 8);
    };

    const drawDroneBackground = () => {
      // Sky blue gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, dimensions.height);
      skyGrad.addColorStop(0, '#0f172a');
      skyGrad.addColorStop(0.5, '#1e1b4b');
      skyGrad.addColorStop(1, '#311042');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, dimensions.width, dimensions.height);

      // Parallax Mountains Scrolling (3 layers)
      const speed = scrollOffset.current;

      // Layer 1: Far mountains (Slowest, 10% speed)
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.moveTo(0, dimensions.height);
      for (let x = 0; x <= dimensions.width; x += 20) {
        const offset = (x + speed * 0.1) * 0.005;
        const y = dimensions.height - 110 + Math.sin(offset) * 25 + Math.cos(offset * 2.3) * 12;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(dimensions.width, dimensions.height);
      ctx.closePath();
      ctx.fill();

      // Layer 2: Mid-ground hills (Medium, 25% speed)
      ctx.fillStyle = '#311042';
      ctx.beginPath();
      ctx.moveTo(0, dimensions.height);
      for (let x = 0; x <= dimensions.width; x += 15) {
        const offset = (x + speed * 0.25) * 0.008;
        const y = dimensions.height - 85 + Math.sin(offset) * 20 + Math.cos(offset * 1.8) * 8;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(dimensions.width, dimensions.height);
      ctx.closePath();
      ctx.fill();

      // Layer 3: Foreground silhouette terrain (Fastest, 60% speed)
      ctx.fillStyle = '#090514';
      ctx.beginPath();
      ctx.moveTo(0, dimensions.height);
      for (let x = 0; x <= dimensions.width; x += 10) {
        const offset = (x + speed * 0.6) * 0.012;
        const y = dimensions.height - 50 + Math.sin(offset) * 14 + Math.cos(offset * 2.1) * 6;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(dimensions.width, dimensions.height);
      ctx.closePath();
      ctx.fill();

      // Overlay target indicators on mountains
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.font = '9px monospace';
      ctx.fillText('PARALLAX SCENE SWEET - PAN JUDDER DEMO', 20, dimensions.height - 15);
    };

    const drawMovingObject = (pos: { x: number; y: number }, angle: number, isEnhanced: boolean) => {
      const radius = activeTab === 'soccer' ? 22 : activeTab === 'cyberpunk' ? 28 : 18;

      // Draw Motion Vectors if enabled (Only on enhanced side)
      if (vectorOverlay && isEnhanced && objectHistory.current.length > 2) {
        ctx.save();
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 3]);

        // Draw past trailing vector flow paths (dense field)
        ctx.beginPath();
        ctx.moveTo(objectHistory.current[0].x, objectHistory.current[0].y);
        for (let i = 1; i < objectHistory.current.length; i++) {
          ctx.lineTo(objectHistory.current[i].x, objectHistory.current[i].y);
        }
        ctx.stroke();
        ctx.restore();

        // Draw instant Optical Flow grid vectors
        ctx.fillStyle = 'rgba(59, 130, 246, 0.2)';
        for (let ox = -2; ox <= 2; ox++) {
          for (let oy = -2; oy <= 2; oy++) {
            if (ox === 0 && oy === 0) continue;
            ctx.beginPath();
            ctx.arc(pos.x + ox * 18, pos.y + oy * 18, 1.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Velocity Arrow representation
        const arrowLength = 35;
        const theta = Math.atan2(objectVelocity.current.y, objectVelocity.current.x);
        const arrowX = pos.x + Math.cos(theta) * radius;
        const arrowY = pos.y + Math.sin(theta) * radius;
        const targetX = arrowX + Math.cos(theta) * arrowLength;
        const targetY = arrowY + Math.sin(theta) * arrowLength;

        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(arrowX, arrowY);
        ctx.lineTo(targetX, targetY);
        ctx.stroke();

        ctx.fillStyle = '#3b82f6';
        ctx.beginPath();
        ctx.moveTo(targetX, targetY);
        ctx.lineTo(targetX - 7 * Math.cos(theta - Math.PI / 6), targetY - 7 * Math.sin(theta - Math.PI / 6));
        ctx.lineTo(targetX - 7 * Math.cos(theta + Math.PI / 6), targetY - 7 * Math.sin(theta + Math.PI / 6));
        ctx.closePath();
        ctx.fill();
      }

      // HDR simulation colors
      const mainColor = isEnhanced
        ? hdrSimulation
          ? '#3b82f6'
          : '#60a5fa'
        : '#64748b'; // standard non-hdr color is muted gray

      const glowColor = hdrSimulation ? 'rgba(59, 130, 246, 0.85)' : 'rgba(96, 165, 250, 0.4)';

      ctx.save();

      // Sharpness and super resolution rendering effects
      if (isEnhanced) {
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = (sharpnessLevel / 5) + 6;
      } else {
        // Standard video is blurry during fast movements (simulate camera physical motion blur)
        ctx.filter = 'blur(2px)';
      }

      if (activeTab === 'soccer') {
        // --- 1. SOCCER BALL DESIGN ---
        // Drop shadow on grass
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        const grassLine = dimensions.height - 35;
        const distanceToFloor = Math.max(0, grassLine - pos.y);
        const shadowScale = Math.max(0.3, 1 - distanceToFloor / 180);
        ctx.beginPath();
        ctx.ellipse(pos.x, grassLine + 5, radius * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Soccer sphere
        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(angle);

        // Core Sphere
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fillStyle = isEnhanced ? '#ffffff' : '#e2e8f0';
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Beautiful classical black pentagons
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.35, 0, Math.PI * 2);
        ctx.fill();

        // Surrounding hex panels
        for (let i = 0; i < 5; i++) {
          const pAngle = (i * 2 * Math.PI) / 5;
          const px = Math.cos(pAngle) * (radius * 0.7);
          const py = Math.sin(pAngle) * (radius * 0.7);
          ctx.beginPath();
          ctx.arc(px, py, radius * 0.22, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

      } else if (activeTab === 'cyberpunk') {
        // --- 2. CYBERPUNK SHIP ---
        ctx.save();
        ctx.translate(pos.x, pos.y);

        // Ship hull
        ctx.fillStyle = mainColor;
        ctx.beginPath();
        ctx.moveTo(-radius, -radius * 0.5);
        ctx.lineTo(radius * 0.7, -radius * 0.5);
        ctx.lineTo(radius, 0);
        ctx.lineTo(radius * 0.7, radius * 0.5);
        ctx.lineTo(-radius, radius * 0.5);
        ctx.lineTo(-radius * 0.6, 0);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = isEnhanced ? '#ffffff' : '#475569';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Glowing blue neon stripes
        ctx.strokeStyle = isEnhanced ? '#60a5fa' : '#64748b';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-radius * 0.2, -radius * 0.25);
        ctx.lineTo(radius * 0.4, -radius * 0.25);
        ctx.moveTo(-radius * 0.2, radius * 0.25);
        ctx.lineTo(radius * 0.4, radius * 0.25);
        ctx.stroke();

        // Glass Cockpit
        ctx.fillStyle = isEnhanced ? '#93c5fd' : '#475569';
        ctx.beginPath();
        ctx.ellipse(radius * 0.2, 0, radius * 0.25, radius * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();

        // Engine afterburner glow flame
        const flameLength = isEnhanced ? 18 : 8;
        const fireGrad = ctx.createLinearGradient(-radius, 0, -radius - flameLength, 0);
        fireGrad.addColorStop(0, '#f97316');
        fireGrad.addColorStop(0.5, '#ef4444');
        fireGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = fireGrad;
        ctx.beginPath();
        ctx.moveTo(-radius, -radius * 0.25);
        ctx.lineTo(-radius - flameLength, 0);
        ctx.lineTo(-radius, radius * 0.25);
        ctx.closePath();
        ctx.fill();

        ctx.restore();

      } else {
        // --- 3. CINEMATIC DRONE & TRACKING HUD ---
        ctx.save();
        ctx.translate(pos.x, pos.y);

        // Drone external ring
        ctx.strokeStyle = mainColor;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.stroke();

        // Outer rotating safety fins representing active state
        ctx.fillStyle = mainColor;
        for (let i = 0; i < 4; i++) {
          const finAngle = (i * Math.PI) / 2 + (performance.now() * 0.002);
          ctx.save();
          ctx.rotate(finAngle);
          ctx.fillRect(radius - 2, -3, 6, 6);
          ctx.restore();
        }

        // Inner lens
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.45, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = mainColor;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Camera lens reflection glass reflection
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-radius * 0.15, -radius * 0.15, radius * 0.1, 0, Math.PI * 2);
        ctx.fill();

        // Drone tech alignment brackets around the ring
        ctx.strokeStyle = mainColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        // Top-left bracket
        ctx.moveTo(-radius - 8, -radius);
        ctx.lineTo(-radius - 8, -radius - 8);
        ctx.lineTo(-radius, -radius - 8);
        // Bottom-right bracket
        ctx.moveTo(radius + 8, radius);
        ctx.lineTo(radius + 8, radius + 8);
        ctx.lineTo(radius, radius + 8);
        ctx.stroke();

        ctx.restore();
      }

      ctx.restore();
    };

    const drawComparisonOverlays = () => {
      // Left Side Watermark Badge (Original - 24 FPS)
      ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
      ctx.fillRect(15, 15, 120, 28);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      ctx.strokeRect(15, 15, 120, 28);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.fillText('📼 الأصلي: 24 FPS', 25, 33);

      // Right Side Watermark Badge (Enhanced - HFR)
      const targetWidth = 160;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(dimensions.width - targetWidth - 15, 15, targetWidth, 28);
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 1;
      ctx.strokeRect(dimensions.width - targetWidth - 15, 15, targetWidth, 28);
      
      ctx.fillStyle = '#60a5fa';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.fillText(`✨ المولد: ${targetFps} FPS (${interpolationMode.toUpperCase()})`, dimensions.width - targetWidth - 3, 33);
    };

    animationId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [isPlaying, targetFps, speedMultiplier, vectorOverlay, sharpnessLevel, hdrSimulation, dimensions, activeTab]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 overflow-hidden shadow-xl" id="frame-rate-simulator">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Tv className="text-blue-400" size={18} />
            محاكي الإطارات التفاعلي (مقارنة حية للسرعة)
          </h3>
          <p className="text-slate-400 text-xs mt-1">
            اسحب المقبض الرأسي الأزرق يميناً ويساراً لمقارنة الإطارات الأصلية (24 إطار) بالإطارات المذكية المولدة (حتى 240 إطار/ث).
          </p>
        </div>

        <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 self-start">
          <button
            onClick={() => setActiveTab('soccer')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
              activeTab === 'soccer' ? 'bg-blue-600 text-white shadow font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            كرة قدم سريعة
          </button>
          <button
            onClick={() => setActiveTab('cyberpunk')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
              activeTab === 'cyberpunk' ? 'bg-blue-600 text-white shadow font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            مركبة سيبربانك
          </button>
          <button
            onClick={() => setActiveTab('drone')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
              activeTab === 'drone' ? 'bg-blue-600 text-white shadow font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            كاميرا درون سينمائية
          </button>
        </div>
      </div>

      {/* Simulator Stage */}
      <div
        ref={containerRef}
        onTouchMove={handleTouchMove}
        className="relative h-[280px] w-full bg-slate-950 rounded-xl overflow-hidden cursor-ew-resize border border-slate-800 select-none"
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full block"
        />

        {/* Floating Split Slider Handle */}
        <div
          style={{ left: `${sliderX}px` }}
          className="absolute top-0 bottom-0 w-0.5 pointer-events-none transform -translate-x-1/2"
        >
          <div
            onMouseDown={handleMouseDown}
            onTouchStart={handleMouseDown}
            className="pointer-events-auto absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 bg-blue-600 border border-slate-900 rounded-full flex items-center justify-center cursor-ew-resize shadow-lg hover:bg-blue-500 hover:scale-110 active:scale-95 transition-all text-white"
          >
            <div className="flex gap-0.5 justify-center items-center">
              <span className="w-1 h-3 bg-white rounded-full"></span>
              <span className="w-1 h-3 bg-white rounded-full"></span>
            </div>
          </div>
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[10px] font-bold py-0.5 px-2 rounded-full whitespace-nowrap shadow uppercase tracking-wide">
            اسحب للمقارنة
          </div>
        </div>
      </div>

      {/* Controls & Metrics */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-4 border-t border-slate-800/60 pt-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-2.5 rounded-lg bg-slate-800 text-white hover:bg-slate-700 transition-all cursor-pointer flex items-center justify-center"
            title={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
          >
            {isPlaying ? <Pause size={15} /> : <Play size={15} />}
          </button>
          <span className="text-xs text-slate-400">
            {isPlaying ? 'المحاكاة الفيزيائية جارية الآن (مستمر)...' : 'تم إيقاف المحاكاة مؤقتاً'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-850">
            <span className="font-semibold text-slate-500">FPS الأصلي:</span>
            <span className="text-slate-300 font-mono font-bold">24 إطار/ث</span>
          </div>
          <div className="flex items-center gap-1.5 bg-blue-950/40 px-2.5 py-1.5 rounded-lg border border-blue-900/30">
            <span className="font-semibold text-blue-400">التوليد المستهدف:</span>
            <span className="text-blue-400 font-mono font-bold">
              {targetFps} إطار/ث ({interpolationMode.toUpperCase()})
            </span>
          </div>
        </div>
      </div>

      <div className="mt-3.5 flex items-start gap-2 text-[11px] text-slate-500 bg-slate-950/50 p-3 rounded-lg border border-slate-850">
        <AlertCircle size={14} className="text-blue-500 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>ملاحظة تقنية:</strong> تظهر الإطارات الأصلية (24 إطار/ث) بقفزات متقطعة (Judder) وتفتقر للنعومة، بينما تقوم خوارزمية <strong>{interpolationMode === 'rife' ? 'RIFE Flow AI' : 'Optical Flow'}</strong> بحقن إطارات بينية حركية متوقعة بدقة مذهلة، لتبدو الحركة غاية في السلاسة والنقاء وكأنها مصورة بكاميرات سينمائية باهظة الثمن.
        </p>
      </div>
    </div>
  );
}
