interface LoadingBarProps {
  progress: number;
  color?: string;
  backgroundColor?: string;
  className?: string;
}

export function LoadingBar({
  progress,
  color = "#e33434",
  backgroundColor = "#333333",
  className = "",
}: LoadingBarProps) {
  const value = Math.min(100, Math.max(0, Math.floor(100 * progress)));

  return (
    <div
      className={`h-3 w-full p-[3px] ${className}`}
      style={{ backgroundColor }}
    >
      <div
        className="h-full origin-left transition-[width] duration-300 ease-out"
        style={{
          width: `${value}%`,
          backgroundColor: color,
        }}
      />
    </div>
  );
}
