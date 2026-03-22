import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const jobs = await prisma.searchJob.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        _count: { select: { companies: true } },
      },
    });

    return NextResponse.json(
      jobs.map((job) => ({
        id: job.id,
        query: job.query,
        location: job.location,
        status: job.status,
        totalResults: job.totalResults,
        companiesCount: job._count.companies,
        createdAt: job.createdAt,
      }))
    );
  } catch (err) {
    console.error("Jobs fetch error:", err);
    return NextResponse.json(
      { error: "Failed to fetch jobs" },
      { status: 500 }
    );
  }
}
