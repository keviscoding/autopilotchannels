import { lazy, Suspense, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import type { GuideSpec } from '../../guides/types';

/** /guide/:slug -> src/guides/specs/<slug>.json. Adding a guide never touches the routes: drop in a spec
 *  (npm run guide:new -- <slug> <KEYWORD>), its images under public/guide/<slug>/img, and run guide:check. */
const specs = import.meta.glob<GuideSpec>('../../guides/specs/*.json', { import: 'default' });
const GuideView = lazy(() => import('../../guides/GuideView'));

export default function GuideRoute() {
  const { slug = '' } = useParams();
  const [spec, setSpec] = useState<GuideSpec | null | undefined>(undefined);

  useEffect(() => {
    const load = specs[`../../guides/specs/${slug}.json`];
    if (!load) {
      setSpec(null);
      return;
    }
    let live = true;
    load().then((s) => live && setSpec(s));
    return () => {
      live = false;
    };
  }, [slug]);

  if (spec === null) {
    return (
      <main style={{ minHeight: '70vh', display: 'grid', placeItems: 'center', textAlign: 'center', padding: 24, gap: 16 }}>
        <p style={{ fontSize: 18 }}>That guide has moved. The free training has everything in it.</p>
        <a className="btn btn--primary" href="/free-training?source=guide-missing">Watch the free training</a>
      </main>
    );
  }
  if (!spec) return <div style={{ minHeight: '100vh' }} aria-busy="true" />;
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh' }} aria-busy="true" />}>
      <GuideView spec={spec} />
    </Suspense>
  );
}
