import { useState, useEffect, useRef, useCallback } from "react";
import { toJpeg } from "html-to-image";
import { motion, AnimatePresence } from "motion/react";

// Types & Constants
import { ExportFormat, SortField, SortOrder, WeatherParam, ViewMode } from "./types/weather";
import { DEFAULT_SETTINGS } from "./constants/weather";
import { formatLogTime } from "./utils/weatherUtils";

// Hooks
import { useWeather } from "./hooks/useWeather";

// Services
import { captureTable, downloadImage, shareWhatsApp } from "./services/exportService";

// Components
import { Sidebar } from "./components/Sidebar";
import { ExportTable } from "./components/ExportTable";
import { MobileHeader, DesktopHeader } from "./components/TopBar";
import { PreviewPanel } from "./components/PreviewPanel";
import { ActionBar } from "./components/ActionBar";
import { LoadingSpinner } from "./components/LoadingSpinner";
import { ErrorDisplay } from "./components/ErrorDisplay";
import { CaptureOverlay } from "./components/CaptureOverlay";

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return true; // Default dark
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(prev => !prev);
  
  // Settings State
  const [exportFormat, setExportFormat] = useState<ExportFormat>(DEFAULT_SETTINGS.EXPORT_FORMAT);
  const [sortField, setSortField] = useState<SortField>(DEFAULT_SETTINGS.SORT_FIELD);
  const [sortOrder, setSortOrder] = useState<SortOrder>(DEFAULT_SETTINGS.SORT_ORDER);
  const [rowCount, setRowCount] = useState<number>(DEFAULT_SETTINGS.ROW_COUNT);
  const [selectedParams, setSelectedParams] = useState<WeatherParam[]>(DEFAULT_SETTINGS.SELECTED_PARAMS);
  const [viewMode, setViewMode] = useState<ViewMode>(DEFAULT_SETTINGS.VIEW_MODE);
  const [uiPreviewUrl, setUiPreviewUrl] = useState<string | null>(null);
  const [scale, setScale] = useState(1);

  const [logs, setLogs] = useState<string[]>([
    "Initializing RMC Nagpur OBS...",
    "System ready."
  ]);

  const addLog = useCallback((msg: string) => {
    const time = formatLogTime();
    setLogs(prev => [`[${time}] ${msg}`, ...prev.slice(0, 5)]);
  }, []);

  // Custom Hook for Weather Data
  const { 
    data, 
    processedData, 
    loading, 
    error,
    fetchData, 
    initialRowCount 
  } = useWeather(sortField, sortOrder, rowCount, selectedParams, viewMode, addLog);

  const hiddenTableRef = useRef<HTMLDivElement>(null);
  const hasSyncedRowCount = useRef(false);

  // Safeguard: Reset sort field if display column is hidden
  useEffect(() => {
    if (viewMode === 'selective' && sortField !== 'city' && !['rh1', 'rh2'].includes(sortField)) {
       let isIncluded = false;
       if (sortField.startsWith('max') && selectedParams.includes('max')) isIncluded = true;
       if (sortField.startsWith('min') && selectedParams.includes('min')) isIncluded = true;
       if (sortField.startsWith('rain') && (selectedParams.includes('rain0830') || selectedParams.includes('rain1730'))) {
         if (sortField === 'rain0830' && selectedParams.includes('rain0830')) isIncluded = true;
         if (sortField === 'rain1730' && selectedParams.includes('rain1730')) isIncluded = true;
       }
       if (sortField.startsWith('rh') && selectedParams.includes('rh')) isIncluded = true;

       if (!isIncluded && sortField !== 'city') {
         setSortField('city');
       }
    }
  }, [selectedParams, sortField, viewMode]);

  // Sync initial row count once when data arrives
  useEffect(() => {
    if (data && initialRowCount > 0 && !hasSyncedRowCount.current) {
      setRowCount(initialRowCount);
      hasSyncedRowCount.current = true;
    }
    if (!data) {
      hasSyncedRowCount.current = false;
    }
  }, [data, initialRowCount]);

  // Generate UI Preview Image
  useEffect(() => {
    let active = true;
    const generatePreview = async () => {
      if (!hiddenTableRef.current || !processedData || !active) return;
      try {
        const preview = await toJpeg(hiddenTableRef.current, {
          pixelRatio: 1.5,
          quality: 0.9,
          cacheBust: true,
          skipFonts: true,
          style: { fontFamily: "Verdana, Geneva, sans-serif" },
          filter: (node: Node) => {
            if (node instanceof HTMLElement && (node.tagName === 'STYLE' || node.tagName === 'LINK')) {
              return false;
            }
            return true;
          }
        });
        if (active) setUiPreviewUrl(preview);
      } catch (err) {
        console.warn("Preview generation failed", err);
      }
    };
    
    if (processedData) {
      const timer = setTimeout(generatePreview, 500); 
      return () => {
        active = false;
        clearTimeout(timer);
      };
    }
  }, [processedData]);

  const resetSettings = () => {
    setExportFormat(DEFAULT_SETTINGS.EXPORT_FORMAT);
    setSortField(DEFAULT_SETTINGS.SORT_FIELD);
    setSortOrder(DEFAULT_SETTINGS.SORT_ORDER);
    setRowCount(initialRowCount || DEFAULT_SETTINGS.ROW_COUNT);
    setSelectedParams(DEFAULT_SETTINGS.SELECTED_PARAMS);
    setViewMode(DEFAULT_SETTINGS.VIEW_MODE);
    addLog("Settings reset to default.");
  };

  const handleCaptureAction = async (action: 'download' | 'share') => {
    setIsCapturing(true);
    const result = await captureTable(hiddenTableRef.current, exportFormat, processedData, addLog);
    
    if (result) {
      if (action === 'download') {
        downloadImage(result.content, exportFormat, addLog, result.type === 'text');
      } else if (action === 'share') {
        await shareWhatsApp(result, exportFormat, addLog);
      }
    }
    setIsCapturing(false);
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-slate-100 dark:bg-[#0f172a] text-slate-900 dark:text-[#f8fafc] overflow-hidden font-sans transition-colors duration-300">
      
      {/* Mobile Top Header */}
      <MobileHeader 
        isDarkMode={isDarkMode} 
        toggleTheme={toggleTheme} 
        setSidebarOpen={setSidebarOpen} 
      />

      <Sidebar 
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        exportFormat={exportFormat}
        setExportFormat={setExportFormat}
        sortField={sortField}
        setSortField={setSortField}
        sortOrder={sortOrder}
        setSortOrder={setSortOrder}
        rowCount={rowCount}
        setRowCount={setRowCount}
        maxRowCount={data?.rows.length ? data.rows.length - 3 : 20}
        viewMode={viewMode}
        setViewMode={setViewMode}
        selectedParams={selectedParams}
        setSelectedParams={setSelectedParams}
        resetSettings={resetSettings}
        logs={logs}
      />

      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Desktop Top Header */}
        <DesktopHeader 
          isDarkMode={isDarkMode} 
          toggleTheme={toggleTheme} 
          setSidebarOpen={setSidebarOpen} 
        />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto w-full p-4 md:p-8 flex flex-col items-center bg-slate-50 dark:bg-[#111827] transition-colors duration-300">
          <div className="w-full max-w-5xl flex flex-col items-center">
            <AnimatePresence mode="wait">
              {loading && !data ? (
                <LoadingSpinner />
              ) : error && !data ? (
                <ErrorDisplay error={error} onRetry={fetchData} />
              ) : data && processedData && (
                <motion.div
                  key="content"
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="w-full flex flex-col items-center gap-6"
                >
                  {/* Preview Image */}
                  <div className="w-full flex flex-col gap-3 items-center">
                    <PreviewPanel 
                      uiPreviewUrl={uiPreviewUrl} 
                      scale={scale} 
                      setScale={setScale} 
                    />
                  </div>

                  {/* Hidden High-Res Export Table */}
                  <ExportTable ref={hiddenTableRef} processedData={processedData} />

                  {/* Bottom Action Bar */}
                  <ActionBar
                    loading={loading}
                    isCapturing={isCapturing}
                    exportFormat={exportFormat}
                    onRefresh={fetchData}
                    onDownload={() => handleCaptureAction('download')}
                    onShare={() => handleCaptureAction('share')}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Capture Overlay */}
      <CaptureOverlay isCapturing={isCapturing} exportFormat={exportFormat} />
    </div>
  );
}
