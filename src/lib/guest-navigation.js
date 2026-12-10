import { useEffect, useState } from 'react';

function locationState() {
  const url = new URL(window.location.href);
  return {tab:url.pathname.endsWith('/games/beer-run') ? 'beer-run' : url.searchParams.get('tab') || 'programme',
    roundId:url.searchParams.get('round') || ''};
}

export function useGuestNavigation(slug, publicMode) {
  const [location, setLocation] = useState(() => publicMode ? locationState() : {tab:'programme',roundId:''});
  useEffect(() => {
    if (!publicMode) { setLocation({tab:'programme',roundId:''}); return; }
    const onPop = () => setLocation(locationState());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [publicMode, slug]);
  function navigate(tab, roundId = '') {
    if (publicMode) {
      const base = '/c/' + encodeURIComponent(slug);
      const path = tab === 'beer-run' ? base + '/games/beer-run' + (roundId ? '?round='+encodeURIComponent(roundId) : '')
        : base + (tab === 'programme' ? '' : '?tab='+encodeURIComponent(tab));
      if (window.location.pathname + window.location.search !== path) window.history.pushState({},'',path);
    }
    setLocation({tab, roundId});
  }
  return [location.tab, navigate, location.roundId];
}
