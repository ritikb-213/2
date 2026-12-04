import { useCallback, useEffect, useMemo, useState } from 'react';
import { services as defaultServices } from '../data/services';
import { posts as defaultPosts } from '../data/posts';
import { cmsApi } from '../lib/cmsApi';
import { ContentContext, defaultComponents } from './useContent';

export function ContentProvider({ children }) {
  const [state, setState] = useState({
    components: defaultComponents,
    services: defaultServices,
    posts: defaultPosts,
    connected: false,
  });

  const refreshContent = useCallback(async () => {
    try {
      const data = await cmsApi.getPublicContent();
      setState({
        components: { ...defaultComponents, ...(data.components || {}) },
        services: data.services?.length ? data.services : defaultServices,
        posts: data.posts?.length ? data.posts : defaultPosts,
        connected: true,
      });
      return true;
    } catch {
      // Static fallback stays active if the CMS backend is not running.
      return false;
    }
  }, []);

  const clearSiteCache = useCallback(async () => {
    if ('caches' in window) {
      const cacheNames = await window.caches.keys();
      await Promise.all(cacheNames.map((cacheName) => window.caches.delete(cacheName)));
    }
    return refreshContent();
  }, [refreshContent]);

  useEffect(() => {
    refreshContent();
  }, [refreshContent]);

  const value = useMemo(
    () => ({
      ...state,
      refreshContent,
      clearSiteCache,
    }),
    [state, refreshContent, clearSiteCache],
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}
