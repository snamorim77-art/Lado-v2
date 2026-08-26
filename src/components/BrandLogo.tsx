import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSlogan?: boolean;
  className?: string;
  iconOnly?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showSlogan = false,
  className = '',
  iconOnly = false,
}) => {
  const iconSizes = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-20 h-20',
  };

  const textSizes = {
    sm: 'text-lg font-bold tracking-tight',
    md: 'text-2xl font-extrabold tracking-tight',
    lg: 'text-3xl font-extrabold tracking-tight',
    xl: 'text-5xl font-extrabold tracking-tight',
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Lado Emblem / Icon mark */}
      <svg
        viewBox="0 0 100 100"
        className={`${iconSizes[size]} text-[#0b1c30] shrink-0 fill-current`}
        aria-hidden="true"
      >
        {/* Left 'L' shape with soft organic curve */}
        <path d="M 22 18 C 12 18 6 24 6 34 L 6 66 C 6 82 18 94 34 94 L 46 94 C 56 94 62 88 62 78 C 62 68 56 62 46 62 L 36 62 C 30 62 26 58 26 52 L 26 34 C 26 24 22 18 22 18 Z" />
        {/* Complementary right interlocking soft shape */}
        <path d="M 44 6 C 34 6 28 12 28 22 C 28 32 34 38 44 38 L 54 38 C 60 38 64 42 64 48 L 64 66 C 64 76 68 82 68 82 C 78 82 84 76 84 66 L 84 34 C 84 18 72 6 56 6 L 44 6 Z" />
      </svg>

      {!iconOnly && (
        <div className="flex flex-col justify-center">
          <span className={`${textSizes[size]} text-[#0b1c30] font-sans leading-none font-bold`}>
            Lado
          </span>
          {showSlogan && (
            <div className="mt-2 text-xs sm:text-sm text-[#45464d] font-medium leading-snug">
              <p>Seu negócio tem você.</p>
              <p className="font-semibold text-[#0b1c30]">Você tem o lado.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
