import NextLink from 'next/link';
import { useRouter } from 'next/router';
import React, { useMemo } from 'react';

export function Link({ to, href, children, ...props }: any) {
  const target = href || to || '#';
  return <NextLink href={target} {...props}>{children}</NextLink>;
}

export function useNavigate() {
  const router = useRouter();
  return (to: string | number) => {
    if (typeof to === 'number') {
      if (typeof window !== 'undefined') window.history.go(to);
      return;
    }
    router.push(to);
  };
}

export function useParams() {
  const router = useRouter();
  return router.query as Record<string, string>;
}

export function useSearchParams(): [URLSearchParams, (params: URLSearchParams) => void] {
  const router = useRouter();
  const params = useMemo(() => {
    const queryString = router.asPath.includes('?') ? router.asPath.split('?')[1] : '';
    return new URLSearchParams(queryString);
  }, [router.asPath]);
  const setParams = (nextParams: URLSearchParams) => {
    router.push(`${router.pathname}?${nextParams.toString()}`);
  };
  return [params, setParams];
}
