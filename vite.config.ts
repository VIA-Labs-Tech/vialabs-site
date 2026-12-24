import { build, defineConfig, type Plugin, type ResolvedConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { marked, type Token } from 'marked'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

// After the normal build, render every page to HTML at build time.
// Each page then ships as its own file with its words and its own title, description,
// and canonical tag, so crawlers that don't run JavaScript can read the whole site.
// Netlify serves 404.html, with a 404 status, for any address that has no file.
interface PageMeta {
    path: string
    file: string
    title: string
    description: string
    noindex?: boolean
    date?: string
    image?: string
}

// A phone has no room for four columns, so there each row of a wide table turns into a short list (see .post-table-list).
// For that, every cell carries the name of its column.
function postTable(table: string) {
    const names = [...table.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim())
    if (names.length < 4) return `<div class="post-table">${table}</div>`
    const rows = table.replace(/<tr>[\s\S]*?<\/tr>/g, (row) => {
        let column = 0
        return row.replace(/<td/g, () => `<td data-label="${names[column++]}"`)
    })
    return `<div class="post-table post-table-list">${rows}</div>`
}

// Turns a blog post (src/blog/*.md) into its details and its HTML. The lines between the --- marks hold the details.
function blogPosts(): Plugin {
    return {
        name: 'blog-posts',
        async transform(source, id) {
            if (!id.endsWith('.md')) return
            const parts = source.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
            if (!parts) throw new Error(`blog: ${id} has no details between --- marks`)
            const post: Record<string, string> = {}
            for (const line of parts[1].split('\n')) {
                const at = line.indexOf(':')
                post[line.slice(0, at).trim()] = line.slice(at + 1).trim().replace(/^"(.*)"$/, '$1')
            }
            for (const key of ['title', 'date', 'description']) if (!post[key]) throw new Error(`blog: ${id} has no ${key}`)
            // Posts are plain Markdown. Raw HTML or an odd link stops the build, so nothing pasted into a post can run on the site.
            const walkTokens = (token: Token) => {
                if (token.type === 'html') throw new Error(`blog: ${id} has raw HTML: ${token.raw.trim()}`)
                if ((token.type === 'link' || token.type === 'image') && !/^(https:\/\/|\/(?!\/)|#|mailto:)/.test(token.href)) throw new Error(`blog: ${id} has a link that isn't allowed: ${token.href}`)
            }
            const html = (await marked.parse(parts[2], { async: true, walkTokens }))
                .replace(/<a href="http/g, '<a target="_blank" rel="noopener noreferrer" href="http')
                .replace(/<img /g, '<img loading="lazy" ')
                .replace(/<table>[\s\S]*?<\/table>/g, postTable)
            return { code: `export default ${JSON.stringify({ ...post, html })}`, map: null }
        },
    }
}

const escapeAttr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// Fails the build if a tag is missing or duplicated, so wrong tags never ship.
function swapOnce(html: string, pattern: RegExp, replacement: string) {
    const matches = html.match(pattern) ?? []
    if (matches.length !== 1) throw new Error(`prerender: expected one match for ${pattern}, found ${matches.length}`)
    return html.replace(pattern, () => replacement)
}

function withMeta(template: string, page: PageMeta, siteUrl: string) {
    const title = escapeAttr(page.title)
    const description = escapeAttr(page.description)
    const url = siteUrl + (page.path === '/' ? '/' : page.path)
    let out = template
    out = swapOnce(out, /<title>[^<]*<\/title>/g, `<title>${title}</title>`)
    out = swapOnce(out, /<meta name="description" content="[^"]*"\s*\/?>/g, `<meta name="description" content="${description}" />`)
    out = swapOnce(out, /<meta property="og:title" content="[^"]*"\s*\/?>/g, `<meta property="og:title" content="${title}" />`)
    out = swapOnce(out, /<meta property="og:description" content="[^"]*"\s*\/?>/g, `<meta property="og:description" content="${description}" />`)
    out = swapOnce(out, /<meta name="twitter:title" content="[^"]*"\s*\/?>/g, `<meta name="twitter:title" content="${title}" />`)
    out = swapOnce(out, /<meta name="twitter:description" content="[^"]*"\s*\/?>/g, `<meta name="twitter:description" content="${description}" />`)
    if (page.noindex) {
        out = swapOnce(out, /<link rel="canonical" href="[^"]*"\s*\/?>/g, '<meta name="robots" content="noindex" />')
        out = swapOnce(out, /<meta property="og:url" content="[^"]*"\s*\/?>/g, '')
    } else {
        out = swapOnce(out, /<link rel="canonical" href="[^"]*"\s*\/?>/g, `<link rel="canonical" href="${url}" />`)
        out = swapOnce(out, /<meta property="og:url" content="[^"]*"\s*\/?>/g, `<meta property="og:url" content="${url}" />`)
    }
    return out
}

function prerender(): Plugin {
    let config: ResolvedConfig
    return {
        name: 'prerender',
        apply: 'build',
        enforce: 'post',
        configResolved(resolved) {
            config = resolved
        },
        async closeBundle() {
            // The server build below loads this same config; skip there.
            if (config.build.ssr || process.env.VIA_PRERENDER_SSR) return
            const root = config.root
            const outDir = path.resolve(root, config.build.outDir)
            const ssrDir = path.resolve(root, '.prerender')
            process.env.VIA_PRERENDER_SSR = '1'
            try {
                await build({
                    root,
                    configFile: config.configFile,
                    logLevel: 'warn',
                    build: { ssr: 'src/entry-server.tsx', outDir: ssrDir, emptyOutDir: true, copyPublicDir: false },
                })
            } finally {
                delete process.env.VIA_PRERENDER_SSR
            }

            const server = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href)
            const template = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8')
            const shell = '<div id="root"></div>'
            if (template.split(shell).length !== 2) throw new Error('prerender: expected one empty root element in index.html')

            const all: PageMeta[] = [...server.pages, server.notFoundMeta]
            for (const page of all) {
                const url = page.noindex ? '/__not-found__' : page.path
                const body: string = server.render(url)
                if (!body || body.length < 200) throw new Error(`prerender: ${page.path} rendered almost nothing`)
                let html = withMeta(template, page, server.SITE_URL)
                // Google reads the site name from WebSite structured data on the homepage only.
                if (page.path === '/') html = swapOnce(html, /<\/head>/g, `<script type="application/ld+json">${JSON.stringify(server.websiteJsonLd)}</script>\n  </head>`)
                if (page.date) {
                    html = swapOnce(html, /<\/head>/g, `<script type="application/ld+json">${JSON.stringify(server.postJsonLd(page))}</script>\n  </head>`)
                    html = swapOnce(html, /<meta property="og:type" content="[^"]*"\s*\/?>/g, '<meta property="og:type" content="article" />')
                }
                if (page.image) html = html
                    .replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*"/g, `$1${server.SITE_URL}${page.image}"`)
                    .replace(/\s*<meta property="og:image:(?:width|height)"[^>]*>/g, '')
                html = html.replace(shell, () => `<div id="root">${body}</div>`)
                // A page such as blog/some-post.html needs its folder first.
                fs.mkdirSync(path.dirname(path.join(outDir, page.file)), { recursive: true })
                fs.writeFileSync(path.join(outDir, page.file), html)
            }
            // Browsers run only our own script files, plus the inline theme script, which the policy names by its hash.
            const inline = [...template.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`)
            const headers = path.join(outDir, '_headers')
            fs.writeFileSync(headers, swapOnce(fs.readFileSync(headers, 'utf8'), /INLINE_SCRIPTS/g, inline.join(' ')))
            // Each blog post joins the sitemap with its own date, and its .html copy redirects to the clean address.
            const blog = all.filter((page) => page.date)
            const sitemap = path.join(outDir, 'sitemap.xml')
            const entries = blog.map((page) => `  <url>\n    <loc>${server.SITE_URL}${page.path}</loc>\n    <lastmod>${page.date}</lastmod>\n  </url>\n`).join('')
            fs.writeFileSync(sitemap, swapOnce(fs.readFileSync(sitemap, 'utf8'), /<\/urlset>/g, `${entries}</urlset>`))
            fs.appendFileSync(path.join(outDir, '_redirects'), blog.map((page) => `/${page.file}  ${page.path}  301!\n`).join(''))
            fs.rmSync(ssrDir, { recursive: true, force: true })
            config.logger.info(`prerender: wrote ${all.map((p) => p.file).join(', ')}`)
        },
    }
}

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react(), blogPosts(), prerender()],
    // Keep images as separate files. Inlined logos would make the JavaScript bundle much larger.
    build: { assetsInlineLimit: 0 },
})
