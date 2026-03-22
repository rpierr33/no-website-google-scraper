"use client";

import { useState } from "react";
import {
  Search,
  Phone,
  Mail,
  MapPin,
  Star,
  ExternalLink,
  ChevronDown,
  StickyNote,
  Trash2,
  Sparkles,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { StatusBadge, type CompanyStatus } from "./StatusBadge";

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

interface CompanyTableProps {
  companies: Company[];
  onUpdateStatus: (id: string, status: CompanyStatus, notes?: string) => void;
  onDelete: (id: string) => void;
  onEnrich: (id: string) => void;
  onVerify: (id: string) => void;
  enrichingIds: Set<string>;
  verifyingIds: Set<string>;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
}

const ALL_STATUSES: CompanyStatus[] = [
  "NEW",
  "CONTACTED",
  "WORKING",
  "COMPLETED",
  "NOT_INTERESTED",
];

export function CompanyTable({
  companies,
  onUpdateStatus,
  onDelete,
  onEnrich,
  onVerify,
  enrichingIds,
  verifyingIds,
  statusFilter,
  onStatusFilterChange,
}: CompanyTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingNotes, setEditingNotes] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "rating" | "date">("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const filtered = companies
    .filter((c) => {
      if (statusFilter !== "ALL" && c.status !== statusFilter) return false;
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      return (
        c.name.toLowerCase().includes(term) ||
        c.city?.toLowerCase().includes(term) ||
        c.category?.toLowerCase().includes(term) ||
        c.phone?.includes(term) ||
        c.email?.toLowerCase().includes(term)
      );
    })
    .sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortBy === "name") return a.name.localeCompare(b.name) * dir;
      if (sortBy === "rating")
        return ((a.rating ?? 0) - (b.rating ?? 0)) * dir;
      return (
        (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) *
        dir
      );
    });

  const handleSort = (col: typeof sortBy) => {
    if (sortBy === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(col);
      setSortDir("desc");
    }
  };

  const handleSaveNotes = (id: string) => {
    const company = companies.find((c) => c.id === id);
    if (company) {
      onUpdateStatus(id, company.status, noteText);
    }
    setEditingNotes(null);
    setNoteText("");
  };

  if (companies.length === 0) return null;

  return (
    <div className="glass-strong rounded-2xl overflow-hidden animate-slide-up">
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/[0.06]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-semibold text-white">Companies</h2>
            <span className="text-xs text-white/30">
              {filtered.length} of {companies.length}
            </span>
          </div>

          {/* Bulk actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                filtered
                  .filter((c) => !c.enrichedAt)
                  .slice(0, 5)
                  .forEach((c) => onEnrich(c.id));
              }}
              className="h-7 px-2.5 rounded-lg text-[10px] font-medium bg-purple-500/10 border border-purple-500/20 text-purple-400 hover:bg-purple-500/20 transition-all"
            >
              <Sparkles className="h-3 w-3 inline mr-1" />
              Enrich All
            </button>
            <button
              onClick={() => {
                filtered
                  .filter((c) => c.websiteStatus !== "no_website" && c.websiteStatus !== "dead")
                  .slice(0, 5)
                  .forEach((c) => onVerify(c.id));
              }}
              className="h-7 px-2.5 rounded-lg text-[10px] font-medium bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 transition-all"
            >
              <ShieldCheck className="h-3 w-3 inline mr-1" />
              Verify All
            </button>
          </div>
        </div>

        {/* Filters row */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/20" />
            <input
              type="text"
              placeholder="Search companies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-8 pl-8 pr-3 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white placeholder:text-white/25 text-xs focus:outline-none focus:border-orange-500/30 transition-all"
            />
          </div>

          <button
            onClick={() => onStatusFilterChange("ALL")}
            className={`h-7 px-2.5 rounded-lg text-[10px] font-medium transition-all ${
              statusFilter === "ALL"
                ? "bg-white/10 border border-white/20 text-white"
                : "bg-white/[0.03] border border-white/[0.06] text-white/30 hover:text-white/50"
            }`}
          >
            All
          </button>
          {ALL_STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => onStatusFilterChange(s)}
              className={`h-7 px-2.5 rounded-lg text-[10px] font-medium transition-all ${
                statusFilter === s
                  ? "bg-white/10 border border-white/20 text-white"
                  : "bg-white/[0.03] border border-white/[0.06] text-white/30 hover:text-white/50"
              }`}
            >
              {s === "NOT_INTERESTED"
                ? "Not Int."
                : s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/[0.06]">
              <th
                className="text-left px-5 py-2.5 text-[10px] text-white/30 uppercase tracking-wider font-medium cursor-pointer hover:text-white/50"
                onClick={() => handleSort("name")}
              >
                Company {sortBy === "name" && (sortDir === "asc" ? "^" : "v")}
              </th>
              <th className="text-left px-3 py-2.5 text-[10px] text-white/30 uppercase tracking-wider font-medium">
                Contact
              </th>
              <th className="text-left px-3 py-2.5 text-[10px] text-white/30 uppercase tracking-wider font-medium">
                Location
              </th>
              <th
                className="text-left px-3 py-2.5 text-[10px] text-white/30 uppercase tracking-wider font-medium cursor-pointer hover:text-white/50"
                onClick={() => handleSort("rating")}
              >
                Rating{" "}
                {sortBy === "rating" && (sortDir === "asc" ? "^" : "v")}
              </th>
              <th className="text-left px-3 py-2.5 text-[10px] text-white/30 uppercase tracking-wider font-medium">
                Status
              </th>
              <th className="text-right px-5 py-2.5 text-[10px] text-white/30 uppercase tracking-wider font-medium">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((company) => (
              <CompanyRow
                key={company.id}
                company={company}
                expandedId={expandedId}
                editingNotes={editingNotes}
                noteText={noteText}
                enrichingIds={enrichingIds}
                verifyingIds={verifyingIds}
                onToggleExpand={(id) =>
                  setExpandedId(expandedId === id ? null : id)
                }
                onUpdateStatus={onUpdateStatus}
                onDelete={onDelete}
                onEnrich={onEnrich}
                onVerify={onVerify}
                onEditNotes={(id) => {
                  setEditingNotes(editingNotes === id ? null : id);
                  setNoteText(company.notes || "");
                }}
                onNoteTextChange={setNoteText}
                onSaveNotes={handleSaveNotes}
                onCancelNotes={() => setEditingNotes(null)}
              />
            ))}
          </tbody>
        </table>
      </div>

      {filtered.length === 0 && companies.length > 0 && (
        <div className="px-5 py-8 text-center">
          <p className="text-sm text-white/30">
            No companies match your filters.
          </p>
        </div>
      )}
    </div>
  );
}

// Extracted row component to fix React key issues with fragments
function CompanyRow({
  company,
  expandedId,
  editingNotes,
  noteText,
  enrichingIds,
  verifyingIds,
  onToggleExpand,
  onUpdateStatus,
  onDelete,
  onEnrich,
  onVerify,
  onEditNotes,
  onNoteTextChange,
  onSaveNotes,
  onCancelNotes,
}: {
  company: Company;
  expandedId: string | null;
  editingNotes: string | null;
  noteText: string;
  enrichingIds: Set<string>;
  verifyingIds: Set<string>;
  onToggleExpand: (id: string) => void;
  onUpdateStatus: (id: string, status: CompanyStatus, notes?: string) => void;
  onDelete: (id: string) => void;
  onEnrich: (id: string) => void;
  onVerify: (id: string) => void;
  onEditNotes: (id: string) => void;
  onNoteTextChange: (text: string) => void;
  onSaveNotes: (id: string) => void;
  onCancelNotes: () => void;
}) {
  const isEnriching = enrichingIds.has(company.id);
  const isVerifying = verifyingIds.has(company.id);

  return (
    <>
      <tr className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors group">
        {/* Name + Category */}
        <td className="px-5 py-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleExpand(company.id)}
              className="text-white/20 hover:text-white/50 transition-colors"
            >
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  expandedId === company.id ? "rotate-180" : ""
                }`}
              />
            </button>
            <div>
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-medium text-white">
                  {company.name}
                </p>
                {company.websiteStatus === "no_website" ||
                company.websiteStatus === "dead" ? (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-[9px] text-emerald-400 font-medium">
                    <ShieldCheck className="h-2.5 w-2.5" />
                    Verified
                  </span>
                ) : null}
              </div>
              {company.category && (
                <p className="text-[10px] text-white/25 mt-0.5">
                  {company.category}
                </p>
              )}
            </div>
          </div>
        </td>

        {/* Contact */}
        <td className="px-3 py-3">
          <div className="space-y-0.5">
            {company.phone ? (
              <a
                href={`tel:${company.phone}`}
                className="flex items-center gap-1.5 text-xs text-white/60 hover:text-orange-400 transition-colors"
              >
                <Phone className="h-3 w-3" />
                {company.phone}
              </a>
            ) : (
              <span className="text-xs text-white/15">No phone</span>
            )}
            {company.email && (
              <a
                href={`mailto:${company.email}`}
                className="flex items-center gap-1.5 text-xs text-white/60 hover:text-orange-400 transition-colors"
              >
                <Mail className="h-3 w-3" />
                {company.email}
              </a>
            )}
          </div>
        </td>

        {/* Location */}
        <td className="px-3 py-3">
          <div className="flex items-center gap-1.5 text-xs text-white/40">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate max-w-[180px]">
              {[company.city, company.state].filter(Boolean).join(", ") ||
                company.address ||
                "\u2014"}
            </span>
          </div>
        </td>

        {/* Rating */}
        <td className="px-3 py-3">
          {company.rating ? (
            <div className="flex items-center gap-1">
              <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
              <span className="text-xs text-white/60">{company.rating}</span>
              {company.reviewCount != null && (
                <span className="text-[10px] text-white/20">
                  ({company.reviewCount})
                </span>
              )}
            </div>
          ) : (
            <span className="text-xs text-white/15">{"\u2014"}</span>
          )}
        </td>

        {/* Status dropdown */}
        <td className="px-3 py-3">
          <select
            value={company.status}
            onChange={(e) =>
              onUpdateStatus(company.id, e.target.value as CompanyStatus)
            }
            className="h-7 px-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs text-white/60 focus:outline-none focus:border-orange-500/30 cursor-pointer appearance-none"
            style={{ minWidth: "120px" }}
          >
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s} className="bg-[#1a1a2e]">
                {s === "NOT_INTERESTED"
                  ? "Not Interested"
                  : s.charAt(0) + s.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </td>

        {/* Actions */}
        <td className="px-5 py-3 text-right">
          <div className="flex items-center justify-end gap-1">
            {/* Enrich button */}
            <button
              onClick={() => onEnrich(company.id)}
              disabled={isEnriching}
              className={`p-1.5 rounded-lg transition-all ${
                company.enrichedAt
                  ? "text-purple-400/40 hover:text-purple-400 hover:bg-purple-500/10"
                  : "text-purple-400/70 hover:text-purple-400 hover:bg-purple-500/10"
              }`}
              title={
                company.enrichedAt ? "Re-enrich contact info" : "Find contact info"
              }
            >
              {isEnriching ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
            </button>

            {/* Verify button */}
            <button
              onClick={() => onVerify(company.id)}
              disabled={isVerifying}
              className={`p-1.5 rounded-lg transition-all ${
                company.websiteStatus === "no_website" ||
                company.websiteStatus === "dead"
                  ? "text-emerald-400/40 hover:text-emerald-400 hover:bg-emerald-500/10"
                  : "text-white/20 hover:text-emerald-400 hover:bg-emerald-500/10"
              }`}
              title="Verify no website"
            >
              {isVerifying ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ShieldCheck className="h-3.5 w-3.5" />
              )}
            </button>

            {company.googleMapsUrl && (
              <a
                href={company.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-lg text-white/20 hover:text-orange-400 hover:bg-orange-500/10 transition-all"
                title="View on Google Maps"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <button
              onClick={() => onEditNotes(company.id)}
              className={`p-1.5 rounded-lg transition-all ${
                company.notes
                  ? "text-amber-400/60 hover:text-amber-400 hover:bg-amber-500/10"
                  : "text-white/20 hover:text-white/50 hover:bg-white/[0.04]"
              }`}
              title="Notes"
            >
              <StickyNote className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => onDelete(company.id)}
              className="p-1.5 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
              title="Delete"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </td>
      </tr>

      {/* Expanded details row */}
      {expandedId === company.id && (
        <tr className="border-b border-white/[0.03] bg-white/[0.01]">
          <td colSpan={6} className="px-5 py-3">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 text-xs">
              <div>
                <span className="text-white/25 block mb-1">Full Address</span>
                <span className="text-white/60">
                  {company.address || "Not available"}
                </span>
              </div>
              <div>
                <span className="text-white/25 block mb-1">Zip Code</span>
                <span className="text-white/60">
                  {company.zipCode || "\u2014"}
                </span>
              </div>
              <div>
                <span className="text-white/25 block mb-1">Website Status</span>
                <span
                  className={`text-xs font-medium ${
                    company.websiteStatus === "no_website" ||
                    company.websiteStatus === "dead"
                      ? "text-emerald-400"
                      : company.websiteStatus === "live"
                        ? "text-red-400"
                        : "text-white/30"
                  }`}
                >
                  {company.websiteStatus === "no_website"
                    ? "No Website"
                    : company.websiteStatus === "dead"
                      ? "Website Dead"
                      : company.websiteStatus === "live"
                        ? "Has Website"
                        : "Unchecked"}
                </span>
              </div>
              <div>
                <span className="text-white/25 block mb-1">Status</span>
                <StatusBadge status={company.status} size="md" />
              </div>
              <div>
                <span className="text-white/25 block mb-1">Found</span>
                <span className="text-white/60">
                  {new Date(company.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            {company.notes && editingNotes !== company.id && (
              <div className="mt-3 p-3 rounded-lg bg-white/[0.03] border border-white/[0.06]">
                <span className="text-[10px] text-white/25 uppercase tracking-wider block mb-1">
                  Notes
                </span>
                <p className="text-xs text-white/50">{company.notes}</p>
              </div>
            )}
          </td>
        </tr>
      )}

      {/* Notes editor row */}
      {editingNotes === company.id && (
        <tr className="border-b border-white/[0.03] bg-white/[0.02]">
          <td colSpan={6} className="px-5 py-3">
            <div className="flex gap-2">
              <textarea
                value={noteText}
                onChange={(e) => onNoteTextChange(e.target.value)}
                placeholder="Add notes about this company..."
                className="flex-1 h-16 p-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white placeholder:text-white/25 text-xs resize-none focus:outline-none focus:border-orange-500/30 transition-all"
              />
              <div className="flex flex-col gap-1">
                <button
                  onClick={() => onSaveNotes(company.id)}
                  className="h-7 px-3 rounded-lg bg-orange-500/20 border border-orange-500/30 text-orange-400 text-xs font-medium hover:bg-orange-500/30 transition-all"
                >
                  Save
                </button>
                <button
                  onClick={onCancelNotes}
                  className="h-7 px-3 rounded-lg bg-white/[0.03] border border-white/[0.06] text-white/30 text-xs hover:text-white/50 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
