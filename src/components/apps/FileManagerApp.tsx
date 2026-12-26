import React, { useState } from 'react';
import { Folder, FileText, ArrowLeft, Plus, Trash2, ExternalLink } from 'lucide-react';
import { VirtualFile } from '../../types';

interface FileManagerAppProps {
  accentColor: string;
  files: VirtualFile[];
  onCreateFile: (file: VirtualFile) => void;
  onDeleteFile: (path: string) => void;
  onOpenNote: (path: string) => void;
}

export function FileManagerApp({
  accentColor,
  files,
  onCreateFile,
  onDeleteFile,
  onOpenNote,
}: FileManagerAppProps) {
  const [cwd, setCwd] = useState('/home/kali');
  const [selectedPath, setSelectedPath] = useState<string | null>('/home/kali/Desktop/README_LAB.txt');
  const [newName, setNewName] = useState('');

  const items = files.filter((f) => {
    if (!f.path.startsWith(cwd + '/')) return false;
    const rest = f.path.slice(cwd.length + 1);
    return !rest.includes('/');
  });

  const selected = files.find((f) => f.path === selectedPath);
  const folders = ['/home/kali', '/home/kali/Desktop', '/home/kali/Documents', '/home/kali/Wordlists', '/home/kali/Captures'];

  const createNote = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newName.trim();
    if (!cleaned) return;
    const fileName = cleaned.includes('.') ? cleaned : `${cleaned}.txt`;
    const fullPath = `${cwd}/${fileName}`;
    if (files.some((f) => f.path === fullPath)) return;
    onCreateFile({
      name: fileName,
      path: fullPath,
      type: 'file',
      size: '0 B',
      modified: new Date().toISOString().slice(0, 16).replace('T', ' '),
      content: `# ${fileName}\n\nLab note created inside Kali Lab Simulator.\n`,
    });
    setSelectedPath(fullPath);
    setNewName('');
  };

  const goUp = () => {
    if (cwd === '/home/kali') return;
    const parts = cwd.split('/').filter(Boolean);
    parts.pop();
    setCwd('/' + parts.join('/'));
  };

  return (
    <div className="flex flex-col md:flex-row h-full bg-[#0d121a] text-slate-100">
      {/* Sidebar Places */}
      <aside className="md:w-48 shrink-0 border-b md:border-b-0 md:border-r border-white/[0.08] bg-[#101620] p-2 space-y-0.5">
        <div className="px-2 py-1.5 text-[11px] font-semibold text-slate-400">Places</div>
        {folders.map((folder) => {
          const label = folder === '/home/kali' ? 'Home' : folder.split('/').pop();
          const active = cwd === folder;
          return (
            <button
              key={folder}
              type="button"
              onClick={() => setCwd(folder)}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-xs transition-colors cursor-pointer ${
                active ? 'bg-white/[0.1] text-white' : 'text-slate-300 hover:bg-white/[0.05]'
              }`}
            >
              <Folder className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </aside>

      {/* Main Directory View */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="shrink-0 p-2.5 border-b border-white/[0.08] bg-[#131a24] flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={goUp}
            disabled={cwd === '/home/kali'}
            className="p-1.5 rounded bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 disabled:opacity-40 cursor-pointer"
            aria-label="Go up one directory"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <div className="flex-1 min-w-[140px] px-2.5 py-1 rounded bg-[#0b0f14] border border-white/10 font-mono text-xs text-slate-200 truncate">
            {cwd}
          </div>
          <form onSubmit={createNote} className="flex items-center gap-1.5">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="New note..."
              className="w-28 bg-[#0b0f14] border border-white/10 rounded px-2 py-1 text-xs text-white outline-none focus:border-sky-500"
            />
            <button
              type="submit"
              className="px-2.5 py-1 rounded text-xs font-medium text-white inline-flex items-center gap-1 cursor-pointer"
              style={{ backgroundColor: accentColor }}
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </form>
        </div>

        <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
          <div className="flex-1 p-3 overflow-y-auto kali-scrollbar">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {items.map((item) => {
                const isSel = selectedPath === item.path;
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => {
                      if (item.type === 'folder') setCwd(item.path);
                      else setSelectedPath(item.path);
                    }}
                    onDoubleClick={() => {
                      if (item.type === 'file') onOpenNote(item.path);
                    }}
                    className={`flex flex-col items-center text-center gap-1.5 p-3 rounded-lg border transition-colors cursor-pointer ${
                      isSel
                        ? 'bg-white/[0.08] border-sky-400/50'
                        : 'border-transparent hover:bg-white/[0.05]'
                    }`}
                  >
                    {item.type === 'folder' ? (
                      <Folder className="w-8 h-8 text-sky-400" />
                    ) : (
                      <FileText className="w-8 h-8 text-slate-300" />
                    )}
                    <span className="text-xs text-slate-100 break-all line-clamp-2">{item.name}</span>
                    <span className="text-[10px] text-slate-500 tabular-nums">
                      {item.type === 'folder' ? 'Folder' : item.size || 'Text'}
                    </span>
                  </button>
                );
              })}
              {items.length === 0 && (
                <div className="col-span-full text-center text-xs text-slate-500 py-10">
                  This folder is empty.
                </div>
              )}
            </div>
          </div>

          {selected && selected.type === 'file' && (
            <aside className="lg:w-72 shrink-0 border-t lg:border-t-0 lg:border-l border-white/[0.08] bg-[#101620] p-3 flex flex-col gap-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white truncate">{selected.name}</div>
                  <div className="text-[11px] text-slate-400">{selected.modified}</div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenNote(selected.path)}
                    title="Open in Notes"
                    className="p-1.5 rounded bg-white/[0.07] hover:bg-white/[0.14] text-slate-200 cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteFile(selected.path);
                      setSelectedPath(null);
                    }}
                    title="Delete file"
                    className="p-1.5 rounded bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <pre className="flex-1 overflow-auto kali-scrollbar bg-[#0a0e14] border border-white/[0.07] rounded p-2.5 text-[11px] font-mono text-slate-300 whitespace-pre-wrap">
                {selected.content || '(empty file)'}
              </pre>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
