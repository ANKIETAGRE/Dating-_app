"use client";

import { useEffect, useState, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart, MessageSquare, Users, Home } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/discover", label: "Discover", icon: Heart },
  { href: "/matches", label: "Matches", icon: Users },
];

export default function Nav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-[#ece9f2] flex items-center justify-around px-4 z-50 shadow-[0_-2px_10px_rgba(21,18,29,0.08)]">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <button
            key={item.href}
            onClick={() => router.push(item.href)}
            className={`w-10 h-10 flex flex-col items-center justify-center gap-1 rounded-full transition-colors ${
              active
                ? "text-[#d81e63] bg-[#ffe4ef]"
                : "text-[#6d6979] hover:text-[#15121d] hover:bg-[#f6f4fa]"
            }`}
          >
            <Icon size={20} />
            <span className={`text-[10px] font-bold leading-none ${active ? "text-[#d81e63]" : "text-[#6d6979]"}`}>
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
