"use client";

import { useCallback } from "react";
import { useSwipe } from "@/components/use-swipe";
import Image from "next/image";

interface ProfileCardProps {
  profile: {
    id: number;
    name: string;
    age: number;
    bio: string;
    city: string;
    interests: string[];
    photo: string;
  };
  onLike: () => void;
  onPass: () => void;
}

export default function ProfileCard({ profile, onLike, onPass }: ProfileCardProps) {
  const { bind, direction, isDragging, reset } = useSwipe({
    onSwipeLeft: onPass,
    onSwipeRight: onLike,
    threshold: 100,
    maxRotate: 12,
  });

  const handleLike = useCallback(() => {
    reset();
    onLike();
  }, [reset, onLike]);

  const handlePass = useCallback(() => {
    reset();
    onPass();
  }, [reset, onPass]);

  return (
    <div
      {...bind}
      className="relative w-full max-w-md h-[700px] bg-white border-2 border-[#15121d] shadow-[3px_3px_0_#15121d] rounded-[20px] overflow-hidden cursor-grab active:cursor-grabbing"
    >
      {/* Swipe direction indicators */}
      {direction === "right" && (
        <div className="absolute top-8 left-8 text-[2.5rem] font-bold text-[#0e8f48]/90 z-10 pointer-events-none animate-pulse">✓</div>
      )}
      {direction === "left" && (
        <div className="absolute top-8 right-8 text-[2.5rem] font-bold text-[#d92d3a]/90 z-10 pointer-events-none animate-pulse">✕</div>
      )}

      {/* Photo */}
      <div className="h-[480px] relative overflow-hidden bg-[#f6f4fa]">
        <Image
          src={profile.photo}
          alt={profile.name}
          fill
          className="object-cover"
          sizes="100vw"
          placeholder="blur"
          blurDataURL="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23f6f4fa'/%3E%3C/svg%3E"
        />
        <div className="absolute bottom-4 left-4 z-20 flex flex-col gap-1">
          <span className="text-3xl font-extrabold text-[#15121d] drop-shadow-[1px_1px_0_rgba(255,255,255,0.8)]">
            {profile.name}
          </span>
          <span className="text-2xl font-bold text-[#15121d] drop-shadow-[1px_1px_0_rgba(255,255,255,0.8)]">
            {profile.age}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-6 h-[220px] flex flex-col justify-between">
        <div>
          <p className="text-[#6d6979] text-sm font-bold tracking-wide uppercase mb-2">{profile.city}</p>
          <p className="text-xl font-semibold text-[#15121d] leading-tight mb-4">{profile.bio}</p>
          <div className="flex flex-wrap gap-2">
            {profile.interests.map((interest) => (
              <span
                key={interest}
                className="px-3 py-1 bg-[#ffe4ef] text-[#d81e63] text-xs font-bold rounded-full border border-[#ff3d81]/30"
              >
                {interest}
              </span>
            ))}
          </div>
        </div>

        {/* Action buttons (desktop fallback) */}
        <div className="flex gap-4 mt-4">
          <button
            onClick={handlePass}
            className="flex-1 py-4 bg-[#f6f4fa] border-2 border-[#15121d] rounded-full font-bold text-[#15121d] shadow-[3px_3px_0_#15121d] hover:bg-[#ece9f2] active:translate-[3px_3px] active:shadow-none transition-all"
          >
            <span className="text-[#d92d3a]">Pass</span>
          </button>
          <button
            onClick={handleLike}
            className="flex-1 py-4 bg-[#ff3d81] border-2 border-[#15121d] rounded-full font-bold text-white shadow-[3px_3px_0_#15121d] hover:bg-[#d81e63] active:translate-[3px_3px] active:shadow-none transition-all"
          >
            <span>Like</span>
          </button>
        </div>
      </div>

      {/* Like/Pass floating hints on drag */}
      <div className={`absolute top-1/2 left-0 right-0 flex justify-between px-8 transform -translate-y-1/2 pointer-events-none transition-opacity duration-100 ${direction ? "opacity-100" : "opacity-0"}`}>
        <div className="text-4xl font-bold text-[#d92d3a]/90">PASS</div>
        <div className="text-4xl font-bold text-[#0e8f48]/90">LIKE</div>
      </div>
    </div>
  );
}
