import React from 'react';

export default function CatalogLoading() {
  return (
    <div
      className="w-full max-w-[1440px] mx-auto px-5 lg:px-14 py-10 space-y-8"
      aria-busy="true"
      aria-label="Cargando catálogo de camisetas"
    >
      {/* Header & Filter Bar Skeleton */}
      <div className="space-y-4">
        <div className="ds-skeleton h-10 w-64 rounded-xl" />
        <div className="flex flex-wrap gap-3">
          <div className="ds-skeleton h-11 w-full sm:w-72 rounded-xl" />
          <div className="ds-skeleton h-11 w-32 rounded-xl" />
          <div className="ds-skeleton h-11 w-32 rounded-xl" />
        </div>
      </div>

      {/* Product Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-2xl bg-pitch-card border border-border-subtle p-4 space-y-4"
          >
            <div className="ds-skeleton aspect-[4/5] w-full rounded-xl" />
            <div className="space-y-2">
              <div className="ds-skeleton h-5 w-4/5 rounded-md" />
              <div className="ds-skeleton h-4 w-1/2 rounded-md" />
            </div>
            <div className="flex items-center justify-between pt-2">
              <div className="ds-skeleton h-6 w-24 rounded-md" />
              <div className="ds-skeleton h-11 w-28 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
