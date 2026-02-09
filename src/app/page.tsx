'use client';

import HiitTimer from '@/components/HiitTimer';

// デフォルト設定
const DEFAULT_SETTINGS = {
  workDuration: 20,
  restDuration: 10,
  totalRounds: 8,
};

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center relative overscroll-none">
      <HiitTimer initialSettings={DEFAULT_SETTINGS} />
    </main>
  );
}
