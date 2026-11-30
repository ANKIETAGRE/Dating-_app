"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import ProfileCard from "@/components/profile-card";
import MatchModal from "@/components/match-modal";

interface Profile {
  id: number;
  name: string;
  age: number;
  bio: string;
  city: string;
  interests: string[];
  photo: string;
}

export default function DiscoverPage() {
  const router = useRouter();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [matchModal, setMatchModal] = useState<{ isOpen: boolean; match: Profile | null }>({
    isOpen: false,
    match: null,
  });
  const [error, setError] = useState<string | null>(null);

  const loadFeed = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/feed", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setProfiles(data.profiles || []);
        setCurrentIndex(0);
      } else {
        setError(data.error || "Failed to load feed");
      }
    } catch (err) {
      setError("Failed to connect to server");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  const currentProfile = profiles[currentIndex];

  const handleSwipe = useCallback(
    async (action: "like" | "pass") => {
      if (!currentProfile) return;

      try {
        const res = await fetch("/api/swipe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ profileId: currentProfile.id, action }),
        });
        const data = await res.json();

        if (!data.success) {
          setError(data.error || "Swipe failed");
          return;
        }

        if (data.isMatch) {
          setMatchModal({ isOpen: true, match: currentProfile });
        }

        // Move to next profile
        setCurrentIndex((prev) => {
          const next = prev + 1;
          if (next >= profiles.length) {
            return next; // Will show empty state
          }
          return next;
        });
      } catch (err) {
        setError("Swipe request failed");
      }
    },
    [currentProfile, profiles.length]
  );

  const handleMatchClose = useCallback(() => {
    setMatchModal({ isOpen: false, match: null });
    // After closing match modal, move to next profile if there are more
    setCurrentIndex((prev) => {
      const next = prev + 1;
      return next;
    });
  }, []);

  const hasMore = currentIndex < profiles.length;

  return (
    <div className="min-h-screen bg-white pb-24">
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-[#ece9f2]">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="text-2xl font-extrabold text-[#15121d] tracking-tight">coy</div>
          <div className="text-sm font-bold text-[#6d6979] uppercase tracking-wider">
            Discover
          </div>
        </div>
      </header>

      {isLoading && !error ? (
        <div className="flex flex-col items-center justify-center h-[500px]">
          <div className="w-12 h-12 bg-[#ff3d81] rounded-full animate-pulse mb-4" />
          <p className="text-[#6d6979] font-medium">Loading...</p>
        </div>
      ) : (
        <>
          {error && (
            <div className="flex flex-col items-center justify-center h-[500px] text-center px-4">
              <p className="text-[#d92d3a] font-semibold mb-2">{error}</p>
              <button
                onClick={loadFeed}
                className="px-6 py-2 bg-[#15121d] text-white font-bold rounded-full shadow-[3px_3px_0_#15121d]"
              >
                Try Again
              </button>
            </div>
          )}

          {!error && hasMore && currentProfile && (
            <div className="flex flex-col items-center justify-center flex-1 px-4 pt-8">
              <ProfileCard
                profile={currentProfile}
                onLike={() => handleSwipe("like")}
                onPass={() => handleSwipe("pass")}
              />
            </div>
          )}

          {!error && !hasMore && (
            <div className="flex flex-col items-center justify-center h-[600px] text-center px-4">
              <div className="w-20 h-20 bg-[#ffe4ef] rounded-full flex items-center justify-center mb-6">
                <span className="text-2xl">✨</span>
              </div>
              <h2 className="text-2xl font-extrabold text-[#15121d] mb-2">No more profiles</h2>
              <p className="text-[#6d6979] mb-8">
                You&apos;ve seen everyone for now. Check back later!
              </p>
              <button
                onClick={() => router.push("/matches")}
                className="px-8 py-4 bg-[#15121d] text-white font-bold rounded-full shadow-[3px_3px_0_#15121d] hover:bg-[#d81e63] hover:shadow-[3px_3px_0_#d81e63] transition-all"
              >
                View Matches
              </button>
            </div>
          )}
        </>
      )}

      <MatchModal
        isOpen={matchModal.isOpen}
        onClose={handleMatchClose}
        match={
          matchModal.match ?? {
            id: 0,
            name: "",
            age: 0,
            photo: "",
          }
        }
      />
    </div>
  );
}
