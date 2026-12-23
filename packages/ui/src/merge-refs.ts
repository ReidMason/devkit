import type { Ref, RefCallback, RefObject } from "react";

export function mergeRefs<T>(own: RefObject<T | null>, passed: Ref<T> | undefined): RefCallback<T> {
  return (node) => {
    own.current = node;
    if (typeof passed !== "function") {
      if (passed) passed.current = node;
      return;
    }
    const cleanUp = passed(node);
    if (typeof cleanUp !== "function") return;
    return () => {
      own.current = null;
      cleanUp();
    };
  };
}
