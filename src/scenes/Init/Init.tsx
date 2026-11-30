import backgroundUrl from "@/assets/init-bgr.png";
import titleUrl from "@/assets/title.png";
import "./Init.css";
import { LoadingBar } from "@/components/LoadingBar";
import { useEffect, useState } from "react";

async function loadData(
  onProgress: (progress: number) => void,
  mockTime = 3000,
): Promise<void> {
  return new Promise((res) => {
    setTimeout(() => onProgress(0.2), 0.2 * mockTime);
    setTimeout(() => onProgress(0.5), 0.5 * mockTime);
    setTimeout(() => onProgress(0.8), 0.8 * mockTime);
    setTimeout(() => onProgress(1), mockTime);
    setTimeout(res, mockTime);
  });
}

interface InitSceneProps {
  onComplete: () => void;
}

export function InitScene({ onComplete }: InitSceneProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let mounted = true;
    async function initialize() {
      try {
        await new Promise((res) => setTimeout(res, 2000));
        await loadData((value: number) => {
          if (mounted) {
            setProgress(value);
          }
        });
        if (mounted) {
          setTimeout(onComplete, 1000);
        }
      } catch (error) {
        console.error("Failed to load game data:", error);
      }
    }

    initialize();

    return () => {
      mounted = false;
    };
  }, [onComplete]);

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
