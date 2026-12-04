import React from 'react';
import type { LanguageId } from '../../types';

export type RobotMood = 'idle' | 'happy' | 'confused';

interface RobotProps {
  language: LanguageId;
  mood?: RobotMood;
  size?: number;
  className?: string;
}

export const RobotMascot: React.FC<RobotProps> = ({
  language,
  mood = 'idle',
  size = 96,
  className = '',
}) => {
  const animClass =
    mood === 'happy'
      ? 'animate-robot-hop'
      : mood === 'confused'
      ? 'animate-robot-tilt'
      : '';

  if (language === 'javascript') {
    // Sparky: Yellow smart-garden & cafe bot
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className={`${animClass} ${className}`}
        aria-label="Sparky Robot JavaScript"
      >
        {/* Antenna */}
        <line x1="50" y1="22" x2="50" y2="8" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
        <polygon points="46,12 53,4 50,11 56,11 48,20 51,12" fill="#FFB800" stroke="#1E293B" strokeWidth="1.8" />
        {/* Ears */}
        <rect x="12" y="38" width="8" height="16" rx="2" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
        <rect x="80" y="38" width="8" height="16" rx="2" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
        {/* Head */}
        <rect x="20" y="22" width="60" height="44" rx="5" fill="#FFB800" stroke="#1E293B" strokeWidth="2.5" />
        {/* Visor */}
        <rect x="27" y="30" width="46" height="22" rx="3" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
        {/* Eyes */}
        {mood === 'happy' ? (
          <>
            <path d="M35 42 Q40 35 45 42" fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M55 42 Q60 35 65 42" fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
          </>
        ) : mood === 'confused' ? (
          <>
            <circle cx="40" cy="40" r="4" fill="#1E293B" />
            <line x1="55" y1="38" x2="65" y2="42" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="40" cy="41" r="4" fill="#1E293B" />
            <circle cx="60" cy="41" r="4" fill="#1E293B" />
            <circle cx="41.5" cy="39.5" r="1.2" fill="#FFFFFF" />
            <circle cx="61.5" cy="39.5" r="1.2" fill="#FFFFFF" />
          </>
        )}
        {/* Mouth */}
        <rect x="42" y="56" width="16" height="4" rx="1" fill="#1E293B" />
        {/* Body */}
        <rect x="28" y="68" width="44" height="22" rx="4" fill="#FAF8F5" stroke="#1E293B" strokeWidth="2.5" />
        <circle cx="38" cy="79" r="4" fill="#22C55E" stroke="#1E293B" strokeWidth="1.8" />
        <line x1="48" y1="76" x2="64" y2="76" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
        <line x1="48" y1="82" x2="60" y2="82" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
        {/* Wheels / Feet */}
        <rect x="33" y="90" width="12" height="6" rx="2" fill="#1E293B" />
        <rect x="55" y="90" width="12" height="6" rx="2" fill="#1E293B" />
      </svg>
    );
  }

  if (language === 'python') {
    // Pip: Leaf-green greenhouse & weather analyst bot
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className={`${animClass} ${className}`}
        aria-label="Pip Robot Python"
      >
        {/* Twin Leaf Antennae */}
        <path d="M44 22 C40 10, 28 8, 28 16 C28 22, 40 22, 44 22 Z" fill="#22C55E" stroke="#1E293B" strokeWidth="2" />
        <path d="M56 22 C60 10, 72 8, 72 16 C72 22, 60 22, 56 22 Z" fill="#FFB800" stroke="#1E293B" strokeWidth="2" />
        {/* Head */}
        <rect x="22" y="22" width="56" height="44" rx="6" fill="#22C55E" stroke="#1E293B" strokeWidth="2.5" />
        {/* Magnifying Eyes */}
        <circle cx="39" cy="41" r="9" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.2" />
        <circle cx="61" cy="41" r="9" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.2" />
        {mood === 'happy' ? (
          <>
            <path d="M35 42 Q39 36 43 42" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M57 42 Q61 36 65 42" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="39" cy="41" r="3.5" fill="#1E293B" />
            <circle cx="61" cy="41" r="3.5" fill="#1E293B" />
          </>
        )}
        {/* Mouth */}
        {mood === 'confused' ? (
          <path d="M43 57 Q50 53 57 57" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        ) : (
          <path d="M43 55 Q50 61 57 55" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        )}
        {/* Body */}
        <rect x="27" y="68" width="46" height="22" rx="4" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
        {/* Gauge */}
        <circle cx="50" cy="79" r="7" fill="#F0F7FF" stroke="#1E293B" strokeWidth="2" />
        <line x1="50" y1="79" x2="54" y2="75" stroke="#F97316" strokeWidth="2" strokeLinecap="round" />
        <rect x="33" y="90" width="12" height="6" rx="2" fill="#1E293B" />
        <rect x="55" y="90" width="12" height="6" rx="2" fill="#1E293B" />
      </svg>
    );
  }

  if (language === 'sql') {
    // Query: Cobalt-blue archive detective bot
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className={`${animClass} ${className}`}
        aria-label="Query Robot SQL"
      >
        {/* Detective Cap / Folder Tab */}
        <path d="M28 22 L34 12 L54 12 L60 22 Z" fill="#FFB800" stroke="#1E293B" strokeWidth="2.2" />
        {/* Head */}
        <rect x="20" y="22" width="60" height="44" rx="4" fill="#2563EB" stroke="#1E293B" strokeWidth="2.5" />
        {/* Visor */}
        <rect x="26" y="29" width="48" height="23" rx="2" fill="#F0F7FF" stroke="#1E293B" strokeWidth="2" />
        {/* Monocle / Magnifier Eye */}
        <circle cx="40" cy="40" r="6.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
        <circle cx="40" cy="40" r="2.8" fill="#1E293B" />
        <circle cx="60" cy="40" r="3.5" fill="#1E293B" />
        {/* Mouth */}
        <line x1="42" y1="58" x2="58" y2="58" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        {/* Body */}
        <rect x="26" y="68" width="48" height="22" rx="4" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
        <rect x="34" y="74" width="32" height="10" rx="2" fill="#DBEAFE" stroke="#1E293B" strokeWidth="1.8" />
        <circle cx="50" cy="79" r="2" fill="#1E293B" />
        <rect x="33" y="90" width="12" height="6" rx="2" fill="#1E293B" />
        <rect x="55" y="90" width="12" height="6" rx="2" fill="#1E293B" />
      </svg>
    );
  }

  // Cog: Terracotta-orange precision clockwork C bot
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`${animClass} ${className}`}
      aria-label="Cog Robot C"
    >
      {/* Caliper Antennae */}
      <line x1="36" y1="22" x2="32" y2="10" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="32" cy="9" r="3" fill="#FFB800" stroke="#1E293B" strokeWidth="2" />
      <line x1="64" y1="22" x2="68" y2="10" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="68" cy="9" r="3" fill="#FFB800" stroke="#1E293B" strokeWidth="2" />
      {/* Head */}
      <rect x="19" y="22" width="62" height="44" rx="4" fill="#F97316" stroke="#1E293B" strokeWidth="2.5" />
      {/* Rivets */}
      <circle cx="25" cy="28" r="1.8" fill="#1E293B" />
      <circle cx="75" cy="28" r="1.8" fill="#1E293B" />
      {/* Dial Eyes */}
      <circle cx="39" cy="42" r="8" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
      <circle cx="61" cy="42" r="8" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
      <circle cx="39" cy="42" r="3" fill="#1E293B" />
      <circle cx="61" cy="42" r="3" fill="#1E293B" />
      {/* Mouth grille */}
      <rect x="38" y="55" width="24" height="6" rx="1" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.8" />
      <line x1="44" y1="55" x2="44" y2="61" stroke="#1E293B" strokeWidth="1.5" />
      <line x1="50" y1="55" x2="50" y2="61" stroke="#1E293B" strokeWidth="1.5" />
      <line x1="56" y1="55" x2="56" y2="61" stroke="#1E293B" strokeWidth="1.5" />
      {/* Body with Gear */}
      <rect x="27" y="68" width="46" height="22" rx="4" fill="#FAF8F5" stroke="#1E293B" strokeWidth="2.5" />
      <circle cx="50" cy="79" r="7" fill="#FFB800" stroke="#1E293B" strokeWidth="2" />
      <circle cx="50" cy="79" r="2.5" fill="#1E293B" />
      <rect x="33" y="90" width="12" height="6" rx="2" fill="#1E293B" />
      <rect x="55" y="90" width="12" height="6" rx="2" fill="#1E293B" />
    </svg>
  );
};
