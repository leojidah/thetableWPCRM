'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to dashboard
    router.push('/dashboard/today');
  }, [router]);

  return (
    <div className="min-h-screen bg-base-300 flex items-center justify-center">
      <div className="loading loading-spinner loading-lg"></div>
    </div>
  );
}
