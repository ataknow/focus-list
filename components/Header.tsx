import { useState } from "react";
import { Moon, Sun } from "lucide-react";

interface HeaderProps {
  currentList: string;
  lists: string[];
  onSelectList: (list: string) => void;
  onCreateList: (name: string) => void;
  onDeleteList: (name: string) => void;
  onRenameList: (oldName: string, newName: string) => void;
  onToggleTheme: () => void;
  isDark: boolean;
  batteryLevel: number | null;
  isOnline: boolean;
  lastSync: string | null;
  syncStatus: "synced" | "syncing" | "error";
  showBackButton?: boolean;
  onBack?: () => void;
  view: string;
}

export function Header({
  currentList,
  lists,
  onSelectList,
  onCreateList,
  onDeleteList,
  onRenameList,
  onToggleTheme,
  isDark,
  batteryLevel,
  isOnline,
  lastSync,
  syncStatus,
  showBackButton,
  onBack,
  view,
}: HeaderProps) {
  const [showListDropdown, setShowListDropdown] = useState(false);

  return (
    <header className={`px-4 py-3 flex items-center justify-between border-b transition-colors duration-300 ${
      isDark ? "bg-[#1A1A1A] border-zinc-800" : "bg-stone-50 border-stone-200"
    }`}>
      <div className="flex items-center gap-3">
        {showBackButton && (
          <button
            onClick={onBack}
            className={`p-2 rounded-lg transition-colors ${isDark ? "hover:bg-zinc-800 text-white" : "hover:bg-stone-200 text-stone-900"}`}
          >
            ←
          </button>
        )}
        
        <div className="relative">
          <button
            onClick={() => setShowListDropdown(!showListDropdown)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg font-semibold transition-colors ${
              isDark ? "hover:bg-zinc-800 text-white" : "hover:bg-stone-200 text-stone-900"
            }`}
          >
            <span className="truncate max-w-[150px]">{currentList}</span>
            <svg className="w-4 h-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {showListDropdown && (
            <div className={`absolute top-full left-0 mt-2 w-56 rounded-xl shadow-2xl z-50 overflow-hidden border animate-in slide-in-from-top-2 ${
              isDark ? "bg-zinc-800 border-zinc-700" : "bg-white border-stone-200"
            }`}>
              <div className="p-2">
                {lists.map((list) => (
                  <button
                    key={list}
                    onClick={() => {
                      onSelectList(list);
                      setShowListDropdown(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      list === currentList
                        ? isDark ? "bg-zinc-700 text-white" : "bg-stone-100 text-stone-900"
                        : isDark ? "text-zinc-300 hover:bg-zinc-700/50" : "text-stone-600 hover:bg-stone-50"
                    }`}
                  >
                    {list}
                  </button>
                ))}
                <button
                  onClick={() => {
                    const name = prompt("New list name:");
                    if (name) {
                      onCreateList(name);
                      onSelectList(name);
                    }
                    setShowListDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors mt-1 ${
                    isDark ? "text-zinc-400 hover:bg-zinc-700/50" : "text-stone-500 hover:bg-stone-50"
                  }`}
                >
                  + Create New List
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium mr-2">
          <div className={`w-2 h-2 rounded-full ${
            syncStatus === "synced" ? "bg-emerald-500" : syncStatus === "syncing" ? "bg-amber-500 animate-pulse" : "bg-red-500"
          }`} />
          <span className={isDark ? "text-zinc-400" : "text-stone-500"}>
            {syncStatus === "synced" ? "Synced" : syncStatus === "syncing" ? "Syncing..." : "Error"}
          </span>
        </div>

        <button
          onClick={onToggleTheme}
          className={`p-2 rounded-lg transition-colors ${isDark ? "hover:bg-zinc-800 text-indigo-400" : "hover:bg-stone-200 text-amber-600"}`}
        >
          {isDark ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
        </button>
      </div>
    </header>
  );
}