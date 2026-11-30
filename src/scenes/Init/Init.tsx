import backgroundUrl from "@/assets/init-bgr.png";
import titleUrl from "@/assets/title.png";
import "./Init.css";
import { LoadingBar } from "@/components/LoadingBar";
import { useEffect, useState } from "react";

async function loadData(onProgress: (progress: number) => void): Promise<void> {
  return new Promise((res) => {
    setTimeout(() => onProgress(0.2), 2000);
    setTimeout(() => onProgress(0.5), 5000);
    setTimeout(() => onProgress(0.8), 8000);
    setTimeout(() => onProgress(1), 10000);
    setTimeout(res, 10000);
  });
}

export function InitScene() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let mounted = true;
    async function initialize() {
      try {
        await loadData((value: number) => {
          if (mounted) {
            setProgress(value);
          }
        });
      } catch (error) {
        console.error("Failed to load game data:", error);
      }
    }

    initialize();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${backgroundUrl})` }}
      />

      {/* Tint */}
      <div className="absolute inset-0 bg-black/75" />

      {/* Title */}
      <img
        src={titleUrl}
        alt="Game title"
        className="absolute left-1/2 top-1/2 w-3/4 max-w-2xl title-intro"
      />

      {/* Loading bar - fixed at screen center */}
      <LoadingBar
        progress={progress}
        className="absolute left-1/2 top-1/2
             w-3/4 max-w-3xl
             -translate-x-1/2 -translate-y-1/2
             loading-bar-intro"
      />
    </div>
  );
}
