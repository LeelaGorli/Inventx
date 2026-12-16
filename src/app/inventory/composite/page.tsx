'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CompositeRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/items/composite');
  }, [router]);
  return null;
}
