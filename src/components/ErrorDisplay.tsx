import { RefreshCw } from "lucide-react";
import { motion } from "motion/react";

interface ErrorDisplayProps {
  error: string;
  onRetry: () => void;
}

export function ErrorDisplay({ error, onRetry }: ErrorDisplayProps) {
  return (
    <motion.div 
      key="error"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="flex-1 flex flex-col items-center justify-center gap-4 py-20 text-center"
    >
      <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-6 rounded-2xl border border-red-200 dark:border-red-900/50">
        <p className="font-bold text-lg mb-2">Failed to load data</p>
        <p className="text-sm mb-4">{error}</p>
        <button 
          onClick={onRetry}
          className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl text-sm font-bold transition-all mx-auto"
        >
          <RefreshCw size={18} />
          Retry
        </button>
      </div>
    </motion.div>
  );
}
