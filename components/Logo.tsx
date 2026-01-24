
import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

const Logo: React.FC<LogoProps> = ({ className = "", size = 32 }) => {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Left Link Loop */}
      <path 
        d="M40 35H35C26.7157 35 20 41.7157 20 50C20 58.2843 26.7157 65 35 65H40" 
        stroke="currentColor" 
        strokeWidth="8" 
        strokeLinecap="round"
        className="text-indigo-600"
      />
      {/* Right Link Loop */}
      <path 
        d="M60 35H65C73.2843 35 80 41.7157 80 50C80 58.2843 73.2843 65 65 65H60" 
        stroke="currentColor" 
        strokeWidth="8" 
        strokeLinecap="round"
        className="text-indigo-600"
      />
      {/* Connecting Bar */}
      <path 
        d="M38 50H62" 
        stroke="currentColor" 
        strokeWidth="8" 
        strokeLinecap="round"
        className="text-indigo-600"
      />
      
      {/* Cleaning Sparkle (Sanitization Indicator) */}
      <path 
        d="M75 25L77 30L82 32L77 34L75 39L73 34L68 32L73 30L75 25Z" 
        fill="#10B981" 
      />
      <path 
        d="M25 70L26.5 74L30.5 75.5L26.5 77L25 81L23.5 77L19.5 75.5L23.5 74L25 70Z" 
        fill="#10B981" 
        className="animate-pulse"
      />
    </svg>
  );
};

export default Logo;
