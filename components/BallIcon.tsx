import React from 'react';
import { BALL_COLORS } from '../types';
import { getBallType } from '../constants';

interface BallIconProps {
  number: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
  className?: string;
}

const BallIcon: React.FC<BallIconProps> = ({ number, size = 'md', onClick, selected, disabled, className = '' }) => {
  const color = BALL_COLORS[number] || '#000';
  const type = getBallType(number);
  
  let sizeClasses = 'w-10 h-10 text-sm';
  if (size === 'sm') sizeClasses = 'w-6 h-6 text-[10px]';
  if (size === 'lg') sizeClasses = 'w-14 h-14 text-lg';
  if (size === 'xl') sizeClasses = 'w-20 h-20 text-2xl';

  const isStripe = type === 'stripe';
  const isCue = number === 0;

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        rounded-full flex items-center justify-center font-bold shadow-sm transition-transform relative overflow-hidden border-2
        ${sizeClasses}
        ${selected ? 'ring-4 ring-yellow-400 scale-110 z-10' : 'ring-1 ring-black/20'}
        ${disabled ? 'opacity-30 grayscale cursor-not-allowed' : 'hover:scale-105 active:scale-95 cursor-pointer'}
        ${className}
      `}
      style={{ backgroundColor: isStripe ? '#ffffff' : color, borderColor: selected ? '#facc15' : 'rgba(0,0,0,0.1)' }}
    >
      {/* Stripe Band */}
      {isStripe && (
        <div 
            className="absolute top-1/2 left-0 w-full -translate-y-1/2 h-2/3"
            style={{ backgroundColor: color }}
        />
      )}
      
      {/* Number Circle (Background for legibility) */}
      {!isCue && (
         <div className="bg-white rounded-full w-[60%] h-[60%] flex items-center justify-center shadow-inner z-10">
            <span className="text-black font-extrabold font-sans leading-none pb-[1px]">{number}</span>
         </div>
      )}
      
      {/* Cue Ball Dot */}
      {isCue && (
          <div className="w-2 h-2 bg-red-500 rounded-full opacity-0"></div>
      )}
    </button>
  );
};

export default BallIcon;