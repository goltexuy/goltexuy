import React from 'react';

export default function ProductDetailLoading() {
  return (
    <div
      className="w-full max-w-[1360px] mx-auto px-5 py-10"
      aria-busy="true"
      aria-label="Cargando detalle de camiseta"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Gallery Skeleton */}
        <div className="lg:col-span-7 space-y-4">
          <div className="ds-skeleton aspect-[4/5] w-full rounded-3xl" />
          <div className="grid grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="ds-skeleton aspect-square rounded-xl" />
            ))}
          </div>
        </div>

        {/* Purchase Controls Skeleton */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <div className="ds-skeleton h-5 w-32 rounded-full" />
            <div className="ds-skeleton h-11 w-full rounded-xl" />
            <div className="ds-skeleton h-8 w-36 rounded-lg" />
          </div>

          <div className="space-y-3 pt-2">
            <div className="ds-skeleton h-4 w-28 rounded-md" />
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div key={idx} className="ds-skeleton h-11 rounded-xl" />
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-4">
            <div className="ds-skeleton h-12 w-full rounded-xl" />
            <div className="ds-skeleton h-12 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
