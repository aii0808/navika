import React from 'react'

export const Badge = ({ 
  children, 
  variant = 'brand', // 'brand', 'success', 'warning', 'danger', 'info', 'neutral'
  size = 'md',       // 'sm', 'md'
  className = '' 
}) => {
  const sizeStyles = {
    sm: 'px-2 py-0.5 text-[10px] font-extrabold tracking-wide uppercase',
    md: 'px-2.5 py-1 text-xs font-black'
  }

  const variantStyles = {
    brand: 'bg-brand-500/15 text-brand-700 dark:text-brand-300 border-2 border-brand-500/40',
    success: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-2 border-emerald-500/40',
    warning: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-2 border-amber-500/40',
    danger: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-2 border-rose-500/40',
    info: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-2 border-emerald-500/40',
    neutral: 'bg-black/5 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-2 border-slate-300 dark:border-slate-700',
  }

  return (
    <span className={`inline-flex items-center gap-1 rounded-full ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}>
      {children}
    </span>
  )
}
