"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Heart, MessageSquare, Users, Home, X } from "lucide-react";
import MatchModal from "@/components/match-modal";

type View = "home" | "discover" | "matches";

interface Profile {
  id: number;
  name: string;
  age: number;
  bio: string;
  city: string;
  interests: string[];
  photo: string;
}

export default function RootPage() {
  const router = useRouter();
  const [view, setView] = useState<View>("home");
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [matchModal, setMatchModal] = useState<{ isOpen: boolean; match: Profile | null }>({
    isOpen: false,
    match: null,
  });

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
    } catch {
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
        setCurrentIndex((prev) => prev + 1);
      } catch {
        setError("Swipe request failed");
      }
    },
    [currentProfile]
  );

  const handleMatchClose = useCallback(() => {
    setMatchModal({ isOpen: false, match: null });
  }, []);

  const hasMore = currentIndex < profiles.length;

  return (
    <div className="min-h-screen bg-[#fff]">
      {/* Shared header */}
      <header className="top z-20">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            setView("home");
          }}
          className="wordmark"
        >
          coy<span className="dot" aria-hidden="true"></span>
        </a>
        <div className="flex items-center gap-2">
          {view === "home" && (
            <button
              onClick={() => {
                setView("discover");
                if (!isLoading) loadFeed();
              }}
              className="btn-full"
            >
              Start Swiping
            </button>
          )}
          {view !== "home" && (
            <button
              onClick={() => setView("home")}
              className="icon-btn"
              title="Home"
            >
              <Home size={20} />
            </button>
          )}
        </div>
      </header>

      {/* Home view */}
      {view === "home" && (
        <div className="sheet flex-1 flex flex-col items-center justify-center px-4 pt-20">
          <div className="text-center">
            <h1 className="h1 mb-4">Coy</h1>
            <p className="lede mb-8">
              Find out if your crush likes you back. If they don't, nobody ever knows.
            </p>
            <button
              onClick={() => {
                setView("discover");
                if (!isLoading) loadFeed();
              }}
              className="btn-full"
            >
              Start Swiping
            </button>
            <div className="mt-6 flex items-center justify-center gap-2">
              <button
                onClick={() => setView("matches")}
                className="btn-ghost"
              >
                Matches
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Discover view */}
      {view === "discover" && (
        <div className="sheet flex-1 px-4 pt-8">
          {isLoading && !error ? (
            <div className="flex flex-col items-center justify-center h-[500px]">
              <div className="w-12 h-12 bg-[#ff3d81] rounded-full animate-pulse mb-4" />
              <p className="fine font-medium">Loading...</p>
            </div>
          ) : (
            <>
              {error && (
                <div className="flex flex-col items-center justify-center h-[500px] text-center px-4">
                  <p className="text-[#d92d3a] font-semibold mb-2">{error}</p>
                  <button
                    onClick={loadFeed}
                    className="btn-full"
                  >
                    Try Again
                  </button>
                </div>
              )}

              {!error && hasMore && currentProfile && (
                <div className="flex flex-col items-center justify-center flex-1 pt-8">
                  <div
                    className="relative w-full max-w-md h-[700px] bg-white border-2 border-[#15121d] shadow-[3px_3px_0_#15121d] rounded-[20px] overflow-hidden"
                  >
                    {/* Swipe indicators */}
                    <div className="absolute top-8 left-4 z-10 flex justify-between w-full px-4 pointer-events-none opacity-0 transition-opacity duration-100">
                      <div className="text-4xl font-bold text-[#d92d3a]/90">X</div>
                      <div className="text-4xl font-bold text-[#0e8f48]/90">♡</div>
                    </div>

                    {/* Photo */}
                    <div className="h-[480px] relative overflow-hidden bg-[#f6f4fa]">
                      <img
                        src={currentProfile.photo}
                        alt={currentProfile.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute bottom-4 left-4 z-20 flex flex-col gap-1">
                        <span className="text-3xl font-extrabold text-[#15121d] drop-shadow-[1px_1px_0_rgba(255,255,255,0.8)]">
                          {currentProfile.name}
                        </span>
                        <span className="text-2xl font-bold text-[#15121d] drop-shadow-[1px_1px_0_rgba(255,255,255,0.8)]">
                          {currentProfile.age}
                        </span>
                      </div>
                    </div>

                    {/* Info */}
                    <div className="p-6 h-[220px] flex flex-col justify-between">
                      <div>
                        <p className="text-[#6d6979] text-sm font-bold tracking-wide uppercase mb-2">
                          {currentProfile.city}
                        </p>
                        <p className="text-xl font-semibold text-[#15121d] leading-tight mb-4">
                          {currentProfile.bio}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {currentProfile.interests.map((interest) => (
                            <span
                              key={interest}
                              className="px-3 py-1 bg-[#ffe4ef] text-[#d81e63] text-xs font-bold rounded-full border border-[#ff3d81]/30"
                            >
                              {interest}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex gap-4 mt-4">
                        <button
                          onClick={() => handleSwipe("pass")}
                          className="flex-1 py-4 bg-[#f6f4fa] border-2 border-[#15121d] rounded-full font-bold text-[#15121d] shadow-[3px_3px_0_#15121d] hover:bg-[#ece9f2] active:translate-[3px_3px] active:shadow-none transition-all"
                        >
                          <X size={18} className="mr-2" />
                          Pass
                        </button>
                        <button
                          onClick={() => handleSwipe("like")}
                          className="flex-1 py-4 bg-[#ff3d81] border-2 border-[#15121d] rounded-full font-bold text-white shadow-[3px_3px_0_#15121d] hover:bg-[#d81e63] active:translate-[3px_3px] active:shadow-none transition-all"
                        >
                          <Heart size={18} className="mr-2" />
                          Like
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {!error && !hasMore && (
                <div className="flex flex-col items-center justify-center h-[600px] text-center px-4">
                  <div className="w-20 h-20 bg-[#ffe4ef] rounded-full flex items-center justify-center mb-6">
                    <span className="text-2xl">✨</span>
                  </div>
                  <h2 className="h2 mb-2">No more profiles</h2>
                  <p className="fine mb-8">You&apos;ve seen everyone for now. Check back later!</p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setView("matches")}
                      className="flex-1 btn-full"
                    >
                      View Matches
                    </button>
                    <button
                      onClick={() => setView("home")}
                      className="flex-1 btn-ghost"
                    >
                      Home
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Matches view */}
      {view === "matches" && (
        <div className="sheet flex-1 px-4 pt-8">
          <div className="flex items-center justify-between mb-8">
            <button
              onClick={() => setView("home")}
              className="icon-btn"
              title="Back"
            >
              <ChevronLeft size={20} />
            </button>
            <h2 className="h2">Matches</h2>
            <div className="w-10" />
          </div>

          <div className="flex flex-col gap-4">
            {profiles.length === 0 && (
              <div className="empty flex flex-col items-center justify-center py-20">
                <div className="w-24 h-24 bg-[#ffe4ef] rounded-full flex items-center justify-center mb-6 mx-auto">
                  <span className="text-3xl">💘</span>
                </div>
                <h2 className="h2 mb-2">No matches yet</h2>
                <p className="fine mb-8 max-w-md">Swipe right on someone who&apos;s already liked you to create a match.</p>
                <button
                  onClick={() => setView("discover")}
                  className="btn-full"
                >
                  Start Swiping
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <MatchModal
        isOpen={matchModal.isOpen}
        onClose={handleMatchClose}
        match={
          matchModal.match ?? { id: 0, name: "", age: 0, photo: "" }
        }
      />
    </div>
  );
}
