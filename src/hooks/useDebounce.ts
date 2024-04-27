import { useEffect, useState } from "react";

export const useDebounce = <V>(value: V, timeoutMs: number) => {
  const [state, setState] = useState(() => value);
  useEffect(() => {
    const timeout = setTimeout(() => setState(value), timeoutMs);
    return () => clearTimeout(timeout);
  }, [value, timeoutMs]);
  return [state, setState] as const;
};
