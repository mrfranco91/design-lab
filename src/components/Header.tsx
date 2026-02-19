import React, { useRef } from 'react';
import { useBlueprint } from '../context/BlueprintContext';
import { Upload, Download, RotateCcw, Moon, Sun } from 'lucide-react';

export function Header() {
  const { 
    originalCss, 
    setOriginalCss, 
    darkMode, 
    setDarkMode, 
    reset, 
    download 
  } = useBlueprint();
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        setOriginalCss(text);
      };
      reader.readAsText(file);
    }
  };

  return (
    <header className="h-14 border-b border-white/10 bg-zinc-900 flex items-center justify-between px-4 shrink-0">
      <div className="flex items-center gap-4">
        <h1 className="font-bold text-white tracking-tight">Blueprint Design Lab</h1>
        <div className="h-6 w-px bg-white/10" />
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-white transition-colors"
        >
          <Upload size={14} />
          Upload CSS
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileUpload} 
          accept=".css" 
          className="hidden" 
        />
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 rounded-md text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
          title="Toggle Preview Dark Mode"
        >
          {darkMode ? <Moon size={16} /> : <Sun size={16} />}
        </button>
        
        <div className="h-6 w-px bg-white/10 mx-2" />

        <button
          onClick={reset}
          disabled={!originalCss}
          className="p-2 rounded-md text-zinc-400 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-50"
          title="Reset Changes"
        >
          <RotateCcw size={16} />
        </button>

        <button
          onClick={download}
          disabled={!originalCss}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-md text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download size={14} />
          Export CSS
        </button>
      </div>
    </header>
  );
}
