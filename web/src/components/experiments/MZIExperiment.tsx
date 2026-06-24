import { useEffect, useRef, useState, useCallback, lazy, Suspense } from "react";

import { formatComplex } from "../../engine/bloch";

import { mziStages } from "../../engine/measurement";

import { runMziBatch, type MziBatchResult } from "../../engine/mziBatch";

import { mziProbabilities } from "../../engine/quantum";

import type { C } from "../../engine/complex";

import { useMathPanelStore } from "../../store/mathPanelStore";

import { useLabStore } from "../../store/labStore";

import { QuantumStatePanel } from "../viz/QuantumStatePanel";

import { DetectionStats } from "../viz/DetectionStats";

import { InterferenceChart } from "../viz/InterferenceChart";

import { StateEvolution } from "../viz/StateEvolution";

import { LabSlider } from "../ui/LabSlider";

import { MziGridBench } from "../mzi/MziGridBench";

import { lambdaToPhi, phiToLambda, MZI_LAYOUT } from "../mzi/mziGridGeometry";



const MziBench3D = lazy(() =>

  import("../mzi/MziBench3D").then((m) => ({ default: m.MziBench3D }))

);



export function MZIExperiment() {

  const [phi, setPhi] = useState(Math.PI / 2);

  const [secondBS, setSecondBS] = useState(true);

  const [batch, setBatch] = useState<MziBatchResult | null>(null);

  const [benchView, setBenchView] = useState<"grid" | "3d">("grid");

  const [playing, setPlaying] = useState(false);

  const [progress, setProgress] = useState(0);

  const phaseRef = useRef<HTMLDivElement>(null);

  const setPanel = useMathPanelStore((s) => s.setPanel);

  const colorblind = useLabStore((s) => s.colorblindMode);

  const reducedMotion = useLabStore((s) => s.reducedMotion);



  const stages = mziStages(phi);

  const amplitudes: C[] = secondBS ? stages[3].amplitudes : stages[2].amplitudes;

  const [p0, p1] = secondBS

    ? mziProbabilities(phi)

    : [amplitudes[0].re ** 2 + amplitudes[0].im ** 2, amplitudes[1].re ** 2 + amplitudes[1].im ** 2];



  const lambda = phiToLambda(phi);



  useEffect(() => {

    setPanel({

      title: "Mach–Zehnder",

      equation: secondBS ? "P(D₀) = cos²(φ/2) = cos²(πλ)" : "No BS₂: which-path information",

      lines: [],

      matrix: "U = H · Phase(φ) · H  applied to |0⟩",

      note: "After BS₁ the photon travels both arms at once (superposition). Brightness ∝ |amplitude|².",

    });

  }, [phi, secondBS, setPanel]);



  useEffect(() => {

    if (!playing || reducedMotion) return;

    let frame = 0;

    let last = performance.now();

    const tick = (now: number) => {

      const dt = (now - last) / 1000;

      last = now;

      setProgress((prev) => {

        let next = prev + dt * 0.35;

        if (next >= 1) next = 0;

        return next;

      });

      frame = requestAnimationFrame(tick);

    };

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);

  }, [playing, reducedMotion]);



  const runExperiment = useCallback(() => {

    setBatch(runMziBatch(1024, phi));

  }, [phi]);



  const reset = () => {

    setBatch(null);

    setProgress(0);

    setPlaying(false);

  };



  const stepPhoton = () => {

    setProgress((s) => (s + 0.14 >= 1 ? 0 : s + 0.14));

  };



  return (

    <div className="flex flex-col gap-4 pb-4">

      <div>

        <h2 className="text-sm font-medium text-lab-text">Mach–Zehnder Interferometer</h2>

        <p className="mt-1 text-[10px] text-lab-muted">

          Adjust phase in λ · Play or step the photon through the bench

        </p>

      </div>



      <div className="flex flex-wrap items-end gap-4">

        <div ref={phaseRef} className="w-full max-w-xs">

          <LabSlider

            label={`Phase shift (${lambda.toFixed(2)}λ)`}

            min={0}

            max={1}

            step={0.01}

            value={lambda}

            onChange={(v) => setPhi(lambdaToPhi(v))}

            display={`${lambda.toFixed(2)}λ`}

          />

        </div>

        <div className="flex gap-1">

          <button

            type="button"

            className={`btn-secondary text-xs ${benchView === "grid" ? "border-lab-primary text-lab-primary" : ""}`}

            onClick={() => setBenchView("grid")}

          >

            Grid

          </button>

          <button

            type="button"

            className={`btn-secondary text-xs ${benchView === "3d" ? "border-lab-primary text-lab-primary" : ""}`}

            onClick={() => setBenchView("3d")}

          >

            3D

          </button>

        </div>

      </div>



      <div className="grid gap-4 xl:grid-cols-[1fr_220px]">

        <div className="flex flex-col gap-2">

          <div className="relative h-[min(52vh,420px)] min-h-[320px] overflow-hidden rounded-md border border-lab-border bg-lab-surface">

            {benchView === "grid" ? (

              <MziGridBench

                phi={phi}

                secondBS={secondBS}

                progress={progress}

                p0={p0}

                p1={p1}

                colorblind={colorblind}

                onPhaseShifterClick={() => phaseRef.current?.querySelector("input")?.focus()}

              />

            ) : (

              <Suspense fallback={<div className="flex h-full items-center justify-center text-sm text-lab-muted">Loading 3D…</div>}>

                <MziBench3D

                  phi={phi}

                  secondBS={secondBS}

                  progress={progress}

                  colorblind={colorblind}

                />

              </Suspense>

            )}

          </div>

          <div className="flex flex-wrap gap-2">

            <button type="button" className="btn-primary" onClick={() => setPlaying((p) => !p)}>

              {playing ? "Pause" : "Play"}

            </button>

            <button type="button" className="btn-secondary" onClick={stepPhoton}>

              Step

            </button>

            <button type="button" className="btn-secondary" onClick={runExperiment}>

              Run 1024 shots

            </button>

            <button type="button" className="btn-secondary" onClick={reset}>

              Reset

            </button>

            <button type="button" className="btn-secondary" onClick={() => setSecondBS(!secondBS)}>

              {secondBS ? "Remove BS₂" : "Insert BS₂"}

            </button>

          </div>

          <div className="mt-4 flex-1">
            <StateEvolution stages={stages} />
          </div>

        </div>



        <aside className="flex flex-col gap-4 xl:border-l xl:border-lab-border xl:pl-3">

          <QuantumStatePanel
            labels={["|0⟩ upper", "|1⟩ lower"]}
            amplitudes={amplitudes}
            displayMode="photon-mzi"
            mziGridX={MZI_LAYOUT.phaseShifter[0]}
            outcomes={[
              { label: "P(D₀)", value: `${(100 * p0).toFixed(1)}%` },
              { label: "P(D₁)", value: `${(100 * p1).toFixed(1)}%` },
              { label: "Phase", value: `${lambda.toFixed(2)}λ` },
              { label: "BS₂", value: secondBS ? "inserted" : "removed" },
            ]}
          />

          <DetectionStats batch={batch} colorblind={colorblind} />

          <InterferenceChart currentPhi={phi} colorblind={colorblind} />

          <div className="font-mono text-[10px] text-lab-muted">

            φ = {(phi / Math.PI).toFixed(3)}π = {lambda.toFixed(3)}λ

            <br />

            α = {formatComplex(amplitudes[0])}

            <br />

            β = {formatComplex(amplitudes[1])}

            <br />

            P₀ = {p0.toFixed(4)} · P₁ = {p1.toFixed(4)}

          </div>

        </aside>

      </div>



    </div>

  );

}

