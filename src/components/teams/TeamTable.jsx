import { ChevronRight, Phone } from "lucide-react";
import { Link } from "react-router";

import WorkforceStatusBadge from "./WorkforceStatusBadge";
import { humanizeTeamValue, teamMemberName } from "../../utils/team-utils";

function initials(member) {
  const words = teamMemberName(member).split(/\s+/).filter(Boolean);

  return (
    words
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "N"
  );
}

export default function TeamTable({ members }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/55">
      <div className="hidden grid-cols-[minmax(240px,1.2fr)_minmax(170px,.8fr)_minmax(150px,.8fr)_110px_28px] gap-4 border-b border-slate-800 px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600 lg:grid">
        <span>Employee</span>
        <span>Position</span>
        <span>Phone</span>
        <span>Status</span>
        <span />
      </div>

      <div className="divide-y divide-slate-800">
        {members.map((member) => (
          <Link
            key={member.id}
            to={`/teams/${member.id}`}
            className="grid gap-4 px-5 py-5 transition hover:bg-slate-800/25 lg:grid-cols-[minmax(240px,1.2fr)_minmax(170px,.8fr)_minmax(150px,.8fr)_110px_28px] lg:items-center"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-400/10 text-xs font-bold text-emerald-200">
                {initials(member)}
              </span>
              <p className="truncate font-semibold text-white">
                {teamMemberName(member)}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-300">
                {member.job_title || "No job title"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {humanizeTeamValue(member.employment_type)}
              </p>
            </div>

            <div className="text-xs text-slate-500">
              {member.phone ? (
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  <span>{member.phone}</span>
                </p>
              ) : (
                <span>No phone number</span>
              )}
            </div>

            <WorkforceStatusBadge status={member.status} />
            <ChevronRight className="hidden h-4 w-4 text-slate-600 lg:block" />
          </Link>
        ))}
      </div>
    </section>
  );
}
