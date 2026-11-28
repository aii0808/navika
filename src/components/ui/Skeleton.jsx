import React from 'react'

export const Skeleton = ({ className = '', rounded = 'rounded-xl' }) => {
  return (
    <div 
      className={`bg-slate-200 dark:bg-slate-800/80 animate-shimmer ${rounded} ${className}`}
    />
  )
}

export const SkeletonCard = () => {
  return (
    <div className="p-4 rounded-3xl bg-white dark:bg-[#18191c] border-2 border-slate-200 dark:border-slate-800 shadow-sm space-y-3.5">
      {/* Skeleton Image / Icon Box */}
      <Skeleton className="w-full h-36 rounded-2xl" />

      {/* Title & Badge */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Skeleton className="w-20 h-5 rounded-lg" />
          <Skeleton className="w-14 h-4 rounded-md" />
        </div>
        <Skeleton className="w-4/5 h-5 rounded-lg" />
      </div>

      {/* Price & Action Button */}
      <div className="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
        <Skeleton className="w-24 h-6 rounded-lg" />
        <Skeleton className="w-20 h-8 rounded-xl" />
      </div>
    </div>
  )
}

export const SkeletonList = ({ count = 6 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <SkeletonCard key={idx} />
      ))}
    </div>
  )
}
