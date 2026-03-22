import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [total, byStatus, recentJobs] = await Promise.all([
      prisma.company.count(),
      prisma.company.groupBy({
        by: ["status"],
        _count: true,
      }),
      prisma.searchJob.count({
        where: { status: "COMPLETED" },
      }),
    ]);

    const statusCounts: Record<string, number> = {};
    for (const group of byStatus) {
      statusCounts[group.status] = group._count;
    }

    return NextResponse.json({
      totalCompanies: total,
      byStatus: statusCounts,
      totalSearches: recentJobs,
    });
  } catch (err) {
    console.error("Stats error:", err);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
