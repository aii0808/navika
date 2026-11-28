import React from 'react'
import { motion } from 'framer-motion'

export const PageWrapper = ({ children, className = '' }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className={`relative min-h-[calc(100vh-65px)] p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto ${className}`}
    >
      {/* Background Animated Ambient Mesh Gradient Orbs */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div 
          className="absolute -top-[20%] -left-[10%] w-[50vw] h-[50vw] rounded-full blur-[140px] opacity-20 dark:opacity-25 transition-all duration-700"
          style={{ background: 'var(--brand-primary)' }}
        />
        <div 
          className="absolute -bottom-[20%] -right-[10%] w-[55vw] h-[55vw] rounded-full blur-[160px] opacity-15 dark:opacity-20 transition-all duration-700"
          style={{ background: 'var(--brand-accent)' }}
        />
        <div 
          className="absolute top-[35%] right-[20%] w-[35vw] h-[35vw] rounded-full blur-[130px] opacity-10 dark:opacity-15"
          style={{ background: 'rgba(99, 102, 241, 0.4)' }}
        />
      </div>

      {children}
    </motion.div>
  )
}
