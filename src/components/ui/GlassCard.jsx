import React from 'react'
import { motion } from 'framer-motion'

export const GlassCard = ({ 
  children, 
  className = '', 
  hoverEffect = false,
  onClick,
  ...props 
}) => {
  const CardComponent = onClick || hoverEffect ? motion.div : 'div'
  const motionProps = onClick || hoverEffect ? {
    whileHover: { y: -2, transition: { type: 'spring', stiffness: 350, damping: 25 } },
    whileTap: onClick ? { scale: 0.985 } : undefined,
  } : {}

  return (
    <CardComponent
      onClick={onClick}
      className={`
        bg-white dark:bg-[#18191c] border-2 border-slate-300 dark:border-slate-800 rounded-2xl p-5 
        text-slate-900 dark:text-slate-100 shadow-google-sm transition-all
        ${onClick ? 'cursor-pointer select-none' : ''} 
        ${className}
      `}
      {...motionProps}
      {...props}
    >
      {children}
    </CardComponent>
  )
}
