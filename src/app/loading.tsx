import React from 'react';

export default function HomeLoading() {
  return (
    <div
      className="w-full max-w-[1440px] mx-auto px-5 lg:px-14 py-12 space-y-12"
      aria-busy="true"
      aria-label="Cargando tienda Goltex.uy"
    >
      {/* Asymmetric Hero Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-5">
          <div className="ds-skeleton h-6 w-40 rounded-full" />
          <div className="ds-skeleton h-16 sm:h-20 w-full max-w-lg rounded-2xl" />
          <div className="ds-skeleton h-5 w-full max-w-md rounded-lg" />
          <div className="ds-skeleton h-5 w-3/4 max-w-sm rounded-lg" />
          <div className="pt-2 flex gap-4">
            <div className="ds-skeleton h-12 w-48 rounded-xl" />
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="ds-skeleton h-[380px] sm:h-[440px] w-full rounded-3xl" />
        </div>
      </div>

      {/* Asymmetric Category Bento Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-4">
          <div className="ds-skeleton h-12 w-4/5 rounded-xl" />
          <div className="ds-skeleton h-4 w-full rounded-lg" />
          <div className="ds-skeleton h-4 w-2/3 rounded-lg" />
        </div>
        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="ds-skeleton h-72 rounded-2xl md:col-span-2" />
          <div className="ds-skeleton h-64 rounded-2xl" />
          <div className="ds-skeleton h-64 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
