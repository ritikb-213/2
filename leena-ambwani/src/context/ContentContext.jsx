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
    } catch {
      // Static fallback stays active if the CMS backend is not running.
    }
  }, []);

  useEffect(() => {
    refreshContent();
  }, [refreshContent]);

  const value = useMemo(
    () => ({
      ...state,
      refreshContent,
    }),
    [state, refreshContent],
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}
