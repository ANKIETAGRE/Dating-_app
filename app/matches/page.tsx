"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Match {
  id: number;
  name: string;
  age: number;
  bio: string;
  city: string;
  interests: string[];
  photo: string;
  matchedAt: string;
}

export default function MatchesPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/matches", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setMatches(data.matches || []);
        } else {
          setError(data.error || "Failed to load matches");
        }
      })
      .catch(() => setError("Failed to connect to server"))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-white pb-24">
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-[#ece9f2]">
        <div className="flex items-center justify-between px-6 py-4">
          <button
            onClick={() => window.history.back()}
            className="w-10 h-10 rounded-full bg-[#f6f4fa] flex items-center justify-center text-[#15121d] font-bold shadow-[3px_3px_0_#15121d] hover:bg-[#ece9f2] active:translate-[3px_3px] active:shadow-none transition-all"
          >
            ←
          </button>
          <div className="text-2xl font-extrabold text-[#15121d] tracking-tight">Matches</div>
          <div className="w-10 h-10" />
        </div>
      </header>

      {isLoading && !error ? (
        <div className="flex flex-col items-center justify-center h-[500px]">
          <div className="w-12 h-12 bg-[#ff3d81] rounded-full animate-pulse mb-4" />
          <p className="text-[#6d6979] font-medium">Loading...</p>
        </div>
      ) : (
        <div className="px-6">
          {error && (
            <div className="flex flex-col items-center justify-center h-[500px] text-center">
              <p className="text-[#d92d3a] font-semibold mb-2">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-2 bg-[#15121d] text-white font-bold rounded-full shadow-[3px_3px_0_#15121d]"
              >
                Try Again
              </button>
            </div>
          )}

          {!error && matches.length === 0 && (
            <div className="flex flex-col items-center justify-center h-[600px] text-center px-4">
              <div className="w-24 h-24 bg-[#ffe4ef] rounded-full flex items-center justify-center mb-6 mx-auto">
                <span className="text-3xl">💘</span>
              </div>
              <h2 className="text-2xl font-extrabold text-[#15121d] mb-2">No matches yet</h2>
              <p className="text-[#6d6979] mb-8 max-w-md">
                Swipe right on someone who&apos;s already liked you to create a match.
              </p>
              <Link
                href="/discover"
                className="px-8 py-4 bg-[#15121d] text-white font-bold rounded-full shadow-[3px_3px_0_#15121d] hover:bg-[#d81e63] hover:shadow-[3px_3px_0_#d81e63] transition-all"
              >
                Start Swiping
              </Link>
            </div>
          )}

          {!error && matches.length > 0 && (
            <div className="space-y-4">
              {matches.map((match) => (
                <Link
                  key={match.id}
                  href="/discover"
                  className="flex items-center gap-4 p-4 bg-white border-2 border-[#15121d] rounded-[20px] shadow-[3px_3px_0_#15121d] hover:border-[#d81e63] hover:shadow-[3px_3px_0_#d81e63] transition-all group"
                >
                  <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-[#ff3d81] bg-[#f6f4fa] flex-shrink-0">
                    <img src={match.photo} alt={match.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline">
                      <h3 className="text-xl font-bold text-[#15121d]">{match.name}</h3>
                      <span className="text-lg font-bold text-[#15121d]">{match.age}</span>
                    </div>
                    <p className="text-[#6d6979] text-sm mt-1">{match.city}</p>
                  </div>
                  <div className="text-[#d81e63] font-bold text-sm">Matched</div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
