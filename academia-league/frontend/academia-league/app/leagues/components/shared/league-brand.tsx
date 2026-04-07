'use client'

import Link from 'next/link'

interface LeagueBrandProps {
  href?: string
  showTagline?: boolean
}

export function LeagueBrand({
  href = '/leagues',
  showTagline = true,
}: LeagueBrandProps) {
  const content = (
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/60 bg-white shadow-sm">
        <svg
          aria-hidden="true"
          className="h-7 w-7"
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M24 4 8 11.5v10.2c0 10.4 6.8 19.9 16 22.3 9.2-2.4 16-11.9 16-22.3V11.5L24 4Z"
            fill="url(#league-shield)"
          />
          <path
            d="M16.5 24.5h15M24 16.5v16"
            stroke="white"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <defs>
            <linearGradient
              id="league-shield"
              x1="10"
              y1="8"
              x2="40"
              y2="40"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#0EA5E9" />
              <stop offset="1" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <div>
        <p className="text-sm font-semibold tracking-[0.24em] text-sky-700 uppercase">
          Academia League
        </p>
        {showTagline ? (
          <p className="text-xs text-slate-500">
            Competitive leagues, independent from the core app shell.
          </p>
        ) : null}
      </div>
    </div>
  )

  return href ? (
    <Link href={href} className="transition-opacity hover:opacity-90">
      {content}
    </Link>
  ) : (
    content
  )
}

