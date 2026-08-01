import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../lib/api';

const FALLBACK_ERROR = "Couldn't load — check your connection and retry.";

export function useAsync(fetcher) {
  const [state, setState] = useState({ data: null, isLoading: true, error: null });

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const run = useCallback(() => {
    setState((s) => ({ ...s, isLoading: true, error: null }));
    fetcherRef
      .current()
      .then((data) => setState({ data, isLoading: false, error: null }))
      .catch((err) => {
        const message = err instanceof ApiError ? err.message : FALLBACK_ERROR;
        setState({ data: null, isLoading: false, error: message });
      });
  }, []);

  useEffect(() => {
    run();
  }, [run]);

  return { ...state, refetch: run };
}
