"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "../Icon";

interface DetectedBarcode {
  rawValue: string;
}
interface BarcodeDetectorLike {
  detect(source: CanvasImageSource): Promise<DetectedBarcode[]>;
}
type DetectorCtor = new (opts: { formats: string[] }) => BarcodeDetectorLike;

type CameraState = "checking" | "unsupported" | "off" | "starting" | "on" | "denied" | "error";

/**
 * Camera scanning with the browser's built-in BarcodeDetector (Chrome on
 * Android, ChromeOS and macOS; Safari behind a flag). Where it's missing the
 * desk falls back to typing the code, which also suits handheld USB scanners.
 */
export function Scanner({ onCode }: { onCode: (code: string) => void }) {
  const [state, setState] = useState<CameraState>("checking");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const lastRef = useRef<{ code: string; at: number }>({ code: "", at: 0 });
  const onCodeRef = useRef(onCode);
  onCodeRef.current = onCode;

  useEffect(() => {
    const ok = "BarcodeDetector" in window && !!navigator.mediaDevices?.getUserMedia;
    setState(ok ? "off" : "unsupported");
    return () => stop();
  }, []);

  function stop() {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }

  async function start() {
    setState("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      streamRef.current = stream;
      const video = videoRef.current!;
      video.srcObject = stream;
      await video.play();
      const Detector = (window as unknown as { BarcodeDetector: DetectorCtor }).BarcodeDetector;
      const detector = new Detector({ formats: ["qr_code"] });
      setState("on");
      timerRef.current = window.setInterval(async () => {
        if (video.readyState < 2) return;
        try {
          const found = await detector.detect(video);
          const raw = found[0]?.rawValue;
          if (!raw) return;
          // Ignore the same ticket held in front of the camera for a few seconds.
          const now = Date.now();
          if (raw === lastRef.current.code && now - lastRef.current.at < 4000) return;
          lastRef.current = { code: raw, at: now };
          onCodeRef.current(raw);
        } catch {
          /* a dropped frame; try the next one */
        }
      }, 250);
    } catch (e) {
      stop();
      setState(e instanceof DOMException && e.name === "NotAllowedError" ? "denied" : "error");
    }
  }

  function turnOff() {
    stop();
    setState("off");
  }

  const message: Record<CameraState, string> = {
    checking: "Checking the camera…",
    unsupported: "This browser can't read QR codes from the camera. Type the code below, or use a handheld scanner.",
    off: "Point the tablet camera at the QR code on a phone or printed ticket.",
    starting: "Starting the camera…",
    on: "Scanning. Hold the QR code inside the frame.",
    denied: "Camera access was blocked. Allow it in the browser settings, or type the code below.",
    error: "The camera didn't start. Type the code below instead.",
  };

  return (
    <div>
      <div className="on-dark relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-[var(--radius-panel)] bg-navy text-white">
        <video
          ref={videoRef}
          muted
          playsInline
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover ${state === "on" ? "" : "invisible"}`}
        />
        {state === "on" ? (
          <div aria-hidden="true" className="relative h-[58%] max-h-56 w-auto">
            <div className="aspect-square h-full rounded-[10px] border-[3px] border-green shadow-[0_0_0_2000px_rgba(34,42,53,0.45)]" />
          </div>
        ) : (
          <div className="relative flex max-w-sm flex-col items-center gap-3 px-6 text-center">
            <Icon name="scan" size={44} className="text-green" />
            <p className="text-[15px] text-white/85">{message[state]}</p>
            {(state === "off" || state === "denied" || state === "error") && (
              <button type="button" className="btn btn-accent mt-1" onClick={start}>
                {state === "off" ? "Start camera" : "Try again"}
              </button>
            )}
          </div>
        )}
        {state === "on" && (
          <button type="button" className="btn btn-ghost-dark absolute bottom-3 right-3 bg-navy/70" onClick={turnOff}>
            Stop camera
          </button>
        )}
      </div>
      <p className="sr-only" role="status">
        {message[state]}
      </p>
    </div>
  );
}
