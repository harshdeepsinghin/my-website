import React from 'react';
import Link from 'next/link';
import { FileText, Download, Shield, Cpu, Code2, Briefcase, GraduationCap, Award, ExternalLink } from 'lucide-react';
import { FadeIn } from '@/components/MotionWrapper';
import { constructMetadata } from '@/lib/metadata';

export const metadata = constructMetadata({
  title: 'Resume | Harshdeep Singh',
  description:
    'Professional resume of Harshdeep Singh — cybersecurity researcher, Linux specialist, FOSS advocate, and software engineer.',
});

export default function ResumePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 space-y-12">
      {/* Header */}
      <FadeIn direction="up">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-6 border-b border-white/10">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
              <FileText className="w-3.5 h-3.5" />
              <span>curriculum vitae</span>
            </div>
            <h1 className="text-4xl font-extrabold text-white tracking-tight">
              Harshdeep <span className="text-gradient-emerald">Singh</span>
            </h1>
            <p className="text-sm font-mono text-slate-400">
              Cybersecurity Researcher | Linux Specialist | Full Stack Developer
            </p>
          </div>

          <a
            href="https://github.com/harshdeepsinghin"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-2 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-bold text-sm hover:opacity-95 shadow-lg shadow-emerald-500/20 transition"
          >
            <Download className="w-4 h-4" />
            <span>Connect &amp; Collaborate</span>
          </a>
        </div>
      </FadeIn>

      {/* Resume Content Sections */}
      <div className="space-y-10">
        {/* Professional Summary */}
        <section className="glass-card rounded-2xl p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center space-x-2 font-mono text-emerald-400">
            <Shield className="w-5 h-5 text-emerald-400" />
            <span>EXECUTIVE SUMMARY</span>
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Logical, practical, and highly adaptable problem solver specializing in cybersecurity research, Linux systems administration (Arch/CachyOS &amp; Debian), open-source intelligence (OSINT), and application development. Proficient in C, Python, Shell scripting, SQL, and modern web application stacks.
          </p>
        </section>

        {/* Technical Expertise */}
        <section className="glass-card rounded-2xl p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center space-x-2 font-mono text-emerald-400">
            <Cpu className="w-5 h-5 text-emerald-400" />
            <span>TECHNICAL SKILLS</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-300">
            <div className="space-y-1">
              <strong className="text-white block font-mono">Languages:</strong>
              <p className="text-slate-400">C, Python, Shell Scripting (Bash, Fish, Zsh), SQL, HTML/CSS/JS</p>
            </div>
            <div className="space-y-1">
              <strong className="text-white block font-mono">Operating Systems:</strong>
              <p className="text-slate-400">Linux (CachyOS/Arch, Debian/Ubuntu), macOS, Windows</p>
            </div>
            <div className="space-y-1">
              <strong className="text-white block font-mono">Cybersecurity &amp; Research:</strong>
              <p className="text-slate-400">Dark Web Research, Ethical Hacking, OSINT, Threat Modeling</p>
            </div>
            <div className="space-y-1">
              <strong className="text-white block font-mono">Databases &amp; Workflows:</strong>
              <p className="text-slate-400">MySQL, MariaDB, Git, Docker, Next.js, Markdown/YAML</p>
            </div>
          </div>
        </section>

        {/* Education & Achievements */}
        <section className="glass-card rounded-2xl p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center space-x-2 font-mono text-emerald-400">
            <Award className="w-5 h-5 text-emerald-400" />
            <span>ACHIEVEMENTS &amp; EXTRACURRICULAR ACTIVITIES</span>
          </h2>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex items-start space-x-3">
              <span className="w-2 h-2 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
              <span><strong>Dance India Dance (DID):</strong> Qualified for national auditions twice in Dehradun and Delhi.</span>
            </li>
            <li className="flex items-start space-x-3">
              <span className="w-2 h-2 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
              <span><strong>Dance Competitions:</strong> Runner-up in group dance competitions at Uurja Fest and DIT Fest.</span>
            </li>
            <li className="flex items-start space-x-3">
              <span className="w-2 h-2 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
              <span><strong>Music &amp; Performance:</strong> Songwriter, rapper, guitarist, congo player, and drummer.</span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
