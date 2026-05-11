import { Menu, Moon, Sun } from "lucide-react";

interface TopBarProps {
  isDarkMode: boolean;
  toggleTheme: () => void;
  setSidebarOpen: (open: boolean) => void;
}

/** Mobile header bar */
export function MobileHeader({ isDarkMode, toggleTheme, setSidebarOpen }: TopBarProps & { sidebarOpen?: boolean }) {
  return (
    <div className="md:hidden flex items-center justify-between p-4 bg-white dark:bg-[#0f172a] border-b border-slate-200 dark:border-[#334155] z-50 shadow-sm">
      <h1 className="text-lg font-bold text-blue-600 dark:text-[#3b82f6]">WxTable</h1>
      <div className="flex items-center gap-3">
        <button onClick={toggleTheme} className="p-2 text-slate-500 dark:text-[#cbd5e1] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <button onClick={() => setSidebarOpen(true)} className="p-2 text-slate-500 dark:text-[#cbd5e1] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
          <Menu size={24} />
        </button>
      </div>
    </div>
  );
}

/** Desktop header bar */
export function DesktopHeader({ isDarkMode, toggleTheme, setSidebarOpen }: TopBarProps) {
  return (
    <div className="hidden md:flex items-center justify-between p-4 bg-white dark:bg-[#0f172a] border-b border-slate-200 dark:border-[#334155] z-30 shadow-sm transition-colors">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-bold text-blue-600 dark:text-[#3b82f6]">WxTable</h1>
      </div>
      <div className="flex items-center gap-3">
        <button 
          onClick={toggleTheme} 
          className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          {isDarkMode ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} className="text-indigo-500" />}
          {isDarkMode ? 'Light' : 'Dark'}
        </button>
        <button 
          onClick={() => setSidebarOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-bold transition-all shadow-md active:scale-95"
        >
          <Menu size={18} />
          Settings
        </button>
      </div>
    </div>
  );
}
