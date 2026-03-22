"use client";

import { Phone, Mail, MapPin, Star, ExternalLink, Sparkles, Loader2 } from "lucide-react";
import { STATUS_CONFIG, type CompanyStatus } from "./StatusBadge";

interface Company {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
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

interface KanbanBoardProps {
  companies: Company[];
  onUpdateStatus: (id: string, status: CompanyStatus) => void;
  onEnrich: (id: string) => void;
  enrichingIds: Set<string>;
}

const COLUMNS: CompanyStatus[] = [
  "NEW",
  "CONTACTED",
  "WORKING",
  "COMPLETED",
  "NOT_INTERESTED",
];

export function KanbanBoard({
  companies,
  onUpdateStatus,
  onEnrich,
  enrichingIds,
}: KanbanBoardProps) {
  if (companies.length === 0) return null;

  const grouped = COLUMNS.reduce(
    (acc, status) => {
      acc[status] = companies.filter((c) => c.status === status);
      return acc;
    },
    {} as Record<CompanyStatus, Company[]>
  );

  return (
    <div className="animate-slide-up">
      <div className="flex gap-3 overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
        {COLUMNS.map((status) => {
          const config = STATUS_CONFIG[status];
          const items = grouped[status];

          return (
            <div
              key={status}
              className="flex-shrink-0 w-[260px] flex flex-col"
            >
              {/* Column header */}
              <div
                className={`flex items-center gap-2 px-3 py-2 rounded-t-xl border-t-2 ${config.border} bg-white/[0.02]`}
              >
                <span className={`w-2 h-2 rounded-full ${config.dot}`} />
                <span className="text-xs font-semibold text-white/70">
                  {config.label}
                </span>
                <span className="text-[10px] text-white/25 ml-auto">
                  {items.length}
                </span>
              </div>

              {/* Column body */}
              <div className="flex-1 bg-white/[0.01] border border-white/[0.06] border-t-0 rounded-b-xl p-2 space-y-2 min-h-[200px]">
                {items.map((company) => (
                  <KanbanCard
                    key={company.id}
                    company={company}
                    onUpdateStatus={onUpdateStatus}
                    onEnrich={onEnrich}
                    isEnriching={enrichingIds.has(company.id)}
                    currentStatus={status}
                  />
                ))}

                {items.length === 0 && (
                  <div className="flex items-center justify-center h-20 text-[10px] text-white/15">
                    No companies
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function KanbanCard({
  company,
  onUpdateStatus,
  onEnrich,
  isEnriching,
  currentStatus,
}: {
  company: Company;
  onUpdateStatus: (id: string, status: CompanyStatus) => void;
  onEnrich: (id: string) => void;
  isEnriching: boolean;
  currentStatus: CompanyStatus;
}) {
  // Determine the next logical status
  const nextStatus = getNextStatus(currentStatus);
  const prevStatus = getPrevStatus(currentStatus);

  return (
    <div className="glass rounded-lg p-3 space-y-2 group">
      {/* Name */}
      <div>
        <p className="text-xs font-medium text-white leading-tight">
          {company.name}
        </p>
        {company.category && (
          <p className="text-[9px] text-white/20 mt-0.5">{company.category}</p>
        )}
      </div>

      {/* Contact info */}
      <div className="space-y-0.5">
        {company.phone && (
          <a
            href={`tel:${company.phone}`}
            className="flex items-center gap-1 text-[10px] text-white/50 hover:text-orange-400 transition-colors"
          >
            <Phone className="h-2.5 w-2.5" />
            {company.phone}
          </a>
        )}
        {company.email && (
          <a
            href={`mailto:${company.email}`}
            className="flex items-center gap-1 text-[10px] text-white/50 hover:text-orange-400 transition-colors"
          >
            <Mail className="h-2.5 w-2.5" />
            {company.email}
          </a>
        )}
        {(company.city || company.state) && (
          <div className="flex items-center gap-1 text-[10px] text-white/30">
            <MapPin className="h-2.5 w-2.5" />
            {[company.city, company.state].filter(Boolean).join(", ")}
          </div>
        )}
      </div>

      {/* Rating */}
      {company.rating != null && (
        <div className="flex items-center gap-1">
          <Star className="h-2.5 w-2.5 text-amber-400 fill-amber-400" />
          <span className="text-[10px] text-white/40">{company.rating}</span>
          {company.reviewCount != null && (
            <span className="text-[9px] text-white/15">
              ({company.reviewCount})
            </span>
          )}
        </div>
      )}

      {/* Notes preview */}
      {company.notes && (
        <p className="text-[9px] text-white/25 leading-tight line-clamp-2 italic">
          {company.notes}
        </p>
      )}

      {/* Actions row */}
      <div className="flex items-center gap-1 pt-1 border-t border-white/[0.04]">
        {/* Move backwards */}
        {prevStatus && (
          <button
            onClick={() => onUpdateStatus(company.id, prevStatus)}
            className="h-5 px-1.5 rounded text-[9px] text-white/20 hover:text-white/50 hover:bg-white/[0.04] transition-all"
            title={`Move to ${STATUS_CONFIG[prevStatus].label}`}
          >
            ←
          </button>
        )}

        {/* Move forward */}
        {nextStatus && (
          <button
            onClick={() => onUpdateStatus(company.id, nextStatus)}
            className="h-5 px-2 rounded text-[9px] font-medium bg-white/[0.04] text-white/40 hover:text-white/70 hover:bg-white/[0.08] transition-all"
            title={`Move to ${STATUS_CONFIG[nextStatus].label}`}
          >
            → {STATUS_CONFIG[nextStatus].label}
          </button>
        )}

        <div className="flex-1" />

        {/* Enrich */}
        <button
          onClick={() => onEnrich(company.id)}
          disabled={isEnriching}
          className="p-1 rounded text-purple-400/50 hover:text-purple-400 hover:bg-purple-500/10 transition-all"
          title="Enrich"
        >
          {isEnriching ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Sparkles className="h-3 w-3" />
          )}
        </button>

        {/* Google Maps */}
        {company.googleMapsUrl && (
          <a
            href={company.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1 rounded text-white/20 hover:text-orange-400 hover:bg-orange-500/10 transition-all"
            title="Google Maps"
          >
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
    </div>
  );
}

function getNextStatus(current: CompanyStatus): CompanyStatus | null {
  const flow: Record<CompanyStatus, CompanyStatus | null> = {
    NEW: "CONTACTED",
    CONTACTED: "WORKING",
    WORKING: "COMPLETED",
    COMPLETED: null,
    NOT_INTERESTED: null,
  };
  return flow[current];
}

function getPrevStatus(current: CompanyStatus): CompanyStatus | null {
  const flow: Record<CompanyStatus, CompanyStatus | null> = {
    NEW: null,
    CONTACTED: "NEW",
    WORKING: "CONTACTED",
    COMPLETED: "WORKING",
    NOT_INTERESTED: "CONTACTED",
  };
  return flow[current];
}
