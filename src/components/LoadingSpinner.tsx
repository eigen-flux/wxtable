import { RefreshCw } from "lucide-react";
import { motion } from "motion/react";

interface LoadingSpinnerProps {
  message?: string;
}

export function LoadingSpinner({ message = "Syncing IMD Observations..." }: LoadingSpinnerProps) {
  return (
    <motion.div 
      key="loader"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="flex-1 flex flex-col items-center justify-center gap-4 py-20"
    >
      <RefreshCw size={48} className="animate-spin text-blue-500" />
      <p className="text-slate-500 dark:text-[#94a3b8] font-bold tracking-widest text-xs uppercase animate-pulse">{message}</p>
    </motion.div>
  );
}
