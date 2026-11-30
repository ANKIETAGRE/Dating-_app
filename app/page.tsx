"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, Heart, Users, Home, X } from "lucide-react";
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

const SWIPE_THRESHOLD = 100;
const EXIT_ANIMATION_MS = 300;

export default function RootPage() {
  const [view, setView] = useState<View>("home");
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [matchModal, setMatchModal] = useState<{ isOpen: boolean; match: Profile | null }>({
    isOpen: false,
    match: null,
  });
  const [matches, setMatches] = useState<Profile[]>([]);
  const [matchesLoading, setMatchesLoading] = useState(false);

  // Drag gesture state
  const [dragX, setDragX] = useState(0);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [exitDirection, setExitDirection] = useState<"left" | "right" | null>(null);
  const [isExiting, setIsExiting] = useState(false);
  const startX = useRef(0);
  const startY = useRef(0);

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

  const loadMatches = useCallback(async () => {
    setMatchesLoading(true);
    try {
      const res = await fetch("/api/matches", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setMatches(data.matches || []);
      } else {
        setError(data.error || "Failed to load matches");
      }
    } catch {
      setError("Failed to connect to server");
    } finally {
      setMatchesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (view === "matches") {
      loadMatches();
    }
  }, [view, loadMatches]);

  // Reset drag state when moving to a new profile
  useEffect(() => {
    setDragX(0);
    setDragY(0);
    setIsDragging(false);
    setExitDirection(null);
    setIsExiting(false);
  }, [currentIndex]);

  const currentProfile = profiles[currentIndex];
  const hasMore = currentIndex < profiles.length;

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

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (!currentProfile || isExiting) return;
    startX.current = e.touches[0].clientX;
    startY.current = e.touches[0].clientY;
    setIsDragging(true);
    setExitDirection(null);
  }, [currentProfile, isExiting]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging || isExiting || !currentProfile) return;
    const x = e.touches[0].clientX - startX.current;
    const y = e.touches[0].clientY - startY.current;
    setDragX(x);
    setDragY(y);
  }, [isDragging, isExiting, currentProfile]);

  const handleTouchEnd = useCallback(async () => {
    if (!isDragging || !currentProfile) return;
    const action = dragX > SWIPE_THRESHOLD ? "like" : dragX < -SWIPE_THRESHOLD ? "pass" : null;

    if (action) {
      setExitDirection(dragX > 0 ? "right" : "left");
      setIsExiting(true);
      await new Promise((resolve) => setTimeout(resolve, EXIT_ANIMATION_MS));
      await handleSwipe(action);
    }

    setDragX(0);
    setDragY(0);
    setIsDragging(false);
    setExitDirection(null);
    setIsExiting(false);
  }, [isDragging, currentProfile, dragX, handleSwipe]);

  const cardTransform = () => {
    if (isExiting) {
      const tx = exitDirection === "right" ? 700 : -700;
      const rot = exitDirection === "right" ? 25 : -25;
      return `translate3d(${tx}px, 0, 0) rotate(${rot}deg)`;
    }
    if (isDragging) {
      return `translate3d(${dragX}px, ${dragY}px, 0) rotate(${dragX / 15}deg)`;
    }
    return "translate3d(0, 0, 0) rotate(0deg)";
  };

  const cardTransition = isDragging ? "none" : "transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)";
  const cardOpacity = isExiting ? 0 : Math.max(0.55, 1 - Math.abs(dragX) / 400);
  const cardScale = isExiting ? 0.85 : 1 - Math.abs(dragX) / 1200;

  return (
    <div className="min-h-screen bg-[#fff] relative pb-[72px]">
      {/* DISCOVER VIEW top header */}
      {view === "discover" && (
        <header className="top mb-8">
          <button onClick={() => setView("home")} className="icon-btn" title="Home">
            <Home size={20} />
          </button>
        </header>
      )}

      {/* HOME VIEW - blank with CTA */}
      {view === "home" && (
        <div className="sheet flex-1 pt-24 px-4 flex flex-col items-center justify-center text-center">
          <a href="/" className="wordmark mb-12" onClick={(e) => e.preventDefault()}>
            coy<span className="dot" aria-hidden="true"></span>
          </a>
          <p className="text-xl font-medium text-[#15121d] mb-8">
            Find out if your crush likes you back.
          </p>
          <button
            onClick={() => { setView("discover"); if (!isLoading) loadFeed(); }}
            className="btn-primary"
          >
            Start Swiping
          </button>
        </div>
      )}

      {/* DISCOVER VIEW */}
      {view === "discover" && (
        <div className="sheet flex-1 pt-8">
          {isLoading && !error ? (
            <div className="flex flex-col items-center justify-center h-[500px]">
              <div className="w-12 h-12 bg-[#ff3d81] rounded-full animate-pulse mb-4" />
              <p className="fine font-medium">Loading...</p>
            </div>
          ) : (
            <>
              {error && (
                <div className="empty-view">
                  <div className="empty-icon">⚠</div>
                  <div className="empty-title">Error</div>
                  <p className="empty-sub">{error}</p>
                  <button onClick={loadFeed} className="btn-primary">Try Again</button>
                </div>
              )}

              {!error && hasMore && currentProfile && (
                <div className="discover-wrap">
                  <div
                    className="discover-card"
                    style={{
                      touchAction: "none",
                      transform: cardTransform(),
                      transition: cardTransition,
                      opacity: cardOpacity,
                      transformOrigin: "center",
                    }}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                  >
                    <div className="discover-photo">
                      <img src={currentProfile.photo} alt={currentProfile.name} loading="lazy" />
                    </div>
                    <div className="discover-info">
                      <div>
                        <div className="discover-name">{currentProfile.name}</div>
                        <div className="discover-city">{currentProfile.city}</div>
                        <div className="discover-bio">{currentProfile.bio}</div>
                        <div className="discover-interests">
                          {currentProfile.interests.map((interest) => (
                            <span key={interest} className="discover-interest">{interest}</span>
                          ))}
                        </div>
                      </div>
                      <div className="discover-actions">
                        <button onClick={() => handleSwipe("pass")} className="discover-btn btn-pass">
                          <X size={20} /> Pass
                        </button>
                        <button onClick={() => handleSwipe("like")} className="discover-btn btn-like">
                          <Heart size={20} /> Like
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {!error && !hasMore && (
                <div className="empty-view">
                  <div className="empty-icon">✨</div>
                  <div className="empty-title">No more profiles</div>
                  <p className="empty-sub">You&apos;ve seen everyone for now. Check back later!</p>
                  <div className="flex gap-8">
                    <button onClick={() => setView("matches")} className="btn-primary">View Matches</button>
                    <button onClick={() => setView("home")} className="btn-primary" style={{ background: "#fff", color: "var(--text)", borderColor: "var(--text)" }}>Home</button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* MATCHES VIEW */}
      {view === "matches" && (
        <div className="sheet flex-1 pt-8">
          <header className="top mb-8">
            <button onClick={() => setView("home")} className="icon-btn" title="Back">
              <ChevronLeft size={20} />
            </button>
            <h2 className="text-[1.25rem] font-[750] leading-[1.25] tracking-[-0.01em]">Matches</h2>
            <div className="w-44" />
          </header>

          <div className="matches-list">
            {matchesLoading && (
              <div className="flex flex-col items-center justify-center h-[400px]">
                <div className="w-12 h-12 bg-[#ff3d81] rounded-full animate-pulse mb-4" />
                <p className="fine font-medium">Loading matches...</p>
              </div>
            )}
            {!matchesLoading && matches.length > 0 && (
              <>
                {matches.map((match) => (
                  <div key={match.id} className="match-item">
                    <div className="match-avatar">{match.name[0]}</div>
                    <div className="match-info">
                      <div className="match-name">{match.name}</div>
                      <div className="match-age">{match.city}</div>
                    </div>
                    <div className="match-badge">Match</div>
                  </div>
                ))}
              </>
            )}
            {!matchesLoading && matches.length === 0 && (
              <div className="empty-view">
                <div className="empty-icon">💘</div>
                <div className="empty-title">No matches yet</div>
                <p className="empty-sub">Swipe right on someone who&apos;s already liked you to create a match.</p>
                <button onClick={() => setView("discover")} className="btn-primary">Start Swiping</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* BOTTOM NAV - separate tab bar */}
      <nav className="bottom-nav">
        <button
          onClick={() => setView("home")}
          className={`nav-item ${view === "home" ? "active" : ""}`}
        >
          <Home size={22} />
          <span>Home</span>
        </button>
        <button
          onClick={() => setView("discover")}
          className={`nav-item ${view === "discover" ? "active" : ""}`}
        >
          <Heart size={22} />
          <span>Discover</span>
        </button>
        <button
          onClick={() => setView("matches")}
          className={`nav-item ${view === "matches" ? "active" : ""}`}
        >
          <Users size={22} />
          <span>Matches</span>
        </button>
      </nav>

      <MatchModal
        isOpen={matchModal.isOpen}
        onClose={handleMatchClose}
        match={matchModal.match ?? { id: 0, name: "", age: 0, photo: "" }}
      />
    </div>
  );
}
