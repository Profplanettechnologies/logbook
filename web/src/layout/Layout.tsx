import { Suspense, useEffect, useRef, type RefObject } from 'react';
import { Outlet, useLocation } from 'react-router';
import { EnvBanner } from '../components/EnvBanner';
import { Loading } from '../components/Loading';

export function Layout() {
  const mainRef = useRef<HTMLElement>(null);

  return (
    <>
      <a href="#main"
        className="sr-only focus:not-sr-only focus:absolute
          focus:left-4 focus:top-4 focus:rounded focus:bg-white
          focus:px-3 focus:py-2 focus:text-brand-800">
        Skip to main content
      </a>
      <header className="bg-brand-700 text-white">
        <EnvBanner />
        <h1 className="mx-auto max-w-4xl px-4 py-3 text-xl font-bold">
          Attachment Logbook
        </h1>
      </header>
      <main id="main" ref={mainRef} tabIndex={-1}
        className="mx-auto max-w-4xl p-4 outline-none">
        <Suspense fallback={<Loading what="the page" />}>
          <Outlet />
          <FocusNewPage mainRef={mainRef} />
        </Suspense>
      </main>
    </>
  );
}

type FocusProps = { mainRef: RefObject<HTMLElement | null> };

// draws nothing; inside Suspense, so its effect runs with the page
function FocusNewPage({ mainRef }: FocusProps) {
  const { pathname } = useLocation();
  // the page we last moved focus for: starts as the first page
  const lastPath = useRef(pathname);

  // a new page: focus its heading, so a screen reader reads it
  useEffect(() => {
    if (pathname === lastPath.current) return;  // first load
    lastPath.current = pathname;
    const main = mainRef.current;
    const heading = main?.querySelector('h2');
    if (heading) heading.tabIndex = -1;   // focusable by code only
    (heading ?? main)?.focus();
  }, [pathname, mainRef]);

  return null;
}
