import React, { ReactNode } from "react";
import { Gesture, GestureDetector } from "react-native-gesture-handler";

export interface SwipeProps {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  children: ReactNode;
  minSwipeDistance?: number;
}

/** Movement in points that decides whether a drag is a swipe or a scroll. */
const SLOP = 10;

export function Swipe({
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  children,
  minSwipeDistance = 50,
}: SwipeProps) {
  // The callbacks change React state, so they run on JS even with Reanimated installed.
  const pan = Gesture.Pan().runOnJS(true).onEnd((event) => {
    const { translationX, translationY } = event;
    const absX = Math.abs(translationX);
    const absY = Math.abs(translationY);

    if (absX > absY && absX >= minSwipeDistance) {
      if (translationX > 0) {
        onSwipeRight?.();
      } else {
        onSwipeLeft?.();
      }
    } else if (absY >= minSwipeDistance) {
      if (translationY > 0) {
        onSwipeDown?.();
      } else {
        onSwipeUp?.();
      }
    }
  });

  const horizontal = Boolean(onSwipeLeft || onSwipeRight);
  const vertical = Boolean(onSwipeUp || onSwipeDown);

  // With one direction in use, leave the other to a parent ScrollView.
  if (horizontal && !vertical) {
    pan.activeOffsetX([-SLOP, SLOP]).failOffsetY([-SLOP, SLOP]);
  } else if (vertical && !horizontal) {
    pan.activeOffsetY([-SLOP, SLOP]).failOffsetX([-SLOP, SLOP]);
  }

  return <GestureDetector gesture={pan}>{children}</GestureDetector>;
}
