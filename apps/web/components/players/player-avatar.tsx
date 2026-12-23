import Image from 'next/image';
import { Avatar } from '@/components/ui/avatar';
import { photoUrl } from '@/lib/types/player';
import { cn } from 'cn';

interface PlayerAvatarProps {
  name: string;
  photoPath?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function PlayerAvatar({ name, photoPath, size = 'md', className }: PlayerAvatarProps) {
  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
  };

  const src = photoUrl(photoPath);

  return (
    <Avatar className={cn(sizeClasses[size], 'bg-white', className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- photoUrl bisa berupa data: (base64) — next/image tidak mendukung data:/URL dinamis
        <img
          src={src}
          alt={name}
          draggable={false}
          className="h-full w-full object-cover"
        />
      ) : (
        <Image
          src="/default_player.png"
          alt={name}
          width={48}
          height={48}
          unoptimized
          draggable={false}
          className="h-full w-full object-cover"
        />
      )}
    </Avatar>
  );
}
