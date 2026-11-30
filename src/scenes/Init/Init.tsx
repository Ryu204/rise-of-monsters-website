import backgroundUrl from "@/assets/init-bgr.png";
import titleUrl from "@/assets/title.png";
import "./Init.css";
import { LoadingBar } from "@/components/LoadingBar";
import { useEffect, useState, type SetStateAction } from "react";
import { session } from "@/api/auth";
import type { ResponsedUser } from "@/api/endpoints";

type UserRestoredCallback = (user: ResponsedUser | null) => void;

function loadUser(): Promise<ResponsedUser | null> {
  return session.restore();
}

type Data = {
  restoredUser: ResponsedUser | null;
};
async function loadData(
  onProgress: (progress: number) => void,
  abortSignal: AbortSignal,
  mockTime = 3000,
): Promise<Data | undefined> {
  const restoredUser = await loadUser();
  onProgress(0.2);

  await new Promise((res) => setTimeout(res, 0.3 * mockTime));
  if (abortSignal.aborted) return;
  onProgress(0.5);

  await new Promise((res) => setTimeout(res, 0.3 * mockTime));
  if (abortSignal.aborted) return;
  onProgress(0.8);

  await new Promise((res) => setTimeout(res, 0.2 * mockTime));
  if (abortSignal.aborted) return;
  onProgress(1.0);
  return { restoredUser };
}

interface InitSceneProps {
  onComplete: (restoredUser: ResponsedUser | null) => void;
}

export function InitScene({ onComplete }: InitSceneProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const abortController = new AbortController();
    const abortSignal = abortController.signal;

    async function initialize() {
      try {
        // Wait for intro animation
        await new Promise((res) => setTimeout(res, 2000));
        if (abortSignal.aborted) return;
        const data = await loadData(
          (value: number) => setProgress(value),
          abortSignal,
        );
        // Avoid abrupt switch
        await new Promise((res) => setTimeout(res, 1000));
        if (abortSignal.aborted) return;
        if (!data) throw new Error("Data must exist if not aborted");
        onComplete(data.restoredUser);
      } catch (error) {
        console.error("Failed to load game data:", error);
      }
    }

    initialize();

    return () => abortController.abort();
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
