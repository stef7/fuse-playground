import { DependencyList, useCallback, useEffect, useState } from "react";

export const useAsync = <T>(factory: () => Promise<T>, dependencies: DependencyList = []) => {
  const [loading, setLoading] = useState<boolean>();
  const [error, setError] = useState<unknown>();
  const [value, setValue] = useState<T>();

  const onDependencyChange = useCallback(() => {
    setLoading(true);
    setError(undefined);
    setValue(undefined);
    factory()
      .then((value) => setValue(() => value))
      .catch((error) => setError(() => error))
      .finally(() => setLoading(false));
  }, dependencies);

  useEffect(onDependencyChange, [onDependencyChange]);

  return { loading, error, value };
};
