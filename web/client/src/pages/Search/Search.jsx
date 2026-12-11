import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MainLayout from "@/layouts/MainLayout";
import SearchBar from "@/components/search/SearchBar";
import SearchTabs from "@/components/search/SearchTabs";
import SearchSkeleton from "@/components/search/SearchSkeleton";
import EmptySearch from "@/components/search/EmptySearch";
import FarmerCard from "@/components/search/FarmerCard";
import CropCard from "@/components/search/CropCard";
import MandiCard from "@/components/search/MandiCard";
import RecentSearches from "@/components/search/RecentSearches";
import TrendingSearches from "@/components/search/TrendingSearches";
import useSearch from "@/hooks/useSearch";

const RECENT_KEY = "kisan-recent-searches-v3";
const MAX_RECENT = 8;

function normalizeRecent(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(
    value
      .filter((item) => typeof item === "string")
      .map((item) => item.trim())
      .filter((item) => item.length >= 2)
  )].slice(0, MAX_RECENT);
}

export default function Search() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");

  const [recent, setRecent] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
      return normalizeRecent(stored);
    } catch {
      return [];
    }
  });

  // Drop the old character-by-character history created by the previous build.
  useEffect(() => {
    try {
      localStorage.removeItem("recentSearches");
      localStorage.removeItem("kisan-recent-searches-v2");
      localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
    } catch {
      // Local storage may be disabled; search still works.
    }
  }, [recent]);

  const { data, isLoading, isFetching } = useSearch(query, type);

  const farmers = data?.data?.farmers || [];
  const crops = data?.data?.crops || [];
  const mandis = data?.data?.mandis || [];
  const hasResults = farmers.length || crops.length || mandis.length;

  const saveRecentSearch = (value) => {
    const clean = value.trim();
    if (clean.length < 2) return;

    setRecent((previous) => {
      const updated = [clean, ...previous.filter((item) => item.toLowerCase() !== clean.toLowerCase())]
        .slice(0, MAX_RECENT);
      localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const handleSubmit = () => {
    if (!query.trim()) return;
    saveRecentSearch(query);
  };

  const handleRecentSelect = (value) => {
    setQuery(value);
    saveRecentSearch(value);
  };

  const handleClearRecent = () => {
    setRecent([]);
    localStorage.removeItem(RECENT_KEY);
  };

  return (
    <MainLayout>
      <div className="mx-auto max-w-5xl">
        <div className="mb-5">
          <p className="text-sm font-extrabold text-green-700 dark:text-green-400">Discover the community</p>
          <h1 className="section-title mt-1 text-3xl">Search</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Find farmers, crop varieties and mandi locations.
          </p>
        </div>

        <SearchBar value={query} onChange={setQuery} onSubmit={handleSubmit} />
        <div className="mt-4 flex items-center justify-between gap-3">
          <SearchTabs active={type} onChange={setType} />
          {query.trim() && (isLoading || isFetching) && (
            <span className="text-xs font-semibold text-slate-400">Searching…</span>
          )}
        </div>

        {!query.trim() && (
          <>
            <TrendingSearches onSelect={handleRecentSelect} />
            <RecentSearches
              searches={recent}
              onSelect={handleRecentSelect}
              onClear={handleClearRecent}
            />
          </>
        )}

        {query.trim() && isLoading && <SearchSkeleton />}

        {!query.trim() ? null : !isLoading && !hasResults ? <EmptySearch /> : null}

        {hasResults > 0 && (
          <div className="mt-6 space-y-6">
            {farmers.length > 0 && (
              <section>
                <SectionHeading title="Farmers" count={farmers.length} />
                <div className="grid gap-3 sm:grid-cols-2">
                  {farmers.map((farmer) => (
                    <button
                      key={farmer._id}
                      type="button"
                      onClick={() => navigate(`/profile/${farmer._id}`)}
                      className="text-left"
                    >
                      <FarmerCard farmer={farmer} />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {crops.length > 0 && (
              <section>
                <SectionHeading title="Crops" count={crops.length} />
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {crops.map((crop) => <CropCard key={crop._id} crop={crop} />)}
                </div>
              </section>
            )}

            {mandis.length > 0 && (
              <section>
                <SectionHeading title="Mandis" count={mandis.length} />
                <div className="grid gap-3 sm:grid-cols-2">
                  {mandis.map((mandi) => <MandiCard key={mandi._id} mandi={mandi} />)}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </MainLayout>
  );
}

function SectionHeading({ title, count }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <h2 className="text-lg font-black">{title}</h2>
      <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-black text-green-700 dark:bg-green-950/60 dark:text-green-300">
        {count}
      </span>
    </div>
  );
}
