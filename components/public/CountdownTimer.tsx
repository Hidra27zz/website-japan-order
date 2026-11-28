'use client';

import React, { useState, useEffect } from 'react';

interface CountdownTimerProps {
  targetDate: string; // ISO date string
  label?: string;
}

export function CountdownTimer({ targetDate, label = 'Chốt đợt sau:' }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isEnded: boolean;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0, isEnded: false });

  useEffect(() => {
    function calculate() {
      const target = new Date(targetDate).getTime();
      const now = new Date().getTime();
      const diff = target - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isEnded: true });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds, isEnded: false });
    }

    calculate();
    const timer = setInterval(calculate, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  if (timeLeft.isEnded) {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-1 bg-stone-200 text-stone-700 text-xs font-mono uppercase tracking-wider">
        <span>Đã chốt nhận đơn</span>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2 text-xs">
      {label && <span className="text-ink-mute uppercase tracking-widest text-[11px]">{label}</span>}
      <div className="flex items-center gap-1 font-mono font-bold text-vermilion">
        <span className="px-1.5 py-0.5 bg-vermilion/10 border border-vermilion/30">
          {String(timeLeft.days).padStart(2, '0')}d
        </span>
        :
        <span className="px-1.5 py-0.5 bg-vermilion/10 border border-vermilion/30">
          {String(timeLeft.hours).padStart(2, '0')}h
        </span>
        :
        <span className="px-1.5 py-0.5 bg-vermilion/10 border border-vermilion/30">
          {String(timeLeft.minutes).padStart(2, '0')}m
        </span>
        :
        <span className="px-1.5 py-0.5 bg-vermilion/10 border border-vermilion/30">
          {String(timeLeft.seconds).padStart(2, '0')}s
        </span>
      </div>
    </div>
  );
}
