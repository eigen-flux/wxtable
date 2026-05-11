import { RefreshCw } from "lucide-react";
import { ExportFormat } from "../types/weather";

interface CaptureOverlayProps {
  isCapturing: boolean;
  exportFormat: ExportFormat;
}

export function CaptureOverlay({ isCapturing, exportFormat }: CaptureOverlayProps) {
  if (!isCapturing) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex flex-col items-center justify-center gap-4">
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-2xl flex flex-col items-center gap-3 border border-slate-200 dark:border-slate-700">
        <RefreshCw size={32} className="animate-spin text-blue-600 dark:text-blue-500" />
        <p className="font-bold text-xs uppercase tracking-widest text-slate-700 dark:text-slate-300">Processing {exportFormat}...</p>
      </div>
    </div>
  );
}
