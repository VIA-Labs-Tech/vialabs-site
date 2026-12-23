import { Link } from 'react-router-dom';
import { ArrowLink, CtaBand, PageHero, Section } from '../components/ui';
import { useReveal } from '../hooks/useReveal';
import { longDate, posts } from '../blog';
import type { BlogPost } from '../blog';

const titleLink = 'transition-colors hover:text-cyan-700 dark:hover:text-via-teal';

function Cover({ post, first }: { post: BlogPost; first?: boolean }) {
    if (!post.image) return null;
    return (
        <Link to={`/blog/${post.slug}`} className="group block overflow-hidden rounded-2xl border hairline" tabIndex={-1} aria-hidden="true">
            <img src={post.image} alt="" width={1600} height={840} loading={first ? 'eager' : 'lazy'} className="aspect-[1600/840] w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]" />
        </Link>
    );
}

export function Blog() {
    useReveal();
    const [newest, ...older] = posts;
    return (
        <main>
            <PageHero title="Blog">
                <p>Articles, launches, and announcements from VIA Labs.</p>
            </PageHero>

            <Section>
                <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12" data-reveal>
                    <div className="lg:col-span-7"><Cover post={newest} first /></div>
                    <div className="lg:col-span-5">
                        <p className="text-sm text-muted">{longDate(newest.date)}</p>
                        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white md:text-4xl">
                            <Link to={`/blog/${newest.slug}`} className={titleLink}>{newest.title}</Link>
                        </h2>
                        <p className="mt-4 text-lg text-body">{newest.description}</p>
                        <ArrowLink to={`/blog/${newest.slug}`} className="link-arrow mt-6 text-[15px]">Read the post</ArrowLink>
                    </div>
                </article>
                <ul className="mt-16 grid gap-x-8 gap-y-14 border-t hairline pt-16 sm:grid-cols-2 lg:grid-cols-3">
                    {older.map((post, i) => (
                        <li key={post.slug} data-reveal style={{ transitionDelay: `${(i % 3) * 80}ms` }}>
                            <Cover post={post} />
                            <p className="mt-5 text-sm text-muted">{longDate(post.date)}</p>
                            <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                                <Link to={`/blog/${post.slug}`} className={titleLink}>{post.title}</Link>
                            </h2>
                            <p className="mt-2 text-body">{post.description}</p>
                        </li>
                    ))}
                </ul>
            </Section>

            <div data-reveal>
                <CtaBand />
            </div>
        </main>
    );
}
