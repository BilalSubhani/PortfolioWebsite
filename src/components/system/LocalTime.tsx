'use client';

import { useEffect, useState } from 'react';

const fmt = () =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());

// Bilal's local time (Lahore, UTC+5), ticking. Rendered client-side only (no server time
// baked into static HTML).
export default function LocalTime({ suffix = ' PKT' }: { suffix?: string }) {
  const [t, setT] = useState<string | null>(null);
  useEffect(() => {
    setT(fmt());
    const id = setInterval(() => setT(fmt()), 15000);
    return () => clearInterval(id);
  }, []);
  return (
    <time suppressHydrationWarning className="tabular-nums">
      {t ?? '--:--'}
      {suffix}
    </time>
  );
}
