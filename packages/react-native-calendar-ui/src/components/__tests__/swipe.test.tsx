import { act, render, screen } from "@testing-library/react";
import React from "react";
import { Text } from "react-native";
import { Gesture } from "react-native-gesture-handler";
import { Swipe, type SwipeProps } from "../swipe";

type End = (event: { translationX: number; translationY: number }) => void;

const mockPan = {
  runOnJS: jest.fn(),
  onEnd: jest.fn(),
  activeOffsetX: jest.fn(),
  activeOffsetY: jest.fn(),
  failOffsetX: jest.fn(),
  failOffsetY: jest.fn(),
};

// The native gesture needs a device; the example app covers it there.
jest.mock("react-native-gesture-handler", () => ({
  Gesture: { Pan: jest.fn() },
  GestureDetector: ({ children }: { children: React.ReactNode }) => children,
}));

beforeEach(() => {
  Object.values(mockPan).forEach((method) =>
    method.mockReset().mockReturnValue(mockPan)
  );
  jest.mocked(Gesture.Pan).mockReturnValue(mockPan as never);
});

function swipe(props: Omit<SwipeProps, "children">, x: number, y: number) {
  render(
    <Swipe {...props}>
      <Text>content</Text>
    </Swipe>
  );
  const end = mockPan.onEnd.mock.calls[0][0] as End;
  act(() => end({ translationX: x, translationY: y }));
}

describe("Swipe", () => {
  it.each([
    ["onSwipeLeft", -80, 10],
    ["onSwipeRight", 80, 10],
    ["onSwipeUp", 10, -80],
    ["onSwipeDown", 10, 80],
  ] as const)("calls only %s", (name, x, y) => {
    const handlers = {
      onSwipeLeft: jest.fn(),
      onSwipeRight: jest.fn(),
      onSwipeUp: jest.fn(),
      onSwipeDown: jest.fn(),
    };
    swipe(handlers, x, y);

    expect(screen.getByText("content")).toBeTruthy();
    Object.entries(handlers).forEach(([key, handler]) =>
      expect(handler).toHaveBeenCalledTimes(key === name ? 1 : 0)
    );
  });

  it("ignores swipes shorter than minSwipeDistance", () => {
    const onSwipeLeft = jest.fn();
    swipe({ onSwipeLeft, minSwipeDistance: 100 }, -80, 0);
    expect(onSwipeLeft).not.toHaveBeenCalled();
  });

  it("runs the callbacks on JS, so Reanimated does not crash the app", () => {
    swipe({ onSwipeLeft: jest.fn() }, -80, 0);
    expect(mockPan.runOnJS).toHaveBeenCalledWith(true);
  });

  it("leaves vertical drags to a parent ScrollView", () => {
    swipe({ onSwipeLeft: jest.fn() }, -80, 0);
    expect(mockPan.activeOffsetX).toHaveBeenCalledWith([-10, 10]);
    expect(mockPan.failOffsetY).toHaveBeenCalledWith([-10, 10]);
  });

  it("leaves horizontal drags alone when only vertical swipes are used", () => {
    swipe({ onSwipeDown: jest.fn() }, 0, 80);
    expect(mockPan.activeOffsetY).toHaveBeenCalledWith([-10, 10]);
    expect(mockPan.failOffsetX).toHaveBeenCalledWith([-10, 10]);
  });
});
