import React from 'react';

export default function PublicLoading() {
  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-6 md:px-10 py-14 md:py-20 animate-pulse space-y-10">
      <div className="space-y-3 max-w-md">
        <div className="h-3 w-28 bg-stone-200" />
        <div className="h-8 w-3/4 bg-stone-200" />
        <div className="h-4 w-full bg-stone-100" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="border border-stone-200 bg-paper">
            <div className="aspect-[4/5] bg-paper-warm border-b border-stone-200" />
            <div className="p-5 space-y-3">
              <div className="h-3 w-20 bg-stone-200" />
              <div className="h-5 w-4/5 bg-stone-200" />
              <div className="h-4 w-1/3 bg-stone-100 pt-2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
