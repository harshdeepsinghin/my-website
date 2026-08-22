import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Clock, BookOpen, Share2 } from 'lucide-react';
import { getAllPosts, getPostBySlug } from '@/lib/posts';
import { constructMetadata } from '@/lib/metadata';

interface PostParams {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: PostParams) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return constructMetadata();

  return constructMetadata({
    title: `${post.title} | Harshdeep Singh`,
    description: post.excerpt,
    type: 'article',
  });
}

export default async function PostDetailPage({ params }: PostParams) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 space-y-12">
      {/* Back button */}
      <Link
        href="/posts"
        className="inline-flex items-center space-x-2 text-sm font-semibold text-slate-400 hover:text-emerald-400 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Articles</span>
      </Link>

      {/* Post Header */}
      <header className="space-y-4 pb-8 border-b border-white/10">
        <div className="flex items-center space-x-4 text-xs font-mono text-slate-400">
          <span className="flex items-center space-x-1.5">
            <Calendar className="w-3.5 h-3.5 text-emerald-400" />
            <span>{post.date}</span>
          </span>
          <span className="flex items-center space-x-1.5">
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
            <span>{post.readingTime}</span>
          </span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
          {post.title}
        </h1>

        {post.tags && (
          <div className="flex flex-wrap gap-2 pt-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-xs font-mono"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </header>

      {/* Article Content */}
      <article className="glass-card rounded-2xl p-6 sm:p-10 space-y-6 text-slate-200 leading-relaxed font-sans text-base prose-slate max-w-none">
        <div
          dangerouslySetInnerHTML={{ __html: post.contentHtml || '' }}
          className="space-y-4 [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:text-white [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-emerald-400 [&_h2]:mt-8 [&_h2]:mb-4 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-white [&_h3]:mt-6 [&_p]:text-slate-300 [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_li]:text-slate-300 [&_pre]:bg-slate-950 [&_pre]:p-4 [&_pre]:rounded-xl [&_pre]:border [&_pre]:border-white/10 [&_pre]:overflow-x-auto [&_code]:font-mono [&_code]:text-emerald-300 [&_a]:text-emerald-400 [&_a]:underline hover:[&_a]:text-emerald-300"
        />
      </article>

      {/* Footer Navigation */}
      <div className="pt-8 border-t border-white/10 flex items-center justify-between">
        <Link
          href="/posts"
          className="inline-flex items-center space-x-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Articles</span>
        </Link>
      </div>
    </div>
  );
}
