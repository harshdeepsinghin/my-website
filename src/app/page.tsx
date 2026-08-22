import React from 'react';
import Link from 'next/link';
import {
  Shield,
  Terminal,
  Cpu,
  ArrowRight,
  BookOpen,
  Github,
  Linkedin,
  Mail,
  Sparkles,
  ExternalLink,
  Code2,
  Lock,
  Music,
} from 'lucide-react';
import { FadeIn, StaggerContainer } from '@/components/MotionWrapper';
import { TerminalTeaserCard } from '@/components/TerminalTeaserCard';
import { getAllPosts } from '@/lib/posts';
import { siteConfig } from '@/lib/metadata';

export default function HomePage() {
  const latestPosts = getAllPosts().slice(0, 3);

  const highlights = [
    {
      icon: Shield,
      title: 'Cybersecurity & Ethical Hacking',
      desc: 'Researching vulnerability landscapes, dark web intelligence, OSINT, and securing digital ecosystems.',
    },
    {
      icon: Cpu,
      title: 'Linux & FOSS Champion',
      desc: 'Power user running Arch-based CachyOS. Crafting custom shell workflows, Bash/Zsh scripting, and open-source tooling.',
    },
    {
      icon: Code2,
      title: 'Software Development',
      desc: 'Building robust applications in C, Python, Shell, SQL, and modern web frameworks focusing on performance and speed.',
    },
    {
      icon: Music,
      title: 'Creative Outlets',
      desc: 'Musician, songwriter, multi-instrumentalist (guitar, drums, congo), and twice DID national audition qualifier.',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 space-y-24">
      {/* Hero Section */}
      <section className="relative pt-6 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-8 space-y-6">
            <FadeIn delay={0.1} direction="up">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Available for Security & Development Collaborations</span>
              </div>
            </FadeIn>

            <FadeIn delay={0.2} direction="up">
              <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-[1.1]">
                Hi, I&apos;m <span className="text-gradient-emerald">Harshdeep Singh</span>
              </h1>
              <p className="text-xl text-slate-300 font-medium mt-3">
                Cybersecurity Researcher, Linux Specialist &amp; Systems Engineer
              </p>
            </FadeIn>

            <FadeIn delay={0.3} direction="up">
              <p className="text-base text-slate-400 leading-relaxed max-w-2xl">
                A rational problem solver passionate about ethical hacking, Linux performance tuning, open-source software, and building high-speed digital solutions. I turn complex technical challenges into clear, practical outcomes.
              </p>
            </FadeIn>

            <FadeIn delay={0.4} direction="up">
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/projects"
                  className="inline-flex items-center space-x-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-bold text-sm hover:opacity-95 hover:shadow-lg hover:shadow-emerald-500/25 transition duration-200"
                >
                  <span>Explore Work</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/posts"
                  className="inline-flex items-center space-x-2 px-6 py-3.5 rounded-xl glass-card text-slate-200 hover:text-emerald-400 hover:border-emerald-500/30 font-semibold text-sm transition duration-200"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Read Articles</span>
                </Link>

                <a
                  href="https://terminal.harshdeepsingh.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 px-4 py-3.5 rounded-xl bg-slate-900 border border-white/10 text-slate-300 hover:text-emerald-400 hover:border-emerald-500/40 font-mono text-xs transition duration-200"
                >
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <span>terminal.harshdeepsingh.in</span>
                </a>
              </div>
            </FadeIn>
          </div>

          {/* Right Card / Interactive Bio Snippet */}
          <div className="lg:col-span-4">
            <FadeIn delay={0.5} direction="left">
              <div className="glass-card rounded-2xl p-6 border border-emerald-500/20 shadow-2xl relative overflow-hidden space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center space-x-2 font-mono text-xs text-emerald-400">
                    <Shield className="w-4 h-4" />
                    <span>system_info.sh</span>
                  </div>
                  <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded">
                    ACTIVE
                  </span>
                </div>

                <div className="space-y-3 font-mono text-xs">
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-slate-500">OS</span>
                    <span className="text-emerald-300 font-semibold">CachyOS (Arch Linux)</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-slate-500">Core Focus</span>
                    <span className="text-slate-200">Cybersecurity & FOSS</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-slate-500">Languages</span>
                    <span className="text-slate-200">C, Python, Shell, SQL</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Creative</span>
                    <span className="text-slate-200">Musician & Performer</span>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/about"
                    className="w-full inline-flex items-center justify-center space-x-2 py-2.5 rounded-xl bg-white/5 hover:bg-emerald-500/10 text-xs font-mono text-emerald-400 border border-white/10 hover:border-emerald-500/30 transition"
                  >
                    <span>Full Profile &amp; Story</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Expertise & Focus Areas */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-400">
            Core Expertise
          </h2>
          <h3 className="text-3xl font-bold text-white tracking-tight">
            Building, Researching &amp; Securing Tech
          </h3>
        </div>

        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {highlights.map((item, idx) => {
            const Icon = item.icon;
            return (
              <FadeIn key={idx} delay={0.1 * idx} direction="up">
                <div className="glass-card glass-card-hover rounded-2xl p-6 space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                    <Icon className="w-6 h-6 text-emerald-400" />
                  </div>
                  <h4 className="text-xl font-bold text-white">{item.title}</h4>
                  <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              </FadeIn>
            );
          })}
        </StaggerContainer>
      </section>

      {/* CLI Terminal Banner Section */}
      <section>
        <TerminalTeaserCard />
      </section>

      {/* Featured Articles Section */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-400">
              Knowledge Sharing
            </h2>
            <h3 className="text-3xl font-bold text-white tracking-tight mt-1">
              Latest Articles &amp; Guides
            </h3>
          </div>
          <Link
            href="/posts"
            className="inline-flex items-center space-x-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition"
          >
            <span>View All Posts</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {latestPosts.map((post, idx) => (
            <FadeIn key={post.slug} delay={0.1 * idx} direction="up">
              <Link href={`/posts/${post.slug}`} className="block group">
                <article className="h-full glass-card glass-card-hover rounded-2xl p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                      <span>{post.date}</span>
                      <span className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                        {post.readingTime}
                      </span>
                    </div>

                    <h4 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors line-clamp-2">
                      {post.title}
                    </h4>

                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs font-semibold text-emerald-400">
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </article>
              </Link>
            </FadeIn>
          ))}
        </div>
      </section>
    </div>
  );
}
