import React from 'react';
import Link from 'next/link';
import { BookOpen, Calendar, Clock, ArrowRight, Tag } from 'lucide-react';
import { FadeIn, StaggerContainer } from '@/components/MotionWrapper';
import { getAllPosts } from '@/lib/posts';
import { constructMetadata } from '@/lib/metadata';

export const metadata = constructMetadata({
  title: 'Articles & Guides | Harshdeep Singh',
  description:
    'Technical articles, cybersecurity research notes, Linux guides, Docker tutorials, and note-taking frameworks by Harshdeep Singh.',
});

export default function PostsPage() {
  const posts = getAllPosts();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 space-y-12">
      {/* Header */}
      <FadeIn direction="up">
        <div className="space-y-4">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
            <BookOpen className="w-3.5 h-3.5" />
            <span>knowledge base</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
            Articles &amp; <span className="text-gradient-emerald">Technical Guides</span>
          </h1>
          <p className="text-lg text-slate-300 leading-relaxed">
            Exploring cybersecurity research, Linux configuration, productivity workflows, and software development.
          </p>
        </div>
      </FadeIn>

      {/* Posts List */}
      <StaggerContainer className="space-y-6">
        {posts.map((post, idx) => (
          <FadeIn key={post.slug} delay={0.1 * idx} direction="up">
            <Link href={`/posts/${post.slug}`} className="block group">
              <article className="glass-card glass-card-hover rounded-2xl p-6 sm:p-8 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
                  <div className="flex items-center space-x-4">
                    <span className="flex items-center space-x-1.5">
                      <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{post.date}</span>
                    </span>
                    <span className="flex items-center space-x-1.5">
                      <Clock className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{post.readingTime}</span>
                    </span>
                  </div>

                  <div className="flex items-center space-x-1.5">
                    {post.tags?.map((tag) => (
                      <span key={tag} className="bg-emerald-500/10 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/20">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <h2 className="text-2xl font-bold text-white group-hover:text-emerald-400 transition-colors">
                  {post.title}
                </h2>

                <p className="text-sm text-slate-300 leading-relaxed">{post.excerpt}</p>

                <div className="pt-2 flex items-center space-x-2 text-xs font-bold text-emerald-400 group-hover:translate-x-1 transition-transform">
                  <span>Read Article</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </article>
            </Link>
          </FadeIn>
        ))}
      </StaggerContainer>
    </div>
  );
}
