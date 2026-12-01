import { useState } from 'react';
import { Shirt } from 'lucide-react';

interface GarmentImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function GarmentImage({ src, alt, className = '' }: GarmentImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EFECE5] text-[#78736D] p-2 text-center ${className}`}
      >
        <Shirt className="w-6 h-6 mb-1 opacity-60" strokeWidth={1.5} />
        <span className="text-[10px] leading-tight line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover bg-[#EFECE5] ${className}`}
    />
  );
}
