import React from 'react';

export default function AdminLoading() {
  return (
    <div className="p-6 md:p-10 space-y-6 animate-pulse">
      <div className="h-7 w-48 bg-stone-200" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 border border-stone-200 bg-paper-warm" />
        ))}
      </div>
      <div className="h-64 border border-stone-200 bg-paper" />
    </div>
  );
}
