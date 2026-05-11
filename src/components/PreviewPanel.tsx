import { RefreshCw, ZoomIn, ZoomOut, Minimize2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface PreviewPanelProps {
  uiPreviewUrl: string | null;
  scale: number;
  setScale: React.Dispatch<React.SetStateAction<number>>;
}

export function PreviewPanel({ uiPreviewUrl, scale, setScale }: PreviewPanelProps) {
  return (
    <div className="w-full bg-white border border-slate-200 shadow-sm relative overflow-hidden rounded-xl flex flex-col items-center">
      <AnimatePresence>
        {uiPreviewUrl && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-4 right-4 z-10 flex gap-2"
          >
            <button 
              onClick={() => setScale(prev => Math.min(prev + 0.5, 3))}
              className="p-2 bg-white/80 backdrop-blur border border-slate-200 rounded-lg shadow-sm hover:bg-white transition-colors text-slate-700"
              title="Zoom In"
            >
              <ZoomIn size={18} />
            </button>
            <button 
              onClick={() => setScale(prev => Math.max(prev - 0.5, 1))}
              className="p-2 bg-white/80 backdrop-blur border border-slate-200 rounded-lg shadow-sm hover:bg-white transition-colors text-slate-700"
              title="Zoom Out"
            >
              <ZoomOut size={18} />
            </button>
            {scale > 1 && (
              <button 
                onClick={() => setScale(1)}
                className="p-2 bg-white/80 backdrop-blur border border-slate-200 rounded-lg shadow-sm hover:bg-white transition-colors text-slate-700"
                title="Reset Zoom"
              >
                <Minimize2 size={18} />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full flex items-center justify-center p-0 h-auto min-h-[100px] bg-slate-50">
        {uiPreviewUrl ? (
          <div className="w-full h-full overflow-hidden flex justify-center items-center relative">
            <motion.img 
              src={uiPreviewUrl} 
              alt="Weather Table Preview"
              className="w-full h-auto object-contain cursor-move touch-none"
              referrerPolicy="no-referrer"
              animate={{ scale }}
              drag={scale > 1}
              dragConstraints={{ 
                left: -((scale - 1) * 300), 
                right: (scale - 1) * 300, 
                top: -((scale - 1) * 300), 
                bottom: (scale - 1) * 300 
              }}
              dragElastic={0.05}
              initial={false}
              whileTap={{ cursor: 'grabbing' }}
            />
            {scale === 1 && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center md:hidden opacity-0 hover:opacity-100 transition-opacity">
                <div className="bg-black/40 text-white px-3 py-1 rounded-full text-[10px] backdrop-blur-sm">Pinch to Zoom</div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 text-slate-400 py-20 w-full">
            <RefreshCw size={32} className="animate-spin" />
            <p className="text-[10px] font-bold uppercase tracking-widest">Generating High-Res Preview...</p>
          </div>
        )}
      </div>
    </div>
  );
}
