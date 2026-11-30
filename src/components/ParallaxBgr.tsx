import type { ReactNode } from "react";
import "./ParallaxBgr.css";
import layer0Url from "@/assets/parallax00.png";
import layer1Url from "@/assets/parallax01.png";
import layer2Url from "@/assets/parallax02.png";

interface ParallaxBgrProps {
  children: ReactNode;
}

export default function ParallaxBgr({ children }: ParallaxBgrProps) {
  return (
    <div className="fixed inset-0 isolate flex items-center justify-center overflow-hidden bg-[#76428a]">
      {/* Background layer 1 - trees */}
      <div
        aria-hidden="true"
        className="parallax-layer parallax-trees"
        style={{
          backgroundImage: `url(${layer0Url})`,
        }}
      />

      {/* Background layer 2 - distant scenery */}
      <div
        aria-hidden="true"
        className="parallax-layer parallax-sky"
        style={{
          backgroundImage: `url(${layer1Url})`,
        }}
      />

      {/* Static moon */}
      <img
        src={layer2Url}
        alt="Moon"
        aria-hidden="true"
        className="absolute right-8 top-8 z-0 h-1/3 object-contain"
      />

      {/* Foreground content */}
      <div className="relative z-20">{children}</div>
    </div>
  );
}
