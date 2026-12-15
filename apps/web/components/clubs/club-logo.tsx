import Image from "next/image";
import { Avatar } from "@/components/ui/avatar";
import { logoUrl } from "@/lib/clubs";
import { cn } from "cn";

interface ClubLogoProps {
  name: string;
  logoPath: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function ClubLogo({ name, logoPath, size = "md", className }: ClubLogoProps) {
  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-11 w-11",
    lg: "h-16 w-16",
  };

  const src = logoUrl(logoPath);

  return (
    <Avatar className={cn(sizeClasses[size], className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- URL dinamis dari API (http/storage); next/image butuh remotePatterns yang bisa berubah
        <img
          src={src}
          alt={`Logo ${name}`}
          className="h-full w-full object-cover"
        />
      ) : (
        <Image
          src="/default_club.jpg"
          alt={`Logo ${name}`}
          width={64}
          height={64}
          unoptimized
          className="h-full w-full object-cover"
        />
      )}
    </Avatar>
  );
}
