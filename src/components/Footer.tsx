import React from 'react';
import Link from 'next/link';
import { Github, Linkedin, Mail, Shield, Terminal, Heart } from 'lucide-react';
import { siteConfig } from '@/lib/metadata';

export function Footer() {
  return (
    <footer className="w-full border-t border-white/10 bg-slate-950/80 backdrop-blur-md mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
                <Shield className="w-4 h-4 text-emerald-400" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">Harshdeep Singh</span>
            </div>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Cybersecurity researcher, Linux advocate (CachyOS/Arch), and software engineer passionate about solving complex problems with logic and creativity.
            </p>
            <div className="flex items-center space-x-3 pt-2">
              <a
                href={siteConfig.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl glass-card text-slate-400 hover:text-emerald-400 hover:border-emerald-500/40 transition"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href={siteConfig.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl glass-card text-slate-400 hover:text-emerald-400 hover:border-emerald-500/40 transition"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href={siteConfig.links.email}
                className="p-2.5 rounded-xl glass-card text-slate-400 hover:text-emerald-400 hover:border-emerald-500/40 transition"
                aria-label="Email"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-400 mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/" className="hover:text-white transition">Home</Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition">About & Story</Link>
              </li>
              <li>
                <Link href="/projects" className="hover:text-white transition">Security & Dev Projects</Link>
              </li>
              <li>
                <Link href="/posts" className="hover:text-white transition">Articles & Guides</Link>
              </li>
              <li>
                <Link href="/resume" className="hover:text-white transition">Resume</Link>
              </li>
            </ul>
          </div>

          {/* Subdomain CLI switch */}
          <div>
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-400 mb-4">
              CLI Mode
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Prefer the retro shell terminal experience? Access the original Hugo CLI site directly.
            </p>
            <a
              href="https://terminal.harshdeepsingh.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-slate-900 border border-emerald-500/40 text-emerald-400 hover:text-white hover:bg-emerald-950/40 text-xs font-mono transition"
            >
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span>terminal.harshdeepsingh.in</span>
            </a>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Harshdeep Singh. All rights reserved.</p>
          <p className="flex items-center space-x-1 mt-2 sm:mt-0">
            <span>Built with Next.js 15, Tailwind & Framer Motion</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
