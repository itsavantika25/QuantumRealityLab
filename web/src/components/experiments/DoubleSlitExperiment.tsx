import { useEffect, useRef, useState, useCallback } from "react";
import { LabSlider } from "../ui/LabSlider";
import { useMathPanelStore } from "../../store/mathPanelStore";
import { useLabStore } from "../../store/labStore";

/**
 * Computes N-slit diffraction intensity at a given screen position.
 *
 * Uses the standard result for N identical slits:
 *   I(θ) = I₀ · [sin(N β) / (N sin β)]² · [sin α / α]²
 *
 * where α = π a sin(θ) / λ  (single-slit envelope)
 *       β = π d sin(θ) / λ  (inter-slit interference)
 *       a = slit width, d = slit spacing, λ = wavelength
 */
function nSlitIntensity(
  screenY: number,
  screenDist: number,
  nSlits: number,
  slitSpacing: number,
  slitWidth: number,
  wavelength: number
): number {
  const sinTheta = screenY / Math.sqrt(screenY * screenY + screenDist * screenDist);

  // Single-slit diffraction envelope
  const alpha = (Math.PI * slitWidth * sinTheta) / wavelength;
  const envelope = Math.abs(alpha) < 1e-12 ? 1 : Math.pow(Math.sin(alpha) / alpha, 2);

  if (nSlits === 1) return envelope;

  // N-slit interference factor
  const beta = (Math.PI * slitSpacing * sinTheta) / wavelength;
  let interference: number;
  if (Math.abs(Math.sin(beta)) < 1e-12) {
    interference = 1; // Principal maximum
  } else {
    interference = Math.pow(Math.sin(nSlits * beta) / (nSlits * Math.sin(beta)), 2);
  }

  return envelope * interference;
}

/** Sample a detection position from the intensity distribution using rejection sampling. */
function sampleDetection(
  screenHeight: number,
  screenDist: number,
  nSlits: number,
  slitSpacing: number,
  slitWidth: number,
  wavelength: number
): number {
  const halfH = screenHeight / 2;
  for (let attempt = 0; attempt < 2000; attempt++) {
    const y = (Math.random() - 0.5) * screenHeight;
    const intensity = nSlitIntensity(y, screenDist, nSlits, slitSpacing, slitWidth, wavelength);
    if (Math.random() < intensity) return y;
  }
  return (Math.random() - 0.5) * screenHeight * 0.1;
}

interface Particle {
  x: number;
  y: number;
  targetY: number;
  vx: number;
  phase: "travel" | "through" | "detect";
  opacity: number;
  slitY: number;
}

interface Detection {
  y: number;
  age: number;
}

const BARRIER_X = 0.38;
const SCREEN_X = 0.82;
const SOURCE_X = 0.06;

export function DoubleSlitExperiment() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const detectionsRef = useRef<Detection[]>([]);
  const animFrameRef = useRef(0);
  const totalDetectedRef = useRef(0);

  const [nSlits, setNSlits] = useState(2);
  const [slitWidth, setSlitWidth] = useState(0.018);
  const [slitSpacing, setSlitSpacing] = useState(0.06);
  const [wavelength, setWavelength] = useState(0.012);
  const [fireRate, setFireRate] = useState(8);
  const [running, setRunning] = useState(true);
  const [totalDetected, setTotalDetected] = useState(0);
  const [showTheory, setShowTheory] = useState(true);

  const setPanel = useMathPanelStore((s) => s.setPanel);
  const reducedMotion = useLabStore((s) => s.reducedMotion);

  // Update math panel
  useEffect(() => {
    const slitLabel = nSlits === 1 ? "Single slit" : nSlits === 2 ? "Double slit" : `${nSlits}-slit`;
    setPanel({
      title: `${slitLabel} Diffraction`,
      equation:
        nSlits === 1
          ? "I(θ) = I₀ [sin(α)/α]²"
          : "I(θ) = I₀ [sin(Nβ)/(N sinβ)]² · [sinα/α]²",
      lines: [
        { label: "N", value: `${nSlits}` },
        { label: "α", value: "πa sin(θ)/λ" },
        ...(nSlits > 1 ? [{ label: "β", value: "πd sin(θ)/λ" }] : []),
      ],
      matrix: nSlits > 1
        ? `Principal maxima at d sinθ = mλ (m = 0, ±1, ±2, …)`
        : `Central max width ≈ 2λL/a`,
      note: "Each photon arrives as a single dot. The interference pattern emerges statistically from many individual detections — wave-particle duality in action.",
    });
  }, [nSlits, setPanel]);

  // Reset detections when physics parameters change
  useEffect(() => {
    detectionsRef.current = [];
    particlesRef.current = [];
    totalDetectedRef.current = 0;
    setTotalDetected(0);
  }, [nSlits, slitWidth, slitSpacing, wavelength]);

  /** Compute slit center positions relative to barrier center (y = 0). */
  const getSlitCenters = useCallback(
    (n: number, spacing: number): number[] => {
      const centers: number[] = [];
      const offset = ((n - 1) * spacing) / 2;
      for (let i = 0; i < n; i++) {
        centers.push(-offset + i * spacing);
      }
      return centers;
    },
    []
  );

  // Main animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let lastSpawn = 0;
    const spawnInterval = 1000 / fireRate;

    const animate = (timestamp: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Background
      ctx.fillStyle = "#0F172A";
      ctx.fillRect(0, 0, w, h);

      const barrierPx = BARRIER_X * w;
      const screenPx = SCREEN_X * w;
      const sourcePx = SOURCE_X * w;
      const halfH = h / 2;

      // Draw subtle grid lines
      ctx.strokeStyle = "rgba(148,163,184,0.05)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      // Draw source
      const sourceGrad = ctx.createRadialGradient(sourcePx, halfH, 0, sourcePx, halfH, 14);
      sourceGrad.addColorStop(0, "rgba(13,148,136,0.9)");
      sourceGrad.addColorStop(0.6, "rgba(13,148,136,0.3)");
      sourceGrad.addColorStop(1, "rgba(13,148,136,0)");
      ctx.fillStyle = sourceGrad;
      ctx.beginPath();
      ctx.arc(sourcePx, halfH, 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#0D9488";
      ctx.beginPath();
      ctx.arc(sourcePx, halfH, 5, 0, Math.PI * 2);
      ctx.fill();

      // Draw barrier
      const slitCenters = getSlitCenters(nSlits, slitSpacing * h);
      const slitWidthPx = slitWidth * h;

      ctx.fillStyle = "#1E293B";
      ctx.strokeStyle = "rgba(148,163,184,0.15)";
      ctx.lineWidth = 1;

      // Build barrier regions (solid parts)
      const slitRegions = slitCenters.map((cy) => ({
        top: halfH + cy - slitWidthPx / 2,
        bottom: halfH + cy + slitWidthPx / 2,
      }));
      slitRegions.sort((a, b) => a.top - b.top);

      // Draw barrier segments
      const barrierWidth = 6;
      ctx.fillStyle = "#1E293B";

      let prevBottom = 0;
      for (const slit of slitRegions) {
        if (slit.top > prevBottom) {
          ctx.fillRect(barrierPx - barrierWidth / 2, prevBottom, barrierWidth, slit.top - prevBottom);
          ctx.strokeRect(barrierPx - barrierWidth / 2, prevBottom, barrierWidth, slit.top - prevBottom);
        }
        prevBottom = slit.bottom;
      }
      if (prevBottom < h) {
        ctx.fillRect(barrierPx - barrierWidth / 2, prevBottom, barrierWidth, h - prevBottom);
        ctx.strokeRect(barrierPx - barrierWidth / 2, prevBottom, barrierWidth, h - prevBottom);
      }

      // Draw slit openings with glow
      for (const slit of slitRegions) {
        const slitGrad = ctx.createLinearGradient(barrierPx - 8, 0, barrierPx + 8, 0);
        slitGrad.addColorStop(0, "rgba(253,224,71,0)");
        slitGrad.addColorStop(0.5, "rgba(253,224,71,0.12)");
        slitGrad.addColorStop(1, "rgba(253,224,71,0)");
        ctx.fillStyle = slitGrad;
        ctx.fillRect(barrierPx - 8, slit.top, 16, slit.bottom - slit.top);
      }

      // Draw detection screen
      const screenGrad = ctx.createLinearGradient(screenPx - 2, 0, screenPx + 4, 0);
      screenGrad.addColorStop(0, "rgba(253,224,71,0.06)");
      screenGrad.addColorStop(0.5, "rgba(253,224,71,0.10)");
      screenGrad.addColorStop(1, "rgba(253,224,71,0.03)");
      ctx.fillStyle = screenGrad;
      ctx.fillRect(screenPx - 2, 0, 6, h);

      ctx.strokeStyle = "rgba(253,224,71,0.18)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(screenPx, 0);
      ctx.lineTo(screenPx, h);
      ctx.stroke();

      // Draw theoretical intensity curve on screen (right side)
      if (showTheory && totalDetectedRef.current > 20) {
        ctx.beginPath();
        ctx.strokeStyle = "rgba(253,224,71,0.35)";
        ctx.lineWidth = 1.5;
        const curveWidth = w - screenPx - 10;
        for (let py = 0; py < h; py += 2) {
          const yRel = (py - halfH) / h;
          const screenDist = (SCREEN_X - BARRIER_X);
          const intensity = nSlitIntensity(yRel, screenDist, nSlits, slitSpacing, slitWidth, wavelength);
          const x = screenPx + 8 + intensity * curveWidth * 0.85;
          if (py === 0) ctx.moveTo(x, py);
          else ctx.lineTo(x, py);
        }
        ctx.stroke();
      }

      // Draw detection dots
      for (const det of detectionsRef.current) {
        const brightness = Math.min(1, det.age / 30);
        ctx.fillStyle = `rgba(253,224,71,${0.35 + 0.55 * brightness})`;
        ctx.beginPath();
        ctx.arc(screenPx + 1.5, halfH + det.y, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Spawn particles
      if (running && !reducedMotion && timestamp - lastSpawn > spawnInterval) {
        lastSpawn = timestamp;
        const screenDistNorm = SCREEN_X - BARRIER_X;
        const targetY = sampleDetection(1, screenDistNorm, nSlits, slitSpacing, slitWidth, wavelength);

        // Randomly pick which slit this photon visually passes through.
        // (Previously this was computed as "closest slit to current y", but
        // since every particle spawns at the same y = halfH, that always
        // resolved to the same slit for every photon — funneling everything
        // through one opening regardless of nSlits.)
        const chosenSlit = slitCenters[Math.floor(Math.random() * slitCenters.length)];

        particlesRef.current.push({
          x: sourcePx,
          y: halfH,
          targetY: halfH + targetY * h,
          vx: (w * 0.006),
          phase: "travel",
          opacity: 1,
          slitY: halfH + chosenSlit,
        });
      }

      // Update and draw particles
      const liveParticles: Particle[] = [];
      for (const p of particlesRef.current) {
        if (p.phase === "travel") {
          p.x += p.vx;
          // Steer gradually toward this particle's assigned slit while approaching barrier
          if (p.x < barrierPx - 20) {
            p.y += (p.slitY - p.y) * 0.06;
          }

          if (p.x >= barrierPx) {
            p.phase = "through";
          }
        } else if (p.phase === "through") {
          p.x += p.vx;
          // Steer toward sampled detection point
          p.y += (p.targetY - p.y) * 0.04;

          if (p.x >= screenPx) {
            p.phase = "detect";
            p.opacity = 1;
            detectionsRef.current.push({ y: p.targetY - halfH, age: 0 });
            totalDetectedRef.current++;
            setTotalDetected(totalDetectedRef.current);
          }
        } else {
          // Fade out at detection
          p.opacity -= 0.08;
        }

        if (p.opacity > 0) {
          // Draw particle with glow
          const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 6);
          glow.addColorStop(0, `rgba(253,224,71,${p.opacity * 0.9})`);
          glow.addColorStop(0.4, `rgba(253,224,71,${p.opacity * 0.3})`);
          glow.addColorStop(1, `rgba(253,224,71,0)`);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(253,224,71,${p.opacity})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
          ctx.fill();

          liveParticles.push(p);
        }
      }
      particlesRef.current = liveParticles;

      // Age detections
      for (const det of detectionsRef.current) {
        det.age++;
      }

      // Labels
      ctx.font = "10px 'Inter', system-ui, sans-serif";
      ctx.fillStyle = "rgba(100,116,139,0.7)";
      ctx.textAlign = "center";
      ctx.fillText("Source", sourcePx, h - 8);
      ctx.fillText("Barrier", barrierPx, h - 8);
      ctx.fillText("Screen", screenPx, h - 8);

      // Slit count label
      ctx.font = "bold 11px 'Inter', system-ui, sans-serif";
      ctx.fillStyle = "rgba(253,224,71,0.5)";
      const slitLabel = nSlits === 1 ? "1 slit" : `${nSlits} slits`;
      ctx.fillText(slitLabel, barrierPx, 16);

      // Detection counter
      ctx.font = "10px 'Inter', system-ui, sans-serif";
      ctx.fillStyle = "rgba(74,222,128,0.7)";
      ctx.textAlign = "right";
      ctx.fillText(`${totalDetectedRef.current} detected`, w - 10, 16);

      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [nSlits, slitWidth, slitSpacing, wavelength, fireRate, running, showTheory, reducedMotion, getSlitCenters]);

  // Handle canvas resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
      // Clear any in-flight particles whose coordinates were based on the
      // old canvas dimensions — they would appear as stray dots after resize.
      particlesRef.current = [];
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  const resetExperiment = () => {
    detectionsRef.current = [];
    particlesRef.current = [];
    totalDetectedRef.current = 0;
    setTotalDetected(0);
  };

  return (
    <div className="flex flex-col gap-4 pb-4">
      <div>
        <h2 className="text-sm font-medium text-lab-text">Multi-Slit Diffraction</h2>
        <p className="mt-1 text-[10px] text-lab-muted">
          Watch individual photons build an interference pattern — select 1 to 6 slits
        </p>
      </div>

      <div className="relative h-[min(52vh,420px)] min-h-[320px] overflow-hidden rounded-md border border-lab-border bg-lab-surface">
        <canvas
          ref={canvasRef}
          className="h-full w-full"
          style={{ imageRendering: "auto" }}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn-primary"
          onClick={() => setRunning((r) => !r)}
        >
          {running ? "Pause" : "Fire"}
        </button>
        <button type="button" className="btn-secondary" onClick={resetExperiment}>
          Reset
        </button>
        <label className="flex items-center gap-1.5 text-[10px] text-lab-muted">
          <input
            type="checkbox"
            className="lab-checkbox"
            checked={showTheory}
            onChange={(e) => setShowTheory(e.target.checked)}
          />
          Show theory curve
        </label>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <div>
            <p className="panel-title mb-2">Number of slits</p>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`rounded px-3 py-1.5 font-mono text-xs transition ${
                    nSlits === n
                      ? "bg-lab-primary/20 text-lab-primary border border-lab-primary/40"
                      : "btn-secondary"
                  }`}
                  onClick={() => setNSlits(n)}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <LabSlider
            label="Slit spacing (d)"
            min={0.02}
            max={0.12}
            step={0.002}
            value={slitSpacing}
            onChange={setSlitSpacing}
            display={slitSpacing.toFixed(3)}
          />
          <LabSlider
            label="Slit width (a)"
            min={0.006}
            max={0.04}
            step={0.001}
            value={slitWidth}
            onChange={setSlitWidth}
            display={slitWidth.toFixed(3)}
          />
        </div>

        <div className="space-y-3">
          <LabSlider
            label="Wavelength (λ)"
            min={0.004}
            max={0.025}
            step={0.001}
            value={wavelength}
            onChange={setWavelength}
            display={wavelength.toFixed(3)}
          />
          <LabSlider
            label="Fire rate (photons/s)"
            min={1}
            max={30}
            step={1}
            value={fireRate}
            onChange={setFireRate}
            display={`${fireRate}`}
          />

          <div className="rounded border border-lab-border bg-black/30 p-3 text-[10px] text-lab-muted space-y-1">
            <p className="text-lab-primary font-medium">
              {nSlits === 1 && "Single-slit diffraction"}
              {nSlits === 2 && "Double-slit interference"}
              {nSlits > 2 && `${nSlits}-slit diffraction grating`}
            </p>
            <p>
              {nSlits === 1
                ? "A single opening produces a broad central maximum with weaker side lobes. The pattern width is inversely proportional to slit width."
                : nSlits === 2
                ? "Two slits produce the classic Young's interference fringes modulated by the single-slit envelope. Fringe spacing depends on slit separation d."
                : `With ${nSlits} slits, principal maxima become sharper (width ∝ 1/N) and (N-2) secondary maxima appear between them — behaving as a diffraction grating.`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}