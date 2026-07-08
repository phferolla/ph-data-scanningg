'use client';
import { useEffect, useState } from 'react';

export default function DiagnosisConsole({ text }: { text: string }) {
  const [shown, setShown] = useState('');

  useEffect(() => {
    setShown('');
    let i = 0;
    const step = Math.max(1, Math.floor(text.length / 120));
    const interval = setInterval(() => {
      i += step;
      setShown(text.slice(0, i));
      if (i >= text.length) clearInterval(interval);
    }, 8);
    return () => clearInterval(interval);
  }, [text]);

  return (
    <div className="bg-[#0D1117] border border-border rounded-xl px-6 py-5 font-mono text-[13px] leading-relaxed text-[#9FD9B4]">
      <span className="text-amber">&gt;</span> {shown}
      <span className="inline-block w-2 h-4 bg-[#9FD9B4] ml-0.5 align-middle animate-pulse" />
    </div>
  );
}
