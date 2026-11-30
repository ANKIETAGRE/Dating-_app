"use client";

import { useCallback, useRef, useState } from "react";

export interface UseSwipeResult {
  isDragging: boolean;
  dragX: number;
  dragY: number;
  rotate: number;
  bind: {
    onTouchStart: (e: React.TouchEvent) => void;
    onTouchMove: (e: React.TouchEvent) => void;
    onTouchEnd: (e: React.TouchEvent) => void;
    onMouseDown: (e: React.MouseEvent) => void;
    onMouseMove: (e: React.MouseEvent) => void;
    onMouseUp: (e: React.MouseEvent) => void;
    onMouseLeave: (e: React.MouseEvent) => void;
    style: React.CSSProperties;
  };
  direction: "left" | "right" | null;
  reset: () => void;
  swipeThreshold: number;
}

export function useSwipe({
  onSwipeLeft,
  onSwipeRight,
  threshold = 100,
  maxRotate = 15,
}: {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  threshold?: number;
  maxRotate?: number;
}): UseSwipeResult {
  const [isDragging, setIsDragging] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [dragY, setDragY] = useState(0);
  const [direction, setDirection] = useState<"left" | "right" | null>(null);

  const startX = useRef(0);
  const startY = useRef(0);
  const currentX = useRef(0);
  const currentY = useRef(0);
  const animationRef = useRef<number | null>(null);

  const cancelAnimation = useCallback(() => {
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    cancelAnimation();
    setDragX(0);
    setDragY(0);
    setDirection(null);
    setIsDragging(false);
    startX.current = 0;
    startY.current = 0;
    currentX.current = 0;
    currentY.current = 0;
  }, [cancelAnimation]);

  const springBack = useCallback(() => {
    let frame = 0;
    const animate = () => {
      frame++;
      const progress = Math.min(frame / 10, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setDragX(currentX.current * (1 - ease));
      setDragY(currentY.current * (1 - ease));
      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setDragX(0);
        setDragY(0);
        setDirection(null);
        animationRef.current = null;
      }
    };
    animationRef.current = requestAnimationFrame(animate);
  }, []);

  const handleSwipeOut = useCallback(
    (dir: "left" | "right") => {
      setDirection(dir);
      setIsDragging(false);
      const endX = dir === "right" ? window.innerWidth + 100 : -(window.innerWidth + 100);
      const endRotate = dir === "right" ? maxRotate : -maxRotate;

      // Animate out using CSS animation via inline style is handled by the component
      // We trigger the callback after animation
      setTimeout(() => {
        if (dir === "right" && onSwipeRight) onSwipeRight();
        if (dir === "left" && onSwipeLeft) onSwipeLeft();
      }, 300);
    },
    [onSwipeLeft, onSwipeRight, maxRotate]
  );

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    setIsDragging(true);
    setDirection(null);
    startX.current = e.touches[0].clientX;
    startY.current = e.touches[0].clientY;
    currentX.current = 0;
    currentY.current = 0;
  }, []);

  const onTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!isDragging) return;
      e.preventDefault();
      const x = e.touches[0].clientX - startX.current;
      const y = e.touches[0].clientY - startY.current;
      currentX.current = x;
      currentY.current = y;
      setDragX(x);
      setDragY(y);
      setDirection(x > threshold ? "right" : x < -threshold ? "left" : null);
    },
    [isDragging, threshold]
  );

  const onTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (!isDragging) return;
      const x = currentX.current;
      if (x > threshold) {
        handleSwipeOut("right");
      } else if (x < -threshold) {
        handleSwipeOut("left");
      } else {
        springBack();
      }
      setIsDragging(false);
    },
    [isDragging, threshold, handleSwipeOut, springBack]
  );

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    setIsDragging(true);
    setDirection(null);
    startX.current = e.clientX;
    startY.current = e.clientY;
    currentX.current = 0;
    currentY.current = 0;
  }, []);

  const onMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging) return;
      const x = e.clientX - startX.current;
      const y = e.clientY - startY.current;
      currentX.current = x;
      currentY.current = y;
      setDragX(x);
      setDragY(y);
      setDirection(x > threshold ? "right" : x < -threshold ? "left" : null);
    },
    [isDragging, threshold]
  );

  const onMouseUp = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging) return;
      const x = currentX.current;
      if (x > threshold) {
        handleSwipeOut("right");
      } else if (x < -threshold) {
        handleSwipeOut("left");
      } else {
        springBack();
      }
      setIsDragging(false);
    },
    [isDragging, threshold, handleSwipeOut, springBack]
  );

  const onMouseLeave = useCallback(() => {
    if (isDragging) {
      springBack();
      setIsDragging(false);
    }
  }, [isDragging, springBack]);

  const style: React.CSSProperties = {
    transform: `translateX(${dragX}px) translateY(${dragY}px) rotate(${dragX * 0.1}deg)`,
    transition: isDragging ? "none" : "all 0.3s cubic-bezier(0.25, 1, 0.5, 1)",
  };

  return {
    isDragging,
    dragX,
    dragY,
    rotate: dragX * 0.1,
    bind: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      onMouseDown,
      onMouseMove,
      onMouseUp,
      onMouseLeave,
      style,
    },
    direction,
    reset,
    swipeThreshold: threshold,
  };
}
