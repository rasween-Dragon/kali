import React, { useEffect, useState } from 'react';
import { Save, Check } from 'lucide-react';
import { VirtualFile } from '../../types';

interface NotesAppProps {
  accentColor: string;
  files: VirtualFile[];
  filePath?: string;
  onSaveFile: (path: string, content: string) => void;
}

export function NotesApp({ accentColor, files, filePath, onSaveFile }: NotesAppProps) {
  const defaultPath = filePath || '/home/kali/Desktop/README_LAB.txt';
  const [activePath, setActivePath] = useState(defaultPath);
  const existing = files.find((f) => f.path === activePath);
  const [content, setContent] = useState(existing?.content || '');
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    if (filePath) {
      setActivePath(filePath);
      const found = files.find((f) => f.path === filePath);
      setContent(found?.content || '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filePath]);

  const textFiles = files.filter((f) => f.type === 'file');

  const handleSave = () => {
    onSaveFile(activePath, content);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1400);
  };

  return (
    <div className="flex flex-col h-full bg-[#0d121a] text-slate-100">
      <div className="shrink-0 p-2.5 border-b border-white/[0.08] bg-[#131a24] flex flex-wrap items-center justify-between gap-2">
        <select
          aria-label="Select file to edit"
          value={activePath}
          onChange={(e) => {
            const next = e.target.value;
            setActivePath(next);
            setContent(files.find((f) => f.path === next)?.content || '');
          }}
          className="bg-[#0b0f14] border border-white/10 rounded px-2.5 py-1 text-xs font-mono text-slate-200 outline-none max-w-full cursor-pointer"
        >
          {textFiles.map((f) => (
            <option key={f.path} value={f.path}>
              {f.path}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={handleSave}
          className="px-3 py-1 rounded text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
          style={{ backgroundColor: accentColor }}
        >
          {savedToast ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
          {savedToast ? 'Saved' : 'Save File'}
        </button>
      </div>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        aria-label="Note editor"
        spellCheck={false}
        className="flex-1 w-full bg-[#0a0e14] p-4 font-mono text-xs sm:text-sm text-slate-100 leading-relaxed outline-none resize-none kali-scrollbar"
      />
    </div>
  );
}
