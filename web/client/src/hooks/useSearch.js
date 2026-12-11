import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { searchAll } from "@/services/search/search.service";

export default function useSearch(query, type) {
  const [debouncedQuery, setDebouncedQuery] = useState(query);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);

    return () => window.clearTimeout(timer);
  }, [query]);

  return useQuery({
    queryKey: ["search", debouncedQuery, type],
    queryFn: () => searchAll({ q: debouncedQuery, type }),
    enabled: debouncedQuery.length > 0,
    staleTime: 30_000,
  });
}
