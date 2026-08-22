import React from 'react';
import Link from 'next/link';
import { Shield, Cpu, Code2, Music, Award, Terminal, CheckCircle2, ArrowRight } from 'lucide-react';
import { FadeIn, StaggerContainer } from '@/components/MotionWrapper';
import { constructMetadata } from '@/lib/metadata';

export const metadata = constructMetadata({
  title: 'About Harshdeep Singh | Cybersecurity, Linux & Music',
  description:
    'Learn about Harshdeep Singh — cybersecurity researcher, Arch-based CachyOS user, ethical hacker, FOSS advocate, musician, and performer.',
});

export default function AboutPage() {
  const skillCategories = [
    {
      title: 'Programming & Scripting',
      skills: ['C', 'Python', 'Shell (Bash, Fish, Zsh)', 'Java (Beginner)', 'HTML / CSS / JavaScript'],
    },
    {
      title: 'Systems & Operating Systems',
      skills: ['CachyOS (Arch Linux)', 'Debian / Ubuntu', 'macOS', 'Windows Security', 'Linux Kernel & Utilities'],
    },
    {
      title: 'Cybersecurity & OSINT',
      skills: ['Security Research', 'Dark Web Intelligence', 'Ethical Hacking', 'Threat Analysis', 'Network Diagnostics'],
    },
    {
      title: 'Databases & Tools',
      skills: ['SQL', 'MySQL', 'MariaDB', 'Markdown & YAML', 'Git & GitHub Workflows'],
    },
  ];

  const funFacts = [
    { text: 'Nickname: Lucky' },
    { text: 'Qualified for Dance India Dance (DID) national auditions twice (Dehradun & Delhi)' },
    { text: 'Runner-up in group dance competitions at Uurja Fest & DIT Fest' },
    { text: 'Multi-instrumentalist: Plays guitar, congo, drums, and writes/raps original songs' },
    { text: 'Passionate about roller skating and mentoring others in technical skills' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 space-y-16">
      {/* Header */}
      <FadeIn direction="up">
        <div className="space-y-4">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
            <Shield className="w-3.5 h-3.5" />
            <span>whoami</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
            About <span className="text-gradient-emerald">Harshdeep Singh</span>
          </h1>
          <p className="text-lg text-slate-300 leading-relaxed">
            A rational thinker, critical problem solver, and tech enthusiast dedicated to cybersecurity research, Linux systems, open-source software, and creative expression.
          </p>
        </div>
      </FadeIn>

      {/* Main Story & Philosophy */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6 text-slate-300 leading-relaxed">
          <div className="glass-card rounded-2xl p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center space-x-2">
              <Cpu className="w-5 h-5 text-emerald-400" />
              <span>Who I Am</span>
            </h2>
            <p>
              Hi! I&apos;m **Harshdeep Singh** (often called Lucky). I thrive on learning, creating, and sharing knowledge — always pushing the boundaries of what technology can do.
            </p>
            <p>
              Whether it&apos;s dissecting security vulnerabilities, optimizing Linux performance on Arch-based CachyOS, or crafting software utilities, I apply logic and practicality over emotion to solve complex challenges.
            </p>
          </div>

          <div className="glass-card rounded-2xl p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center space-x-2">
              <Shield className="w-5 h-5 text-emerald-400" />
              <span>Passions &amp; Core Interests</span>
            </h2>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start space-x-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-1 shrink-0" />
                <span><strong className="text-white">Cybersecurity &amp; Research:</strong> Ethical hacking, open-source intelligence (OSINT), and protecting digital ecosystems.</span>
              </li>
              <li className="flex items-start space-x-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-1 shrink-0" />
                <span><strong className="text-white">Linux &amp; FOSS:</strong> Customizing workflows, shell scripting, and advocating for free and open-source software communities.</span>
              </li>
              <li className="flex items-start space-x-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-1 shrink-0" />
                <span><strong className="text-white">Productivity &amp; Second Brain:</strong> Mastering note-taking, organization, and knowledge management systems to optimize learning.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Quick Highlights Side Card */}
        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6 space-y-4 border border-emerald-500/20">
            <h3 className="text-sm font-mono font-semibold uppercase tracking-wider text-emerald-400 flex items-center space-x-2">
              <Music className="w-4 h-4" />
              <span>Music &amp; Dance</span>
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Music and dance keep me balanced and inspired. I blend creative expression with analytical thinking — writing lyrics, rapping, and playing guitar, congo, and drums.
            </p>
            <div className="pt-2 border-t border-white/5 space-y-2 text-xs text-slate-300">
              <div className="flex items-center space-x-2 text-emerald-300">
                <Award className="w-4 h-4 shrink-0" />
                <span>DID Auditions Qualifier (2x)</span>
              </div>
              <div className="flex items-center space-x-2 text-slate-400">
                <Award className="w-4 h-4 shrink-0" />
                <span>Uurja &amp; DIT Fest Runner-up</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Skills Matrix */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-white tracking-tight">Skills &amp; Technical Expertise</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {skillCategories.map((cat, idx) => (
            <FadeIn key={idx} delay={0.1 * idx} direction="up">
              <div className="glass-card rounded-2xl p-6 space-y-3">
                <h3 className="text-base font-bold text-emerald-400 font-mono">{cat.title}</h3>
                <div className="flex flex-wrap gap-2 pt-1">
                  {cat.skills.map((skill, sIdx) => (
                    <span
                      key={sIdx}
                      className="px-3 py-1 rounded-lg bg-slate-900 border border-white/10 text-xs font-mono text-slate-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* Fun Facts */}
      <section className="glass-card rounded-2xl p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-bold text-white">Fun Facts &amp; Trivia</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-300">
          {funFacts.map((fact, idx) => (
            <div key={idx} className="flex items-center space-x-3 p-3 rounded-xl bg-slate-900/60 border border-white/5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span>{fact.text}</span>
            </div>
          ))}
        </div>
      </section>

      {/* CTA to CLI Terminal */}
      <section className="text-center pt-6">
        <a
          href="https://terminal.harshdeepsingh.in"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center space-x-2 px-6 py-3.5 rounded-xl bg-slate-900 border border-emerald-500/40 text-emerald-400 hover:text-white hover:bg-emerald-950/40 font-mono text-sm transition duration-200"
        >
          <Terminal className="w-4 h-4 text-emerald-400" />
          <span>Launch CLI Terminal Mode (terminal.harshdeepsingh.in)</span>
          <ArrowRight className="w-4 h-4" />
        </a>
      </section>
    </div>
  );
}
