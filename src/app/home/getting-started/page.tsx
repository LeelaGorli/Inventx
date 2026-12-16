'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function GettingStartedRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/home/dashboard');
  }, [router]);
  return null;
}
