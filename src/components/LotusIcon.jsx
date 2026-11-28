import React from 'react';

/**
 * Clean Sacred Lotus SVG Icon (Cross-OS safe — fixes missing Unicode 14.0 lotus emoji on Windows 10)
 */
export default function LotusIcon({ size = 18, color = 'currentColor', style }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}
    >
      {/* Center tall petal */}
      <path
        d="M12 3.5C10.1 6.4 9.5 9.8 10.6 13.6C11.1 15.2 11.7 16.4 12 17C12.3 16.4 12.9 15.2 13.4 13.6C14.5 9.8 13.9 6.4 12 3.5Z"
        fill={color}
      />
      {/* Inner left & right petals */}
      <path
        d="M7.2 6.6C6.4 9.7 7.1 13.2 9.4 15.8C10.1 16.6 10.9 17.2 11.5 17.5C10.4 14.4 9.5 11.1 8.8 8.3C8.5 7.4 7.9 6.9 7.2 6.6Z"
        fill={color}
        fillOpacity="0.88"
      />
      <path
        d="M16.8 6.6C16.1 6.9 15.5 7.4 15.2 8.3C14.5 11.1 13.6 14.4 12.5 17.5C13.1 17.2 13.9 16.6 14.6 15.8C16.9 13.2 17.6 9.7 16.8 6.6Z"
        fill={color}
        fillOpacity="0.88"
      />
      {/* Outer left & right petals */}
      <path
        d="M3.2 11.6C4 14.7 6.5 17.3 9.9 18.1C8.3 16.3 7.1 14.1 6.3 11.9C5.9 11.1 4.4 11.1 3.2 11.6Z"
        fill={color}
        fillOpacity="0.72"
      />
      <path
        d="M20.8 11.6C19.6 11.1 18.1 11.1 17.7 11.9C16.9 14.1 15.7 16.3 14.1 18.1C17.5 17.3 20 14.7 20.8 11.6Z"
        fill={color}
        fillOpacity="0.72"
      />
      {/* Base cradle curve */}
      <path
        d="M6.2 19.2C8.1 20.2 10 20.6 12 20.6C14 20.6 15.9 20.2 17.8 19.2"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

