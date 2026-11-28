import React from 'react'

export const NavikaLogo = ({ size = 'md', showText = true, className = '' }) => {
  const sizeMap = {
    sm: { icon: 'w-7 h-7', text: 'text-base', sub: 'text-[9px]' },
    md: { icon: 'w-9 h-9', text: 'text-lg', sub: 'text-[10px]' },
    lg: { icon: 'w-12 h-12', text: 'text-2xl', sub: 'text-xs' },
    xl: { icon: 'w-16 h-16', text: 'text-3xl', sub: 'text-sm' },
  }

  const currentSize = sizeMap[size] || sizeMap.md

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {/* Iconic Logo: Unsur Map (Navigasi / Pin Peta) + Unsur Duit (Koin Emas / Niaga) */}
      <div className={`relative ${currentSize.icon} flex items-center justify-center flex-shrink-0`}>
        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-md"
        >
          <defs>
            {/* Primary Brand Gradient */}
            <linearGradient id="navikaBrandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--brand-accent)" />
              <stop offset="100%" stopColor="var(--brand-primary)" />
            </linearGradient>

            {/* Gold Coin Gradient (Unsur Duit) */}
            <linearGradient id="navikaGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="40%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>

            {/* Shimmer */}
            <linearGradient id="navikaShine" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* 1. Base Squircle Shape */}
          <rect
            x="4"
            y="4"
            width="92"
            height="92"
            rx="26"
            fill="url(#navikaBrandGrad)"
          />
          <rect
            x="4"
            y="4"
            width="92"
            height="92"
            rx="26"
            fill="url(#navikaShine)"
          />
          <rect
            x="4.5"
            y="4.5"
            width="91"
            height="91"
            rx="25.5"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="1.5"
          />

          {/* 2. Unsur MAP (Garis Lipatan Peta & Koordinat Rute Navigasi) */}
          <path
            d="M18 68L36 74L64 66L82 72V34L64 28L36 36L18 30V68Z"
            fill="rgba(255,255,255,0.08)"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* 3. Unsur DUIT (Koin Emas Niaga & Lingkaran Finansial) */}
          <circle
            cx="66"
            cy="36"
            r="16"
            fill="url(#navikaGoldGrad)"
            stroke="#ffffff"
            strokeWidth="2"
          />
          <circle
            cx="66"
            cy="36"
            r="12"
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="1"
            strokeDasharray="2 2"
          />
          {/* Simbol Koin / Uang Rupiah (Rp) */}
          <text
            x="66"
            y="36.5"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#ffffff"
            fontSize="10.5"
            fontWeight="900"
            fontFamily="Outfit, sans-serif"
            letterSpacing="-0.5"
          >
            Rp
          </text>

          {/* 4. Monogram "N" Rute Jalan Tol / Navigasi Niaga */}
          <path
            d="M26 70V30L48 58V30"
            stroke="#ffffff"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M48 70V44L68 70"
            stroke="#ffffff"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* 5. Unsur MAP PIN (Ikon Pin Lokasi Navigasi di Kiri Atas) */}
          <g transform="translate(18, 16)">
            <path
              d="M10 0C5.58 0 2 3.58 2 8C2 13.5 10 20 10 20C10 20 18 13.5 18 8C18 3.58 14.42 0 10 0Z"
              fill="#ef4444"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <circle cx="10" cy="8" r="3" fill="#ffffff" />
          </g>
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className={`font-extrabold tracking-tight text-slate-900 dark:text-white ${currentSize.text} leading-none`}>
              NAVIKA
            </span>
          </div>
          <span className={`font-bold tracking-wider uppercase text-brand-700 dark:text-brand-400 ${currentSize.sub} leading-tight mt-0.5`}>
            Navigasi • Niaga • Karya
          </span>
        </div>
      )}
    </div>
  )
}
