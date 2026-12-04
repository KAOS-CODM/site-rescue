import { useCallback, useEffect, useRef, useState } from "react";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import HowItWorks from "./components/HowItWorks";
import WhatWeCheck from "./components/WhatWeCheck";
import Faq from "./components/Faq";
import Footer from "./components/Footer";
import Scanning from "./components/Scanning";
import Results from "./components/Results";
import {
  generatePlan,
  isAbort,
  runScan,
  type RescuePlan,
  type ScanProgress,
  type ScanResult,
} from "./lib/api";

type View = "home" | "scanning" | "results";
export type PlanStatus = "idle" | "loading" | "ready" | "error";

const messageOf = (err: unknown, fallback: string) =>
  err instanceof Error && err.message ? err.message : fallback;

export default function App() {
  const [view, setView] = useState<View>("home");
  const [target, setTarget] = useState("");
  const [progress, setProgress] = useState<ScanProgress | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  const [plan, setPlan] = useState<RescuePlan | null>(null);
  const [planStatus, setPlanStatus] = useState<PlanStatus>("idle");
  const [planError, setPlanError] = useState<string | null>(null);

  const scanAbort = useRef<AbortController | null>(null);
  const planAbort = useRef<AbortController | null>(null);

  useEffect(
    () => () => {
      scanAbort.current?.abort();
      planAbort.current?.abort();
    },
    [],
  );

  const requestPlan = useCallback(async (scan: ScanResult) => {
    planAbort.current?.abort();
    const controller = new AbortController();
    planAbort.current = controller;
    setPlanStatus("loading");
    setPlanError(null);
    try {
      const generated = await generatePlan(
        scan.findings ?? [],
        scan.pages ?? [],
        controller.signal,
      );
      if (controller.signal.aborted) return;
      setPlan(generated);
      setPlanStatus("ready");
    } catch (err) {
      if (isAbort(err) || controller.signal.aborted) return;
      setPlan(null);
      setPlanError(
        messageOf(err, "The rescue plan could not be generated right now."),
      );
      setPlanStatus("error");
    }
  }, []);

  const startScan = useCallback(
    async (url: string) => {
      scanAbort.current?.abort();
      planAbort.current?.abort();
      const controller = new AbortController();
      scanAbort.current = controller;

      setTarget(url);
      setResult(null);
      setProgress(null);
      setScanError(null);
      setPlan(null);
      setPlanStatus("idle");
      setPlanError(null);
      setView("scanning");
      window.scrollTo({ top: 0, behavior: "auto" });

      try {
        const scan = await runScan(url, {
          signal: controller.signal,
          onProgress: (p) => {
            if (!controller.signal.aborted) setProgress(p);
          },
        });
        if (controller.signal.aborted) return;
        setResult(scan);
        setView("results");
        window.scrollTo({ top: 0, behavior: "auto" });
        void requestPlan(scan);
      } catch (err) {
        if (isAbort(err) || controller.signal.aborted) return;
        setScanError(messageOf(err, "The scan could not be completed."));
        setView("home");
        window.setTimeout(() => {
          document
            .getElementById("scan")
            ?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 60);
      }
    },
    [requestPlan],
  );

  const cancelScan = useCallback(() => {
    scanAbort.current?.abort();
    scanAbort.current = null;
    setProgress(null);
    setView("home");
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const newScan = useCallback(() => {
    scanAbort.current?.abort();
    planAbort.current?.abort();
    setResult(null);
    setPlan(null);
    setPlanStatus("idle");
    setPlanError(null);
    setProgress(null);
    setScanError(null);
    setView("home");
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const rescan = useCallback(() => {
    const url = result?.finalUrl ?? result?.url ?? target;
    if (url) void startScan(url);
  }, [result, target, startScan]);

  const retryPlan = useCallback(() => {
    if (result) void requestPlan(result);
  }, [result, requestPlan]);

  const goHome = useCallback(
    (hash?: string) => {
      if (view !== "home") {
        setView("home");
        if (hash) {
          window.setTimeout(() => {
            document
              .getElementById(hash)
              ?.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 60);
        }
      }
    },
    [view],
  );

  return (
    <div className="min-h-screen bg-ink text-bone antialiased">
      <Nav
        onNavigate={goHome}
        onNewScan={newScan}
        showNewScan={view !== "home"}
      />
      <main>
        {view === "home" && (
          <>
            <Hero onScan={startScan} serverError={scanError} />
            <HowItWorks />
            <WhatWeCheck />
            <Faq />
          </>
        )}
        {view === "scanning" && (
          <Scanning target={target} progress={progress} onCancel={cancelScan} />
        )}
        {view === "results" && result && (
          <Results
            result={result}
            plan={plan}
            planStatus={planStatus}
            planError={planError}
            onRetryPlan={retryPlan}
            onRescan={rescan}
            onNewScan={newScan}
          />
        )}
      </main>
      <Footer onNavigate={goHome} />
    </div>
  );
}
