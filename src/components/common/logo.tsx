import React from "react";
import Link from "next/link";
import Image from "next/image";

interface LogoProps {
  className?: string;
}

export function Logo({ className = "" }: LogoProps) {
  return (
    <Link href="/" className={`inline-flex items-center gap-3 group shrink-0 ${className}`}>
      {/* 32x32 Premium Logo Asset */}
      <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-xl group-hover:scale-105 transition-transform duration-300 shadow-sm">
        <Image
          src="/images/logo.svg"
          alt="VenueVault Logo"
          width={32}
          height={32}
          className="object-contain h-8 w-8"
          priority
        />
      </div>

      {/* Brand Name */}
      <span className="font-bold text-xl tracking-tight text-[#111111] select-none">
        Venue<span className="text-[#C89B3C]">Vault</span>
      </span>
    </Link>
  );
}
