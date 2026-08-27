'use client';

import { useCallback } from 'react';
import type { RefObject } from 'react';
import type { Object3D } from 'three';
import type { ThreeEvent } from '@react-three/fiber';

import { consumeDragFlag } from '@/lib/three/dragGesture';
import type { FocusKind } from '@/lib/three/focusFraming';
import { worldBoundsOf, type FocusBounds } from '@/lib/three/objectBounds';
import { useAppStore } from '@/store';

// Click-to-focus, packaged so every structure spells it the same way.
//
// The bounds are measured LAZILY, in the handler — never in a mount effect. A ref-based
// measurement inside a handler is always safe because the world matrices are current by then,
// whereas one taken on mount can run before layout and produce a plausible-but-wrong box.
//
// `bounds` may be supplied for anything this repo places analytically (a runway, an apron, the
// client's airfield): measuring those would fold in whatever happened to be parked on them and
// would change frame to frame.

interface FocusableOptions {
  id: string;
  kind: FocusKind;
  /**
   * The object to MEASURE. The caller owns this ref rather than receiving it back from the
   * hook: returning a ref inside the hook's result trips the React Compiler's `refs` rule,
   * which reads any property access on such an object during render as reading `.current`.
   */
  targetRef?: RefObject<Object3D | null>;
  /** Analytic bounds, for anything this repo places rather than loads. */
  bounds?: FocusBounds | (() => FocusBounds | null);
  /** Runs after the focus is set — used where a click also means "select this project". */
  onFocus?: () => void;
}

export function useFocusHandlers({ id, kind, targetRef, bounds, onFocus }: FocusableOptions) {

  const onClick = useCallback(
    (event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation();
      // A drag that ends over an object is not a click on it.
      if (consumeDragFlag()) return;
      const resolved =
        typeof bounds === 'function'
          ? bounds()
          : (bounds ?? worldBoundsOf(targetRef?.current ?? null));
      if (!resolved) return;
      useAppStore.getState().focusOn({ id, kind, bounds: resolved });
      onFocus?.();
    },
    [id, kind, bounds, onFocus, targetRef],
  );

  const onPointerOver = useCallback((event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    document.body.style.cursor = 'pointer';
  }, []);

  const onPointerOut = useCallback(() => {
    document.body.style.cursor = '';
  }, []);

  return { onClick, onPointerOver, onPointerOut };
}
