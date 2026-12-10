import { useEffect, useState } from 'react';
import { User as UserIcon } from 'lucide-react';

interface AvatarProps {
  src?: string;
  alt: string;
  size?: 'sm' | 'md' | 'lg';
  isOnline?: boolean;
}

const SIZE_CLASSES = {
  sm: 'h-9 w-9 rounded-xl',
  md: 'h-12 w-12 rounded-2xl',
  lg: 'h-16 w-16 rounded-2xl',
};

export function Avatar({ src, alt, size = 'md', isOnline }: AvatarProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const showImage = Boolean(src && src.trim() && !imgError);

  return (
    <div className="relative shrink-0">
      {showImage ? (
        <img
          src={src}
          alt={alt}
          onError={() => setImgError(true)}
          className={`${SIZE_CLASSES[size]} object-cover ring-1 ring-slate-700`}
        />
      ) : (
        <div
          className={`${SIZE_CLASSES[size]} flex items-center justify-center bg-gradient-to-br from-violet-500 to-pink-500 text-white`}
        >
          <UserIcon className={size === 'lg' ? 'h-7 w-7' : 'h-5 w-5'} />
        </div>
      )}
      {isOnline !== undefined && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-slate-900 ${
            isOnline ? 'bg-emerald-400' : 'bg-slate-500'
          }`}
        />
      )}
    </div>
  );
}
