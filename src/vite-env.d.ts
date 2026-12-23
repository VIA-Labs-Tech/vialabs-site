/// <reference types="vite/client" />

// Blog posts: the markdown plugin in vite.config.ts turns each file into this shape.
declare module '*.md' {
    const post: { title: string; date: string; description: string; image?: string; xpost?: string; html: string };
    export default post;
}
