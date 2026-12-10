import { Avatar } from '@/components/ui/avatar';
import { User } from 'lucide-react';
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

  const iconSizes = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
  };

  // Get initials from name
  const initials = name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <Avatar className={cn(sizeClasses[size], className)}>
      {photoPath ? (
        <img
          src={photoPath}
          alt={name}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-surface-elevated text-muted-foreground">
          {initials || <User className={iconSizes[size]} />}
        </div>
      )}
    </Avatar>
  );
}
