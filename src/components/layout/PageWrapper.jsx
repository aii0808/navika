import React from 'react'
import { motion } from 'framer-motion'

export const PageWrapper = ({ children, className = '' }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className={`relative min-h-[calc(100vh-64px)] w-full px-4 sm:px-6 lg:px-8 py-5 sm:py-6 ${className}`}
    >
      {/* Ambient gradient halus di latar belakang */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div
          className="absolute -top-[20%] -left-[10%] w-[50vw] h-[50vw] rounded-full blur-[140px] opacity-15 dark:opacity-20 transition-all duration-700"
          style={{ background: 'var(--brand-primary)' }}
        />
        <div
          className="absolute -bottom-[20%] -right-[10%] w-[55vw] h-[55vw] rounded-full blur-[160px] opacity-10 dark:opacity-15 transition-all duration-700"
          style={{ background: 'var(--brand-accent)' }}
        />
      </div>

      {children}
    </motion.div>
  )
}
