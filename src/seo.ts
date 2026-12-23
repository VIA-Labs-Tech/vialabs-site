// One place for each page's address, title, and description.
// The build writes these into each page's HTML file, and the app keeps them in sync on navigation.
import { posts } from './blog';

export const SITE_URL = 'https://vialabs.tech';

export interface PageMeta {
    path: string;
    file: string; // HTML file the build writes for this page
    title: string;
    description: string;
    noindex?: boolean;
    date?: string; // blog posts only, YYYY-MM-DD
    image?: string; // blog posts only: the picture shown when the page is shared
}

export const pages: PageMeta[] = [
    {
        path: '/',
        file: 'index.html',
        title: 'VIA Labs | Official Site',
        description: 'VIA is a cross-chain messaging network. Smart contracts on 150+ EVM and non-EVM blockchains send each other tokens, data, and instructions.',
    },
    {
        path: '/overview',
        file: 'overview.html',
        title: 'How Cross-Chain Messaging Works | VIA Labs',
        description: 'How VIA works: your contract sends a message, signers sign it, the destination chain verifies it, and your contract there receives it.',
    },
    {
        path: '/use-cases',
        file: 'use-cases.html',
        title: 'Cross-Chain Use Cases | VIA Labs',
        description: 'VIA is built for any application. Some examples: cross-chain games, DeFi, identity, NFTs, governance, and live data feeds.',
    },
    {
        path: '/about',
        file: 'about.html',
        title: 'About VIA Labs | Cross-Chain Messaging Protocol',
        description: 'VIA Labs is a cross-chain messaging protocol for EVM and non-EVM blockchains. Learn what we do, who builds with VIA, and how to work with us.',
    },
    {
        path: '/security',
        file: 'security.html',
        title: 'Security and Audits | VIA Labs',
        description: "Who must sign a VIA message before it is delivered, and every independent audit of VIA's contracts with its date, scope, and public report.",
    },
    {
        path: '/anytoany',
        file: 'anytoany.html',
        title: 'AnyToAny | Cross-Chain Bridge and Swap for Cardano | VIA Labs',
        description: 'AnyToAny will move assets from EVM chains and exchanges into Cardano, and back, in a single flow. VIA Labs is building it on VIA. Testnet opens soon.',
    },
    {
        path: '/blog',
        file: 'blog.html',
        title: 'Blog | VIA Labs',
        description: 'Articles, launches, and announcements from VIA Labs, the cross-chain messaging protocol.',
    },
    ...posts.map((post) => ({
        path: `/blog/${post.slug}`,
        file: `blog/${post.slug}.html`,
        title: post.title,
        description: post.description,
        date: post.date,
        image: post.image,
    })),
];

export const notFoundMeta: PageMeta = {
    path: '/404',
    file: '404.html',
    title: 'Page Not Found | VIA Labs',
    description: "This address doesn't match a page on the VIA Labs site.",
    noindex: true,
};

export function metaFor(pathname: string): PageMeta {
    const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    return pages.find((p) => p.path === clean) ?? notFoundMeta;
}

// The site name Google shows above results comes from this WebSite block on the homepage.
// The build adds it to index.html only. alternateName lists the backup names in order; a domain must be all lowercase.
export const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'VIA Labs',
    alternateName: ['VIA Labs LLC', 'vialabs.tech'],
    url: `${SITE_URL}/`,
    publisher: { '@id': `${SITE_URL}/#organization` },
};

// Tells search engines that a page is a blog post, who published it, and when.
export const postJsonLd = (page: PageMeta) => ({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: page.title,
    description: page.description,
    datePublished: page.date,
    ...(page.image && { image: `${SITE_URL}${page.image}` }),
    url: `${SITE_URL}${page.path}`,
    author: { '@type': 'Organization', name: 'VIA Labs', url: `${SITE_URL}/` },
    publisher: { '@id': `${SITE_URL}/#organization` },
});
