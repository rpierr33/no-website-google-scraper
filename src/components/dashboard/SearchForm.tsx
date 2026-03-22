"use client";

import { useState } from "react";
import { Search, MapPin, Loader2 } from "lucide-react";

interface SearchFormProps {
  onSearch: (businessType: string, location: string, limit: number) => void;
  isLoading: boolean;
}

export function SearchForm({ onSearch, isLoading }: SearchFormProps) {
  const [businessType, setBusinessType] = useState("");
  const [location, setLocation] = useState("");
  const [limit, setLimit] = useState(20);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessType.trim() || !location.trim()) return;
    onSearch(businessType.trim(), location.trim(), limit);
  };

  return (
    <div className="relative">
      {/* Background glow */}
      <div className="absolute inset-0 -z-10 opacity-30">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-gradient-to-r from-orange-600/20 via-amber-600/20 to-yellow-600/20 blur-[100px] rounded-full" />
      </div>

      <div className="text-center mb-8 pt-6">
        <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3 tracking-tight">
          Find Businesses{" "}
          <span className="bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-400 bg-clip-text text-transparent">
            Without Websites
          </span>
        </h1>
        <p className="text-white/40 text-sm max-w-md mx-auto">
          Search Google for local businesses that don&apos;t have a website yet.
          Track your outreach and close more deals.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass-strong rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Business type */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/20" />
            <input
              type="text"
              placeholder="Business type (e.g. plumber, dentist, bakery)"
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder:text-white/25 text-sm focus:outline-none focus:border-orange-500/40 focus:ring-2 focus:ring-orange-500/20 transition-all"
            />
          </div>

          {/* Location */}
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/20" />
            <input
              type="text"
              placeholder="Location (e.g. Miami FL, 33009, Broward County)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder:text-white/25 text-sm focus:outline-none focus:border-orange-500/40 focus:ring-2 focus:ring-orange-500/20 transition-all"
            />
          </div>
        </div>

        {/* Limit + Submit row */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-white/30">Max results:</span>
            {[10, 20, 30, 50].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setLimit(n)}
                className={`h-7 px-2.5 rounded-lg text-xs font-medium transition-all ${
                  limit === n
                    ? "bg-orange-500/20 border border-orange-500/30 text-orange-400"
                    : "bg-white/[0.03] border border-white/[0.06] text-white/30 hover:text-white/50"
                }`}
              >
                {n}
              </button>
            ))}
          </div>

          <div className="flex-1" />

          <button
            type="submit"
            disabled={isLoading || !businessType.trim() || !location.trim()}
            className="flex items-center gap-2 h-10 px-6 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-medium text-sm hover:from-orange-500 hover:to-amber-500 hover:shadow-[0_0_25px_oklch(0.65_0.2_60/30%)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Searching...
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                Find Companies
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
