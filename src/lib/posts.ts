import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';

const postsDirectory = path.join(process.cwd(), 'src/content/posts');

export interface PostData {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  contentHtml?: string;
  tags?: string[];
  readingTime: string;
  coverImage?: string;
}

export function generateSlug(filename: string): string {
  return filename
    .replace(/\.md$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function getAllPosts(): PostData[] {
  if (!fs.existsSync(postsDirectory)) {
    return [];
  }

  const fileNames = fs.readdirSync(postsDirectory);
  const allPostsData = fileNames
    .filter((fileName) => fileName.endsWith('.md') && fileName !== '_index.md')
    .map((fileName) => {
      const slug = generateSlug(fileName);
      const fullPath = path.join(postsDirectory, fileName);
      const fileContents = fs.readFileSync(fullPath, 'utf8');

      const { data, content } = matter(fileContents);

      // Estimate reading time
      const wordCount = content.split(/\s+/g).length;
      const minutes = Math.ceil(wordCount / 200);
      const readingTime = `${minutes} min read`;

      // Excerpt fallback
      let excerpt = data.description || data.excerpt || '';
      if (!excerpt) {
        const cleanContent = content.replace(/#+\s+.*?\n/g, '').replace(/\[(.*?)\]\(.*?\)/g, '$1');
        excerpt = cleanContent.slice(0, 160).trim() + '...';
      }

      const dateStr = data.date ? new Date(data.date).toISOString().split('T')[0] : '2026-01-01';

      return {
        slug,
        title: data.title || fileName.replace(/\.md$/, ''),
        date: dateStr,
        excerpt,
        tags: data.tags || ['Tech', 'Linux'],
        readingTime,
        coverImage: data.coverImage || null,
      };
    });

  // Sort posts by date descending
  return allPostsData.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export async function getPostBySlug(slug: string): Promise<PostData | null> {
  if (!fs.existsSync(postsDirectory)) return null;
  const fileNames = fs.readdirSync(postsDirectory);

  const matchedFile = fileNames.find(
    (fileName) => fileName.endsWith('.md') && generateSlug(fileName) === slug
  );

  if (!matchedFile) return null;

  const fullPath = path.join(postsDirectory, matchedFile);
  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { data, content } = matter(fileContents);

  const processedContent = await remark().use(html, { sanitize: false }).process(content);
  const contentHtml = processedContent.toString();

  const wordCount = content.split(/\s+/g).length;
  const minutes = Math.ceil(wordCount / 200);

  const dateStr = data.date ? new Date(data.date).toISOString().split('T')[0] : '2026-01-01';

  return {
    slug,
    title: data.title || matchedFile.replace(/\.md$/, ''),
    date: dateStr,
    excerpt: data.description || '',
    contentHtml,
    tags: data.tags || [],
    readingTime: `${minutes} min read`,
  };
}
