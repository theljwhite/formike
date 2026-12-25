"use client";

interface SceneFallbackProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

/**
 * Calm, accessible fallback displayed if WebGL is unsupported,
 * loses context, or encounters a runtime rendering error.
 */
export function SceneFallback({
  title = "3D View Unavailable",
  message = "Your browser could not initialize the interactive 3D space. Please refresh the page or try a browser with WebGL enabled.",
  onRetry,
}: SceneFallbackProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 flex h-dvh w-full items-center justify-center bg-background px-6 text-center safe-area-inset"
    >
      <div className="max-w-sm space-y-4">
        <h2 className="text-lg font-medium tracking-tight text-foreground">
          {title}
        </h2>
        <p className="text-sm leading-relaxed text-slate-600">{message}</p>
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center justify-center rounded-full border border-slate-900/15 bg-white/50 px-5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-white/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900/40"
          >
            Try again
          </button>
        ) : null}
      </div>
    </div>
  );
}
