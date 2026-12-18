'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/context/AppStoreContext';

export default function RootPage() {
  const router = useRouter();
  const { hydrated, currentUser } = useAppStore();

  useEffect(() => {
    if (!hydrated) return;
    if (!currentUser) {
      router.replace('/login');
    } else if (currentUser.role === 'customer' || currentUser.role === 'sales_team' || currentUser.role === 'manager') {
      router.replace('/time-tracking/extra-work');
    } else if (currentUser.role === 'field_engineer') {
      router.replace('/time-tracking/projects');
    } else {
      router.replace('/home/dashboard');
    }
  }, [hydrated, currentUser, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f4f6f9]">
      <div className="flex items-center gap-3 text-slate-600 text-sm">
        <div className="w-5 h-5 border-2 border-[#18b277] border-t-transparent rounded-full animate-spin" />
        <span>Loading Zoho Books...</span>
      </div>
    </div>
  );
}
