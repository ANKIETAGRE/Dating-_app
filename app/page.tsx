"use client";

import { useCallback, useEffect, useState } from "react";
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

interface Crush {
  id: number;
  name: string;
  phone: string;
  photo: string;
  likedBack: boolean;
}

const DEMO_CRUSHES: Crush[] = [
  { id: 1, name: "qaz", phone: "+91 97622 47774", photo: "/images/profile-01.svg", likedBack: true },
  { id: 2, name: "Riya", phone: "+91 77269 29657", photo: "/images/profile-02.svg", likedBack: true },
];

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
    <div className="min-h-screen bg-[#fff] relative pb-[72px]">
      {/* Top header (only on home) */}
      {view === "home" && (
        <header className="top z-10">
          <a href="/" className="wordmark" onClick={(e) => e.preventDefault()}>
            coy<span className="dot" aria-hidden="true"></span>
          </a>
        </header>
      )}

      {/* HOME VIEW */}
      {view === "home" && (
        <div className="sheet flex-1 pt-20 px-4">
          {/* Steps panel */}
          <div className="panel">
            <h3>Find out if your crush likes you back<span className="dot" aria-hidden="true"></span></h3>
            <div className="steps">
              <div className="step">
                <div className="step-num">1</div>
                <div className="step-text">Add them</div>
              </div>
              <div className="step">
                <div className="step-num">2</div>
                <div className="step-text">We notify them anonymously</div>
              </div>
              <div className="step">
                <div className="step-num">3</div>
                <div className="step-text">They add you → Match</div>
              </div>
            </div>
            <a href="/" onClick={(e) => { e.preventDefault(); setView("discover"); if (!isLoading) loadFeed(); }} className="btn-primary">
              Add crushes
            </a>
          </div>

          {/* Your crushes */}
          <div className="section-title">
            <span>Your crushes</span>
            <span className="count-badge">2/3</span>
          </div>
          <div className="space-y-2">
            {DEMO_CRUSHES.map((crush) => (
              <div key={crush.id} className="crush-card">
                <div className="crush-avatar">{crush.name[0]}</div>
                <div className="crush-info">
                  <div className="crush-name">{crush.name}</div>
                  <div className="crush-phone">{crush.phone}</div>
                </div>
                <button className="crush-btn" title={crush.likedBack ? "Matched" : "Crush"}>
                  {crush.likedBack ? "♡" : "@"}
                </button>
              </div>
            ))}
            <div className="add-card">
              <div className="add-icon">+</div>
              <div className="add-info">
                <div className="add-title">Add a crush</div>
                <div className="add-sub">By phone number or email</div>
              </div>
            </div>
            <div className="add-card">
              <div className="add-icon" style={{ color: "#d81e63", background: "#ffe4ef" }}>+</div>
              <div className="add-info">
                <div className="add-title">Get more slots</div>
                <div className="add-sub">Add more people to your list</div>
              </div>
            </div>
          </div>

          {/* How Coy works */}
          <div className="feature-card">
            <div className="feature-img">
              <svg width="72" height="72" viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="72" height="72" rx="14" fill="#f6f4fa" stroke="#15121d" strokeWidth="2"/>
                <path d="M20 44 L32 32 L44 44" stroke="#ff3d81" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="20" cy="44" r="4" fill="#ff3d81"/>
                <circle cx="44" cy="44" r="4" fill="#ff3d81"/>
              </svg>
              <div className="feature-play">
                <div className="feature-play-icon">▶</div>
              </div>
            </div>
            <div className="feature-text">
              <h4>How Coy works</h4>
              <p>Follow one crush from add to match, in 6 quick taps.</p>
            </div>
          </div>

          {/* Get a slot free */}
          <div className="slot-card">
            <div className="slot-left">
              <div className="slot-icon">🎁</div>
              <div className="slot-info">
                <h4>Get a slot free</h4>
                <p>0 of 3 joined</p>
              </div>
            </div>
            <div className="slot-dots">
              <div className="slot-dot" />
              <div className="slot-dot" />
              <div className="slot-dot" />
            </div>
            <div className="slot-arrow">∨</div>
          </div>

          <div style={{ flex: 1 }} />
        </div>
      )}

      {/* DISCOVER VIEW */}
      {view === "discover" && (
        <div className="sheet flex-1 pt-8">
          <header className="top z-10 mb-8">
            <button onClick={() => setView("home")} className="icon-btn" title="Home">
              <Home size={20} />
            </button>
          </header>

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
                  <div className="discover-card">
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
          <header className="top z-10 mb-8">
            <button onClick={() => setView("home")} className="icon-btn" title="Back">
              <ChevronLeft size={20} />
            </button>
            <h2 className="text-[1.25rem] font-[750] leading-[1.25] tracking-[-0.01em]">Matches</h2>
            <div className="w-44" />
          </header>

          <div className="matches-list">
            {DEMO_CRUSHES.filter(c => c.likedBack).map((crush) => (
              <div key={crush.id} className="match-item">
                <div className="match-avatar">{crush.name[0]}</div>
                <div className="match-info">
                  <div className="match-name">{crush.name}</div>
                  <div className="match-age">{crush.phone}</div>
                </div>
                <div className="match-badge">Match</div>
              </div>
            ))}
            {DEMO_CRUSHES.filter(c => c.likedBack).length === 0 && (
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

      {/* BOTTOM NAV */}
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
