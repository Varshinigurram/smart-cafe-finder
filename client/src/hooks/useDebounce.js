import { useState, useEffect } from 'react';

/**
 * Debounces a value, returning the debounced version after `delay` ms of no changes.
 * Used on search input to prevent API calls on every keystroke.
 * @param {*} value - The value to debounce
 * @param {number} delay - Delay in ms (default 400ms per PRD)
 */
export function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

export default useDebounce;
