'use client';

import React from 'react';
import { Terminal, ExternalLink, Sparkles } from 'lucide-react';

export function TerminalTeaserCard() {
  return (
    <div className="w-full glass-card rounded-2xl p-6 sm:p-8 border border-emerald-500/30 shadow-2xl relative overflow-hidden group">
      {/* Background glow effect */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-emerald-500/20 transition duration-500" />

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
        <div className="space-y-3 max-w-xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
            <Terminal className="w-3.5 h-3.5" />
            <span>Interactive Hugo CLI Site</span>
          </div>

          <h3 className="text-2xl font-bold text-white tracking-tight">
            Prefer standard terminal / hacker output?
          </h3>

          <p className="text-sm text-slate-300 leading-relaxed">
            The legacy Hugo site is live at <code className="text-emerald-400 bg-slate-900 px-1.5 py-0.5 rounded font-mono text-xs">terminal.harshdeepsingh.in</code>. 
            Enjoy a pure Linux terminal CLI experience complete with custom shell commands!
          </p>

          <div className="font-mono text-xs text-slate-400 bg-slate-950/80 p-3 rounded-xl border border-white/5 space-y-1">
            <p className="text-emerald-400">$ ssh guest@terminal.harshdeepsingh.in</p>
            <p className="text-slate-300">&gt; Connecting to Hugo shell instance... [OK]</p>
            <p className="text-slate-500">&gt; Type &apos;help&apos; or &apos;whoami&apos; to begin.</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <a
            href="https://terminal.harshdeepsingh.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center space-x-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-semibold text-sm hover:opacity-95 hover:shadow-lg hover:shadow-emerald-500/25 transition duration-200"
          >
            <span>Launch CLI Terminal</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
