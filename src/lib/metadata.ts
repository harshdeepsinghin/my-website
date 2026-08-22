import { Metadata } from 'next';

export const siteConfig = {
  name: 'Harshdeep Singh',
  title: 'Harshdeep Singh | Cybersecurity, Linux & Software Engineering',
  description:
    'Personal website & portfolio of Harshdeep Singh — passionate problem solver specializing in cybersecurity research, Linux systems, FOSS, open-source software, and modern web application development.',
  url: 'https://harshdeepsingh.in',
  terminalUrl: 'https://terminal.harshdeepsingh.in',
  ogImage: 'https://harshdeepsingh.in/og.png',
  links: {
    github: 'https://github.com/harshdeepsinghin',
    linkedin: 'https://www.linkedin.com/in/harshdeepsinghin/',
    email: 'mailto:contact@harshdeepsingh.in',
  },
};

export function constructMetadata({
  title = siteConfig.title,
  description = siteConfig.description,
  image = siteConfig.ogImage,
  canonical = siteConfig.url,
  type = 'website',
}: {
  title?: string;
  description?: string;
  image?: string;
  canonical?: string;
  type?: 'website' | 'article';
} = {}): Metadata {
  return {
    title,
    description,
    keywords: [
      'Harshdeep Singh',
      'Cybersecurity',
      'Linux Specialist',
      'Ethical Hacking',
      'FOSS Advocate',
      'Full Stack Developer',
      'CachyOS',
      'Arch Linux',
      'Python',
      'Security Research',
    ],
    authors: [{ name: 'Harshdeep Singh', url: siteConfig.url }],
    creator: 'Harshdeep Singh',
    metadataBase: new URL(siteConfig.url),
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: siteConfig.name,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      type,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
      creator: '@harshdeepsinghin',
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

export function getPersonJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Harshdeep Singh',
    url: siteConfig.url,
    sameAs: [siteConfig.links.github, siteConfig.links.linkedin],
    jobTitle: 'Cybersecurity Researcher & Systems Engineer',
    knowsAbout: [
      'Cybersecurity',
      'Ethical Hacking',
      'Linux Operating Systems',
      'Python',
      'Shell Scripting',
      'Open Source Software',
    ],
  };
}
