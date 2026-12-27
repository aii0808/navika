import React, { useRef, useState } from 'react'

// Kartu Emboss 4D dengan efek sorot kursor lembut tanpa mengubah bentuk kartu
export const GlassCard = ({
  children,
  className = '',
  hoverEffect = false,
  onClick,
  ...props
}) => {
  const cardRef = useRef(null)
  const [cursor, setCursor] = useState({ x: 0, y: 0, active: false })

  const handleMouseMove = (e) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    setCursor({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true
    })
  }

  const handleMouseLeave = () => {
    setCursor((prev) => ({ ...prev, active: false }))
  }

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`
        relative overflow-hidden emboss-4d rounded-2xl p-5
        text-slate-900 dark:text-slate-100
        ${hoverEffect || onClick ? 'card-hover-interactive' : ''}
        ${onClick ? 'cursor-pointer select-none' : ''}
        ${className}
      `}
      {...props}
    >
      {/* Sorot cahaya mengikuti kursor tanpa mengubah geometri kartu */}
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
        style={{
          opacity: cursor.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${cursor.x}px ${cursor.y}px, color-mix(in srgb, var(--brand-400) 16%, rgba(255,255,255,0.08)), transparent 70%)`
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  )
}
