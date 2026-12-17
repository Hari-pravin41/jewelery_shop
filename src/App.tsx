import {useCallback, useEffect, useState} from 'react';
import {startScroll} from './lib/scroll';
import {useReducedMotion} from './hooks/useReducedMotion';
import {Nav} from './components/Nav';
import {Stage} from './components/Stage';
import {Closing} from './components/Closing';
import {Footer} from './components/Footer';
import {Pages} from './components/Pages';
import {BagDrawer} from './components/BagDrawer';
import {Preloader} from './components/Preloader';

export default function App() {
  const reduced = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [hash, setHash] = useState(location.hash.slice(1));
  const isPage = (h: string) => /^(shop|book|checkout|item-.+)$/.test(h);
  const route = isPage(hash) ? hash : '';

  useEffect(() => {
    const change = () => setHash(location.hash.slice(1));
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  useEffect(() => {
    document.documentElement.removeAttribute('data-chapter');
    const target = !isPage(hash) && document.getElementById(hash);
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [hash]);
  const onProgress = useCallback((p: number) => setProgress((cur) => Math.max(cur, p)), []);

  useEffect(() => startScroll(reduced), [reduced]);

  return (
    <div id="top">
      {!route && <Preloader progress={progress} />}
      <Nav film={!route} />
      <main>
        {route ? (
          <Pages route={route} />
        ) : (
          <>
            <Stage onProgress={onProgress} />
            <Closing />
          </>
        )}
      </main>
      <Footer />
      <BagDrawer />
    </div>
  );
}
