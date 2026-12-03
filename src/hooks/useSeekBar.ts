import {
  useEffect,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import { PanResponder, type View } from "react-native";

// How long the bar keeps showing the dragged position after the finger lifts,
// so it does not jump back while playback catches up with the seek.
const SETTLE_MS = 600;

// Drag-to-seek behaviour for a horizontal progress bar.
//
// Attach `panHandlers` to a (tall) touch area and `trackRef` to the thin bar
// inside it. `progress` (0..1) and `shownTime` follow the finger while dragging
// and the real playback position otherwise.
export const useSeekBar = (
  currentTime: number,
  duration: number,
  seekTo: (seconds: number) => void
) => {
  const [dragProgress, setDragProgress] = useState<number | null>(null);

  const trackRef = useRef<ComponentRef<typeof View>>(null);

  // Mutable gesture data. A ref (not state) because the pan handlers are
  // created once and must always see the latest values.
  const gestureRef = useRef<{
    left: number;
    width: number;
    last: number;
    timer: ReturnType<typeof setTimeout> | null;
    duration: number;
    seekTo: (seconds: number) => void;
  }>({ left: 0, width: 0, last: 0, timer: null, duration, seekTo });

  useEffect(() => {
    gestureRef.current.duration = duration;
    gestureRef.current.seekTo = seekTo;
  }, [duration, seekTo]);

  useEffect(
    () => () => {
      const { timer } = gestureRef.current;
      if (timer) clearTimeout(timer);
    },
    []
  );

  // The handlers below only touch refs while a gesture is happening (never
  // during render), which the lint rule cannot see through.
  // eslint-disable-next-line react-hooks/refs
  const [panResponder] = useState(() => {
    const gesture = gestureRef.current;

    const updateFromPageX = (pageX: number) => {
      if (gesture.width <= 0) return;

      const value = Math.max(
        0,
        Math.min((pageX - gesture.left) / gesture.width, 1)
      );

      gesture.last = value;
      setDragProgress(value);
    };

    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,

      onPanResponderGrant: (event) => {
        const pageX = event.nativeEvent.pageX;
        if (gesture.timer) clearTimeout(gesture.timer);

        trackRef.current?.measureInWindow((x, _y, width) => {
          gesture.left = x;
          gesture.width = width;
          updateFromPageX(pageX);
        });
      },

      onPanResponderMove: (_event, move) => {
        updateFromPageX(move.moveX);
      },

      onPanResponderRelease: () => {
        if (Number.isFinite(gesture.duration) && gesture.duration > 0) {
          gesture.seekTo(gesture.last * gesture.duration);
        }

        gesture.timer = setTimeout(() => setDragProgress(null), SETTLE_MS);
      },

      onPanResponderTerminate: () => setDragProgress(null),
    });
  });

  const playbackProgress =
    duration > 0 ? Math.min(currentTime / duration, 1) : 0;

  return {
    trackRef,
    panHandlers: panResponder.panHandlers,
    progress: dragProgress ?? playbackProgress,
    shownTime: dragProgress !== null ? dragProgress * duration : currentTime,
  };
};
