import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Layout } from './Layout';
import { Home } from './pages/Home';
import { HowItWorks } from './pages/HowItWorks';
import { UseCases } from './pages/UseCases';
import { About } from './pages/About';
import { Security } from './pages/Security';
import { AnyToAny } from './pages/AnyToAny';
import { Blog } from './pages/Blog';
import { BlogPostPage } from './pages/BlogPost';
import { NotFound } from './pages/NotFound';

// Reset scroll on page change, or jump to the section named in the address.
function ScrollManager() {
    const { pathname, hash } = useLocation();
    useEffect(() => {
        if (hash) {
            document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
        } else {
            window.scrollTo(0, 0);
        }
    }, [pathname, hash]);
    return null;
}

// The router comes from the entry file: BrowserRouter in the browser, StaticRouter at build time.
function App() {
    return (
        <>
            <ScrollManager />
            <Routes>
                <Route path="/" element={<Layout />}>
                    <Route index element={<Home />} />
                    <Route path="overview" element={<HowItWorks />} />
                    <Route path="use-cases" element={<UseCases />} />
                    <Route path="about" element={<About />} />
                    <Route path="security" element={<Security />} />
                    <Route path="anytoany" element={<AnyToAny />} />
                    <Route path="blog" element={<Blog />} />
                    <Route path="blog/:slug" element={<BlogPostPage />} />
                    <Route path="*" element={<NotFound />} />
                </Route>
            </Routes>
        </>
    );
}

export default App;
