import { useState, useRef, useEffect } from "react";
import { Search, Plus, Edit2, Trash2, X } from "lucide-react";
import { Task } from "../hooks/useTasks";

interface ListBrowserProps {
  lists: string[];
  tasks: Task[];
  onSelectList: (list: string) => void;
  onCreateList: (name: string) => void;
  onDeleteList: (name: string) => void;
  onRenameList: (oldName: string, newName: string) => void;
  currentList: string;
  isDark: boolean;
}

export function ListBrowser({
  lists,
  tasks,
  onSelectList,
  onCreateList,
  onDeleteList,
  onRenameList,
  currentList,
  isDark,
}: ListBrowserProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedList, setSelectedList] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredLists = lists.filter((list) =>
    list.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const emptyListIndex = lists.findIndex(l => l === "");
  const hasEmptyList = emptyListIndex !== -1;

  useEffect(() => {
    if (hasEmptyList && inputRef.current) {
      inputRef.current.focus();
      setIsEditing(true);
      setEditName("");
      setSelectedList("");
    }
  }, [hasEmptyList]);

  const getFirstTask = (listName: string) => {
    return tasks.find(t => t.list === listName && !t.completed);
  };

  const handlePointerDown = (list: string) => {
    if (list === "") return;
    longPressTimer.current = setTimeout(() => {
      setSelectedList(list);
      setIsEditing(false);
      setEditName("");
    }, 500);
  };

  const handlePointerUp = (list: string) => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    
    if (!selectedList && list !== "") {
      onSelectList(list);
    }
  };

  const handlePointerLeave = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const handleCreateList = () => {
    onCreateList("");
  };

  const handleRename = () => {
    if (selectedList !== null && editName.trim()) {
      onRenameList(selectedList, editName.trim());
      setSelectedList(null);
      setEditName("");
      setIsEditing(false);
    }
  };

  const handleEmptyListSave = () => {
    if (editName.trim()) {
      onRenameList("", editName.trim());
      setIsEditing(false);
      setEditName("");
    } else {
      onDeleteList("");
      setIsEditing(false);
    }
  };

  const handleDelete = () => {
    if (selectedList && confirm(`Delete "${selectedList}"?`)) {
      onDeleteList(selectedList);
      setSelectedList(null);
    }
  };

  const closeMenu = () => {
    setSelectedList(null);
    setIsEditing(false);
    setEditName("");
  };

  return (
    <div className="flex flex-col h-full pb-24">
      {/* Search Bar - Updated for Dark Mode */}
      <div className={`sticky top-0 z-10 px-4 py-4 border-b transition-colors duration-300 ${
        isDark ? "bg-[#1A1A1A] border-zinc-800" : "bg-stone-50 border-stone-200"
      }`}>
        <div className="relative">
          <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${
            isDark ? "text-zinc-500" : "text-stone-400"
          }`} />
          <input
            type="text"
            placeholder="Search lists..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full h-12 pl-12 pr-4 border-2 rounded-2xl focus:outline-none focus:border-[#042861] transition-colors ${
              isDark 
                ? "bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500" 
                : "bg-white border-stone-200 text-stone-900 placeholder:text-stone-400"
            }`}
          />
        </div>
      </div>

      {/* Scrollable List Area - 2 Columns */}
      <div className={`flex-1 overflow-y-auto px-4 py-4 transition-colors duration-300 ${
        isDark ? "bg-[#1A1A1A]" : "bg-stone-50"
      }`}>
        {filteredLists.length === 0 && !hasEmptyList ? (
          <div className="text-center py-12">
            <p className={isDark ? "text-zinc-500" : "text-stone-500"}>No lists found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 pb-32">
            {filteredLists.map((list) => {
              const isSelected = selectedList === list;
              const isActive = currentList === list;
              const firstTask = getFirstTask(list);
              const isEmpty = list === "";

              return (
                <div key={list} className="relative">
                  <div
                    onPointerDown={() => handlePointerDown(list)}
                    onPointerUp={() => handlePointerUp(list)}
                    onPointerLeave={handlePointerLeave}
                    className={`p-4 rounded-2xl border-2 transition-all active:scale-[0.98] cursor-pointer select-none min-h-[100px] flex flex-col justify-between ${
                      isActive
                        ? "bg-[#042861] border-[#042861]"
                        : isDark 
                          ? "bg-zinc-900 border-zinc-800 hover:border-zinc-700"
                          : "bg-white border-stone-200 hover:border-stone-300"
                    } ${isEmpty ? "border-dashed" : ""}`}
                  >
                    {isEmpty || (isSelected && isEditing) ? (
                      <input
                        ref={inputRef}
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        onBlur={handleEmptyListSave}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleEmptyListSave();
                          if (e.key === "Escape") {
                            onDeleteList("");
                            setIsEditing(false);
                          }
                        }}
                        placeholder="List name..."
                        className={`w-full bg-transparent font-semibold focus:outline-none placeholder:text-stone-400 transition-colors ${
                          isDark ? "text-white" : "text-stone-900"
                        }`}
                        autoFocus
                      />
                    ) : (
                      <div>
                        <span className={`text-base font-semibold leading-tight block mb-2 transition-colors ${
                          isActive ? "text-white" : (isDark ? "text-white" : "text-stone-900")
                        }`}>
                          {list}
                        </span>
                        {isActive && (
                          <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full text-white w-fit">
                            Active
                          </span>
                        )}
                      </div>
                    )}
                    
                    {!isEmpty && firstTask && (
                      <div className="mt-3 relative h-5 overflow-hidden">
                        <p className={`text-sm truncate transition-colors ${
                          isActive ? "text-white/70" : (isDark ? "text-zinc-500" : "text-stone-500")
                        }`}>
                          {firstTask.title}
                        </p>
                        <div className="absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-inherit to-transparent pointer-events-none" 
                             style={{ backgroundColor: isActive ? '#042861' : (isDark ? '#18181b' : '#ffffff') }} 
                        />
                      </div>
                    )}
                  </div>

                  {isSelected && !isEmpty && (
                    <div className={`absolute top-full left-0 right-0 mt-2 rounded-2xl shadow-2xl z-20 overflow-hidden animate-in slide-in-from-top-2 border transition-colors ${
                      isDark ? "bg-zinc-800 border-zinc-700" : "bg-white border-stone-200"
                    }`}>
                      {!isEditing ? (
                        <>
                          <button
                            onClick={() => {
                              setIsEditing(true);
                              setEditName(list);
                            }}
                            className={`w-full px-4 py-3 flex items-center gap-3 transition-colors text-left ${
                              isDark ? "hover:bg-zinc-700" : "hover:bg-stone-50"
                            }`}
                          >
                            <Edit2 className={`w-5 h-5 ${isDark ? "text-zinc-400" : "text-stone-400"}`} />
                            <span className={`font-medium ${isDark ? "text-white" : "text-stone-900"}`}>Rename</span>
                          </button>
                          <button
                            onClick={handleDelete}
                            className={`w-full px-4 py-3 flex items-center gap-3 transition-colors text-left border-t ${
                              isDark 
                                ? "hover:bg-red-900/30 border-zinc-700" 
                                : "hover:bg-red-50 border-stone-100"
                            }`}
                          >
                            <Trash2 className="w-5 h-5 text-red-500" />
                            <span className="font-medium text-red-500">Delete</span>
                          </button>
                          <button
                            onClick={closeMenu}
                            className={`w-full px-4 py-3 flex items-center gap-3 transition-colors text-left border-t ${
                              isDark ? "hover:bg-zinc-700 border-zinc-700" : "hover:bg-stone-50 border-stone-100"
                            }`}
                          >
                            <X className={`w-5 h-5 ${isDark ? "text-zinc-400" : "text-stone-400"}`} />
                            <span className={`font-medium ${isDark ? "text-zinc-500" : "text-stone-500"}`}>Cancel</span>
                          </button>
                        </>
                      ) : (
                        <div className="p-3 space-y-2">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className={`w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-[#042861] transition-colors ${
                              isDark ? "bg-zinc-900 border-zinc-700 text-white" : "bg-stone-50 border-stone-200 text-stone-900"
                            }`}
                            autoFocus
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={handleRename}
                              className="flex-1 py-2 bg-[#042861] text-white rounded-xl font-medium text-sm"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setIsEditing(false)}
                              className={`flex-1 py-2 rounded-xl font-medium text-sm transition-colors ${
                                isDark ? "bg-zinc-700 text-zinc-300" : "bg-stone-200 text-stone-600"
                              }`}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="fixed bottom-24 right-4 md:absolute md:bottom-24 md:right-4 z-20">
        <button
          onClick={handleCreateList}
          className="w-14 h-14 bg-[#042861] text-white rounded-full shadow-lg shadow-[#042861]/30 flex items-center justify-center active:scale-90 transition-transform hover:bg-[#042861]/90"
        >
          <Plus className="w-7 h-7" />
        </button>
      </div>
    </div>
  );
}