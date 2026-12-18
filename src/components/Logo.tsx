import React from 'react';

export function AgrinexLogo({ dark = false, size = 34 }: { dark?: boolean; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Institutional hexagonal shield */}
        <path
          d="M20 2.5L35 10.5V22.5C35 30.2 28.6 35.8 20 38C11.4 35.8 5 30.2 5 22.5V10.5L20 2.5Z"
          fill={dark ? '#F8F7F2' : '#0D2537'}
        />
        {/* Furrowed precision irrigation leaf */}
        <path
          d="M20 9.5C14.8 12.2 12 16.8 12 21.8C12 26.2 15.6 29.8 20 29.8C24.4 29.8 28 26.2 28 21.8C28 16.8 25.2 12.2 20 9.5Z"
          fill="#688B44"
        />
        {/* Central gold growth axis */}
        <path
          d="M20 12.5V28.5M20 18.5L24.5 15.5M20 22.5L15.5 19.5"
          stroke="#F2C94C"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`text-xl font-bold tracking-tight whitespace-nowrap ${
          dark ? 'text-[#F8F7F2]' : 'text-[#0D2537]'
        }`}
      >
        AGRINEX
      </span>
    </span>
  );
}
