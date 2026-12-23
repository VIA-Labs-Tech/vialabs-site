import { useParams } from 'react-router-dom';
import { ArrowLink, Byline, CtaBand, ExternalLink, PageHero, Section } from '../components/ui';
import { useReveal } from '../hooks/useReveal';
import { longDate, posts } from '../blog';
import { NotFound } from './NotFound';

export function BlogPostPage() {
    const { slug } = useParams();
    const post = posts.find((p) => p.slug === slug);
    useReveal();
    if (!post) return <NotFound />;
    return (
        <main>
            <PageHero title={<span className="block text-4xl md:text-6xl">{post.title}</span>}>
                <Byline date={longDate(post.date)} />
            </PageHero>

            <Section>
                <div className="max-w-3xl">
                    {post.image && <img src={post.image} alt="" width={1600} height={840} className="mb-12 h-auto w-full rounded-2xl border hairline" />}
                    {/* The HTML comes from our own Markdown files, converted by the build. */}
                    <article className="post" dangerouslySetInnerHTML={{ __html: post.html }} />
                    <p className="mt-12 flex flex-col gap-3 border-t hairline pt-8 sm:flex-row sm:gap-8">
                        <ArrowLink to="/blog">All posts</ArrowLink>
                        {post.xpost && <ExternalLink href={post.xpost}>Discuss on X</ExternalLink>}
                    </p>
                </div>
            </Section>

            <div data-reveal>
                <CtaBand />
            </div>
        </main>
    );
}
