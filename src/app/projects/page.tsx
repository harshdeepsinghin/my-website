import React from 'react';
import Link from 'next/link';
import { Shield, Cpu, Code2, Terminal, ExternalLink, Github, ArrowRight, Lock, Globe } from 'lucide-react';
import { FadeIn, StaggerContainer } from '@/components/MotionWrapper';
import { constructMetadata } from '@/lib/metadata';

export const metadata = constructMetadata({
  title: 'Projects & Research | Harshdeep Singh',
  description:
    'Security research, open-source Linux tools, OSINT scripts, and high-performance applications built by Harshdeep Singh.',
});

export default function ProjectsPage() {
  const projects = [
    {
      title: 'Dark Web Intelligence & Research',
      category: 'Cybersecurity & OSINT',
      description:
        'In-depth security analysis and OSINT investigative techniques covering dark web protocols, security surface mapping, and digital threat intelligence.',
      tags: ['Cybersecurity', 'OSINT', 'Python', 'Tor Protocols', 'Research'],
      link: '/posts/dark_web_research',
      isArticle: true,
      icon: Lock,
    },
    {
      title: 'Docker Masterclass & Container Workflows',
      category: 'DevOps & Linux',
      description:
        'Practical, security-first guide for containerizing environments, isolation best practices, and lightweight Linux image optimization.',
      tags: ['Docker', 'Linux', 'DevOps', 'Bash', 'Security'],
      link: '/posts/learn-docker-the-right-way',
      isArticle: true,
      icon: Cpu,
    },
    {
      title: 'Applied Cryptography & Learning Blueprint',
      category: 'Cryptography & Security',
      description:
        'Comprehensive breakdown of asymmetric key encryption, hashing algorithms, zero-knowledge concepts, and secure data transmission.',
      tags: ['Cryptography', 'Security', 'Math', 'Python', 'C'],
      link: '/posts/my-cryptography-learning-journey',
      isArticle: true,
      icon: Shield,
    },
    {
      title: 'Modern Next.js 15 + React Portfolio',
      category: 'Web Architecture',
      description:
        'Ultra-fast, minimal, glassmorphic portfolio website powered by Next.js 15 App Router, Tailwind CSS, Framer Motion, and dual-domain Hugo CLI integration.',
      tags: ['Next.js 15', 'React 19', 'Tailwind CSS', 'Framer Motion', 'TypeScript'],
      link: 'https://github.com/harshdeepsinghin',
      isArticle: false,
      icon: Globe,
    },
    {
      title: 'Custom Shell Term Hugo Theme',
      category: 'Linux & FOSS',
      description:
        'Lightweight, retro CLI static generator theme powering terminal.harshdeepsingh.in for terminal-first web interaction.',
      tags: ['Hugo', 'CSS', 'JavaScript', 'CLI Theme', 'Linux'],
      link: 'https://terminal.harshdeepsingh.in',
      isArticle: false,
      icon: Terminal,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 space-y-12">
      {/* Header */}
      <FadeIn direction="up">
        <div className="space-y-4 max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
            <Code2 className="w-3.5 h-3.5" />
            <span>projects &amp; research</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
            Security &amp; Engineering <span className="text-gradient-emerald">Work</span>
          </h1>
          <p className="text-lg text-slate-300 leading-relaxed">
            A curated showcase of cybersecurity research, open-source Linux utilities, security documentation, and web architecture.
          </p>
        </div>
      </FadeIn>

      {/* Projects Grid */}
      <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.map((project, idx) => {
          const Icon = project.icon;
          return (
            <FadeIn key={idx} delay={0.1 * idx} direction="up">
              <div className="glass-card glass-card-hover rounded-2xl p-6 sm:p-8 h-full flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-emerald-400" />
                    </div>
                    <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                      {project.category}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-white tracking-tight">{project.title}</h3>

                  <p className="text-sm text-slate-400 leading-relaxed">{project.description}</p>

                  <div className="flex flex-wrap gap-2 pt-2">
                    {project.tags.map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 border border-white/5 text-xs font-mono text-slate-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                  {project.isArticle ? (
                    <Link
                      href={project.link}
                      className="inline-flex items-center space-x-2 text-sm font-bold text-emerald-400 hover:text-emerald-300 transition"
                    >
                      <span>Read Research Paper</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  ) : (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-2 text-sm font-bold text-emerald-400 hover:text-emerald-300 transition"
                    >
                      <span>Open Link</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </FadeIn>
          );
        })}
      </StaggerContainer>
    </div>
  );
}
