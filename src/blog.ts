// The blog. Each post is one Markdown file in src/blog: the file name is its address, and the lines
// between the --- marks hold its title, date, description, and optional image and X post.
// The build turns the Markdown into HTML, so tables, code, images, and links all work.
export interface BlogPost {
    slug: string;
    title: string;
    date: string; // YYYY-MM-DD
    description: string;
    image?: string;
    xpost?: string;
    lead?: string; // goes first among posts from the same day
    html: string;
}

const files = import.meta.glob<Omit<BlogPost, 'slug'>>('./blog/*.md', { eager: true, import: 'default' });

export const posts: BlogPost[] = Object.entries(files)
    .map(([file, post]) => ({ slug: file.replace('./blog/', '').replace('.md', ''), ...post }))
    .sort((a, b) => b.date.localeCompare(a.date) || Number(!!b.lead) - Number(!!a.lead));

export const longDate = (date: string) =>
    new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
