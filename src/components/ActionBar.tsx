import { Share2, Download, ExternalLink, RefreshCw } from "lucide-react";
import { ExportFormat } from "../types/weather";
import { IMD_URL } from "../constants/weather";

interface ActionBarProps {
  loading: boolean;
  isCapturing: boolean;
  exportFormat: ExportFormat;
  onRefresh: () => void;
  onDownload: () => void;
  onShare: () => void;
}

export function ActionBar({ loading, isCapturing, exportFormat, onRefresh, onDownload, onShare }: ActionBarProps) {
  return (
    <div className="w-full flex md:flex-row flex-col items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800 mt-2">
      <button 
        onClick={onRefresh}
        disabled={loading}
        className="w-full md:w-auto flex items-center justify-center gap-2 bg-white dark:bg-[#1e293b] hover:bg-slate-50 dark:hover:bg-[#334155] border border-slate-300 dark:border-[#334155] text-slate-700 dark:text-slate-200 px-6 py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-50 shadow-sm"
        title="Refresh Data"
      >
        <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
        Refresh
      </button>
      <div className="flex w-full md:w-auto gap-3">
        <button 
          onClick={onDownload}
          disabled={isCapturing}
          className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white dark:bg-[#1e293b] hover:bg-slate-50 dark:hover:bg-[#334155] border border-slate-300 dark:border-[#334155] text-slate-700 dark:text-slate-200 px-6 py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-50 shadow-sm"
          title={`Download ${exportFormat.toUpperCase()}`}
        >
          <Download size={18} />
          <span className="md:inline hidden">Download</span>
          <span className="md:hidden">Save</span>
        </button>
        <a 
          href={IMD_URL} 
          target="_blank" rel="noopener noreferrer"
          className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white dark:bg-[#1e293b] hover:bg-slate-50 dark:hover:bg-[#334155] border border-slate-300 dark:border-[#334155] text-slate-700 dark:text-slate-200 px-6 py-3 rounded-xl text-sm font-bold transition-all shadow-sm"
          title="Open Source"
        >
          <ExternalLink size={18} />
          <span className="md:inline hidden">Source</span>
          <span className="md:hidden">Link</span>
        </a>
      </div>
      <button 
        onClick={onShare}
        disabled={isCapturing}
        className="w-full md:w-auto flex items-center justify-center gap-2 bg-[#10b981] hover:bg-[#059669] text-white px-8 py-3 rounded-xl text-sm font-bold transition-all shadow-md active:scale-[0.98] disabled:opacity-50"
        title="Share to WhatsApp"
      >
        <Share2 size={18} />
        Share to WhatsApp
      </button>
    </div>
  );
}
