"use client";

import { useState, useEffect, useCallback } from "react";
import { SearchForm } from "@/components/dashboard/SearchForm";
import { CompanyTable } from "@/components/dashboard/CompanyTable";
import { KanbanBoard } from "@/components/dashboard/KanbanBoard";
import { StatsBar } from "@/components/dashboard/StatsBar";
import { JobHistory } from "@/components/dashboard/JobHistory";
import type { CompanyStatus } from "@/components/dashboard/StatusBadge";
import {
  Globe,
  Download,
  Loader2,
  Trash2,
  LayoutGrid,
  Table2,
} from "lucide-react";

interface Company {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  category: string | null;
  googleMapsUrl: string | null;
  rating: number | null;
  reviewCount: number | null;
  websiteStatus: string | null;
  status: CompanyStatus;
  notes: string | null;
  enrichedAt: string | null;
  createdAt: string;
}

interface Job {
  id: string;
  query: string;
  location: string;
  status: string;
  totalResults: number;
  companiesCount: number;
  createdAt: string;
}

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [viewMode, setViewMode] = useState<"table" | "kanban">("table");
  const [duplicatesSkipped, setDuplicatesSkipped] = useState(0);
  const [enrichingIds, setEnrichingIds] = useState<Set<string>>(new Set());
  const [verifyingIds, setVerifyingIds] = useState<Set<string>>(new Set());

  const fetchJobs = useCallback(async () => {
    try {
      const res = await fetch("/api/jobs");
      const data = await res.json();
      if (Array.isArray(data)) setJobs(data);
    } catch {
      // silent
    }
  }, []);

  const fetchCompanies = useCallback(async (jobId?: string) => {
    try {
      const params = jobId ? `?jobId=${jobId}` : "";
      const res = await fetch(`/api/companies${params}`);
      const data = await res.json();
      if (Array.isArray(data)) setCompanies(data);
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleSearch = async (
    businessType: string,
    location: string,
    limit: number,
    bulk?: { businessTypes: string[]; locations: string[] }
  ) => {
    setIsLoading(true);
    setError(null);
    setDuplicatesSkipped(0);

    try {
      const body: Record<string, unknown> = { limit };

      if (bulk) {
        body.businessTypes = bulk.businessTypes;
        body.locations = bulk.locations;
      } else {
        body.businessType = businessType;
        body.location = location;
      }

      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Search failed");
      }

      setActiveJobId(data.jobId);
      setCompanies(data.companies || []);
      setDuplicatesSkipped(data.duplicatesSkipped || 0);
      fetchJobs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectJob = (jobId: string) => {
    setActiveJobId(jobId);
    fetchCompanies(jobId);
  };

  const handleUpdateStatus = async (
    id: string,
    status: CompanyStatus,
    notes?: string
  ) => {
    try {
      const res = await fetch(`/api/companies/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, notes }),
      });

      if (res.ok) {
        const updated = await res.json();
        setCompanies((prev) =>
          prev.map((c) => (c.id === id ? { ...c, ...updated } : c))
        );
      }
    } catch {
      // silent
    }
  };

  const handleEnrich = async (id: string) => {
    setEnrichingIds((prev) => new Set(prev).add(id));
    try {
      const res = await fetch(`/api/companies/${id}/enrich`, {
        method: "POST",
      });
      if (res.ok) {
        const data = await res.json();
        setCompanies((prev) =>
          prev.map((c) => (c.id === id ? { ...c, ...data.company } : c))
        );
      }
    } catch {
      // silent
    } finally {
      setEnrichingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleVerify = async (id: string) => {
    setVerifyingIds((prev) => new Set(prev).add(id));
    try {
      const res = await fetch(`/api/companies/${id}/verify`, {
        method: "POST",
      });
      if (res.ok) {
        const data = await res.json();
        setCompanies((prev) =>
          prev.map((c) => (c.id === id ? { ...c, ...data.company } : c))
        );
      }
    } catch {
      // silent
    } finally {
      setVerifyingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleDeleteCompany = async (id: string) => {
    try {
      await fetch(`/api/companies/${id}`, { method: "DELETE" });
      setCompanies((prev) => prev.filter((c) => c.id !== id));
    } catch {
      // silent
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    try {
      await fetch(`/api/jobs/${jobId}`, { method: "DELETE" });
    } catch {
      // silent
    }
    if (activeJobId === jobId) {
      setCompanies([]);
      setActiveJobId(null);
    }
    fetchJobs();
  };

  const handleExport = () => {
    const params = new URLSearchParams();
    if (activeJobId) params.set("jobId", activeJobId);
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    window.open(`/api/export?${params.toString()}`, "_blank");
  };

  const handleClearAll = async () => {
    if (activeJobId) {
      try {
        await fetch(`/api/jobs/${activeJobId}`, { method: "DELETE" });
      } catch {
        // silent
      }
    }
    setCompanies([]);
    setActiveJobId(null);
    fetchJobs();
  };

  // Compute stats
  const withPhone = companies.filter((c) => c.phone).length;
  const newCount = companies.filter((c) => c.status === "NEW").length;
  const contactedCount = companies.filter(
    (c) => c.status === "CONTACTED"
  ).length;
  const completedCount = companies.filter(
    (c) => c.status === "COMPLETED"
  ).length;

  return (
    <main className="min-h-screen">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[oklch(0.14_0.01_270)]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-600 to-amber-600 flex items-center justify-center shadow-lg shadow-orange-500/20">
              <Globe className="h-4 w-4 text-white" />
            </div>
            <span className="text-base font-bold tracking-tight text-white">
              NoSite
              <span className="bg-gradient-to-r from-orange-400 to-amber-400 bg-clip-text text-transparent">
                Scraper
              </span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* View toggle */}
            {companies.length > 0 && (
              <div className="flex items-center bg-white/[0.03] border border-white/[0.08] rounded-lg p-0.5">
                <button
                  onClick={() => setViewMode("table")}
                  className={`p-1.5 rounded-md transition-all ${
                    viewMode === "table"
                      ? "bg-white/10 text-white"
                      : "text-white/30 hover:text-white/50"
                  }`}
                  title="Table View"
                >
                  <Table2 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setViewMode("kanban")}
                  className={`p-1.5 rounded-md transition-all ${
                    viewMode === "kanban"
                      ? "bg-white/10 text-white"
                      : "text-white/30 hover:text-white/50"
                  }`}
                  title="Pipeline View"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {companies.length > 0 && (
              <>
                <button
                  onClick={handleExport}
                  className="flex items-center gap-2 h-8 px-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium hover:bg-emerald-500/20 transition-all"
                >
                  <Download className="h-3 w-3" />
                  Export CSV
                </button>
                <button
                  onClick={handleClearAll}
                  className="flex items-center gap-2 h-8 px-3 rounded-lg bg-white/[0.03] border border-white/[0.08] text-white/30 text-xs hover:text-red-400 hover:border-red-500/20 transition-all"
                >
                  <Trash2 className="h-3 w-3" />
                  Clear
                </button>
              </>
            )}
            <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-emerald-400 font-medium">
                Online
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Search form */}
        <SearchForm onSearch={handleSearch} isLoading={isLoading} />

        {/* Loading state */}
        {isLoading && (
          <div className="glass-strong rounded-2xl p-6 animate-slide-up">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-orange-500/10">
                <Loader2 className="h-5 w-5 text-orange-400 animate-spin" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">
                  Searching Google for businesses without websites...
                </p>
                <p className="text-xs text-white/30 mt-0.5">
                  Checking Google Maps and directory listings. Skipping
                  duplicates.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-5 py-4 text-red-400 text-sm animate-slide-up">
            {error}
          </div>
        )}

        {/* Duplicates skipped notice */}
        {duplicatesSkipped > 0 && !isLoading && (
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-5 py-3 text-amber-400 text-xs animate-slide-up">
            {duplicatesSkipped} duplicate{duplicatesSkipped > 1 ? "s" : ""}{" "}
            skipped (already in your database from previous searches).
          </div>
        )}

        {/* Stats */}
        <StatsBar
          total={companies.length}
          withPhone={withPhone}
          newCount={newCount}
          contactedCount={contactedCount}
          completedCount={completedCount}
        />

        {/* View: Table or Kanban */}
        {viewMode === "table" ? (
          <CompanyTable
            companies={companies}
            onUpdateStatus={handleUpdateStatus}
            onDelete={handleDeleteCompany}
            onEnrich={handleEnrich}
            onVerify={handleVerify}
            enrichingIds={enrichingIds}
            verifyingIds={verifyingIds}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
          />
        ) : (
          <KanbanBoard
            companies={companies}
            onUpdateStatus={handleUpdateStatus}
            onEnrich={handleEnrich}
            enrichingIds={enrichingIds}
          />
        )}

        {/* Export reminder */}
        {companies.length > 0 && (
          <div className="glass rounded-xl px-5 py-4 flex items-center justify-between animate-slide-up">
            <div>
              <p className="text-sm text-white/60">
                <span className="text-white font-medium">
                  {companies.length} companies
                </span>{" "}
                found without websites
              </p>
              <p className="text-xs text-white/25 mt-0.5">
                Update statuses as you contact them. Export anytime as CSV.
              </p>
            </div>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 h-10 px-5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium hover:bg-emerald-500/20 transition-all shrink-0"
            >
              <Download className="h-4 w-4" />
              Download CSV
            </button>
          </div>
        )}

        {/* Job history */}
        <JobHistory
          jobs={jobs}
          onSelectJob={handleSelectJob}
          onDeleteJob={handleDeleteJob}
          activeJobId={activeJobId}
        />

        {/* Footer */}
        <div className="text-center py-8 border-t border-white/[0.03]">
          <p className="text-[11px] text-white/15 max-w-lg mx-auto leading-relaxed">
            NoSiteScraper finds businesses listed on Google that don&apos;t have
            their own website. All data sourced from publicly available Google
            search results.
          </p>
        </div>
      </div>
    </main>
  );
}
