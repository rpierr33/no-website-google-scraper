"use client";

import { CheckCircle2, XCircle, Loader2, Trash2, Search, MapPin } from "lucide-react";

interface Job {
  id: string;
  query: string;
  location: string;
  status: string;
  totalResults: number;
  companiesCount: number;
  createdAt: string;
}

interface JobHistoryProps {
  jobs: Job[];
  onSelectJob: (jobId: string) => void;
  onDeleteJob: (jobId: string) => void;
  activeJobId: string | null;
}

export function JobHistory({
  jobs,
  onSelectJob,
  onDeleteJob,
  activeJobId,
}: JobHistoryProps) {
  if (jobs.length === 0) return null;

  return (
    <div className="glass rounded-2xl overflow-hidden">
      <div className="px-5 py-3 border-b border-white/[0.06]">
        <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider">
          Recent Searches
        </h3>
      </div>
      <div className="divide-y divide-white/[0.03]">
        {jobs.map((job) => (
          <div
            key={job.id}
            onClick={() => onSelectJob(job.id)}
            className={`px-5 py-3 flex items-center gap-3 cursor-pointer transition-all group hover:bg-white/[0.02] ${
              activeJobId === job.id ? "bg-orange-500/[0.04] border-l-2 border-l-orange-500" : ""
            }`}
          >
            {/* Status icon */}
            {job.status === "RUNNING" ? (
              <Loader2 className="h-4 w-4 text-amber-400 animate-spin shrink-0" />
            ) : job.status === "COMPLETED" ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            ) : (
              <XCircle className="h-4 w-4 text-red-400 shrink-0" />
            )}

            {/* Query info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <Search className="h-3 w-3 text-white/20" />
                <span className="text-sm text-white/80 truncate">
                  {job.query}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <MapPin className="h-3 w-3 text-white/15" />
                <span className="text-[10px] text-white/25">{job.location}</span>
              </div>
            </div>

            {/* Count */}
            <span className="text-xs text-white/30 shrink-0">
              {job.companiesCount} found
            </span>

            {/* Date */}
            <span className="text-[10px] text-white/20 shrink-0">
              {new Date(job.createdAt).toLocaleDateString()}
            </span>

            {/* Delete */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDeleteJob(job.id);
              }}
              className="p-1 rounded-lg text-white/10 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
