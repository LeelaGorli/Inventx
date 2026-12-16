'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ItemsAdjustmentsRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/inventory/adjustments');
  }, [router]);
  return null;
}
