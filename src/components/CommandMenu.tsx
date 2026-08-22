'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Terminal, User, Briefcase, BookOpen, FileText, X } from 'lucide-react';

export function CommandMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const commands = [
    { title: 'Home', href: '/', icon: User, category: 'Navigation' },
    { title: 'About Harshdeep', href: '/about', icon: User, category: 'Navigation' },
    { title: 'Cybersecurity Projects & Research', href: '/projects', icon: Briefcase, category: 'Navigation' },
    { title: 'Technical Articles & Posts', href: '/posts', icon: BookOpen, category: 'Navigation' },
    { title: 'Interactive Resume', href: '/resume', icon: FileText, category: 'Navigation' },
    { title: 'Switch to CLI Terminal Mode', href: 'https://terminal.harshdeepsingh.in', icon: Terminal, external: true, category: 'Terminal' },
  ];

  const filteredCommands = commands.filter((cmd) =>
    cmd.title.toLowerCase().includes(query.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div
        className="w-full max-w-xl glass-card rounded-2xl border border-emerald-500/20 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center border-b border-white/10 px-4 py-3">
          <Search className="w-5 h-5 text-emerald-400 mr-3" />
          <input
            type="text"
            placeholder="Type a command or search (e.g. Linux, About, Terminal)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-slate-100 placeholder-slate-400 outline-none text-sm font-medium"
            autoFocus
          />
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filteredCommands.length === 0 ? (
            <div className="p-6 text-center text-slate-400 text-sm">No matching results found.</div>
          ) : (
            filteredCommands.map((cmd, idx) => {
              const Icon = cmd.icon;
              return cmd.external ? (
                <a
                  key={idx}
                  href={cmd.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between px-4 py-3 rounded-xl hover:bg-emerald-500/10 text-slate-200 hover:text-emerald-300 transition group cursor-pointer"
                >
                  <div className="flex items-center space-x-3">
                    <Icon className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition" />
                    <span className="text-sm font-medium">{cmd.title}</span>
                  </div>
                  <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-mono">CLI</span>
                </a>
              ) : (
                <button
                  key={idx}
                  onClick={() => {
                    setIsOpen(false);
                    router.push(cmd.href);
                  }}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl hover:bg-white/5 text-slate-200 hover:text-white transition group cursor-pointer"
                >
                  <div className="flex items-center space-x-3">
                    <Icon className="w-4 h-4 text-slate-400 group-hover:text-emerald-400 transition" />
                    <span className="text-sm font-medium">{cmd.title}</span>
                  </div>
                  <span className="text-xs text-slate-500 font-mono">Jump</span>
                </button>
              );
            })
          )}
        </div>
        <div className="bg-slate-900/80 px-4 py-2 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
          <span>Navigate with mouse or keyboard</span>
          <kbd className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-300 font-mono text-[10px]">ESC to exit</kbd>
        </div>
      </div>
    </div>
  );
}
