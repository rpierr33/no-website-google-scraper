import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { findCompaniesWithoutWebsites } from "@/lib/search";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { businessType, location, limit = 20 } = body;

    if (!businessType || !location) {
      return NextResponse.json(
        { error: "businessType and location are required" },
        { status: 400 }
      );
    }

    const clampedLimit = Math.min(Math.max(1, limit), 50);

    // Create search job
    const job = await prisma.searchJob.create({
      data: {
        query: businessType,
        location,
        status: "RUNNING",
      },
    });

    try {
      // Find companies without websites via Google
      const companies = await findCompaniesWithoutWebsites(
        businessType,
        location,
        clampedLimit
      );

      // Save to database, skipping duplicates by placeId
      const savedCompanies = [];
      for (const company of companies) {
        // Skip if we already have this company by placeId
        if (company.placeId) {
          const existing = await prisma.company.findUnique({
            where: { placeId: company.placeId },
          });
          if (existing) continue;
        }

        const saved = await prisma.company.create({
          data: {
            name: company.name,
            phone: company.phone,
            address: company.address,
            city: company.city,
            state: company.state,
            zipCode: company.zipCode,
            category: company.category,
            googleMapsUrl: company.googleMapsUrl,
            rating: company.rating,
            reviewCount: company.reviewCount,
            placeId: company.placeId,
            searchJobId: job.id,
          },
        });
        savedCompanies.push(saved);
      }

      // Update job status
      await prisma.searchJob.update({
        where: { id: job.id },
        data: {
          status: "COMPLETED",
          totalResults: savedCompanies.length,
          completedAt: new Date(),
        },
      });

      return NextResponse.json({
        jobId: job.id,
        status: "COMPLETED",
        companies: savedCompanies,
        totalFound: companies.length,
        saved: savedCompanies.length,
      });
    } catch (err) {
      await prisma.searchJob.update({
        where: { id: job.id },
        data: {
          status: "FAILED",
          error: err instanceof Error ? err.message : "Unknown error",
        },
      });
      throw err;
    }
  } catch (err) {
    console.error("Search error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Search failed" },
      { status: 500 }
    );
  }
}
