import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { findCompaniesWithoutWebsites } from "@/lib/search";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      businessType,
      location,
      limit = 20,
      // Bulk mode: comma-separated or array
      businessTypes,
      locations,
    } = body;

    // Support both single and bulk modes
    const types: string[] = businessTypes
      ? (Array.isArray(businessTypes)
          ? businessTypes
          : businessTypes
              .split(",")
              .map((s: string) => s.trim())
              .filter(Boolean))
      : businessType
        ? [businessType]
        : [];

    const locs: string[] = locations
      ? (Array.isArray(locations)
          ? locations
          : locations
              .split(",")
              .map((s: string) => s.trim())
              .filter(Boolean))
      : location
        ? [location]
        : [];

    if (types.length === 0 || locs.length === 0) {
      return NextResponse.json(
        { error: "At least one business type and location are required" },
        { status: 400 }
      );
    }

    const clampedLimit = Math.min(Math.max(1, limit), 50);
    const allSavedCompanies: Array<Record<string, unknown>> = [];
    const jobIds: string[] = [];
    let totalDuplicatesSkipped = 0;
    let totalFound = 0;

    // Run each combination
    for (const type of types) {
      for (const loc of locs) {
        const job = await prisma.searchJob.create({
          data: {
            query: type,
            location: loc,
            status: "RUNNING",
          },
        });
        jobIds.push(job.id);

        try {
          const companies = await findCompaniesWithoutWebsites(
            type,
            loc,
            clampedLimit
          );
          totalFound += companies.length;

          let duplicatesSkipped = 0;
          const savedCompanies = [];

          for (const company of companies) {
            // Cross-job duplicate detection by placeId
            if (company.placeId) {
              const existingByPlaceId = await prisma.company.findUnique({
                where: { placeId: company.placeId },
              });
              if (existingByPlaceId) {
                duplicatesSkipped++;
                continue;
              }
            }

            // Cross-job duplicate detection by name + city
            const existingByName = await prisma.company.findFirst({
              where: {
                name: { equals: company.name, mode: "insensitive" },
                city: company.city
                  ? { equals: company.city, mode: "insensitive" }
                  : undefined,
              },
            });
            if (existingByName) {
              duplicatesSkipped++;
              continue;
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
                website: company.website,
                websiteStatus: "no_website",
                searchJobId: job.id,
              },
            });
            savedCompanies.push(saved);
          }

          totalDuplicatesSkipped += duplicatesSkipped;

          await prisma.searchJob.update({
            where: { id: job.id },
            data: {
              status: "COMPLETED",
              totalResults: savedCompanies.length,
              duplicatesSkipped,
              completedAt: new Date(),
            },
          });

          allSavedCompanies.push(...savedCompanies);
        } catch (err) {
          await prisma.searchJob.update({
            where: { id: job.id },
            data: {
              status: "FAILED",
              error: err instanceof Error ? err.message : "Unknown error",
            },
          });
        }
      }
    }

    return NextResponse.json({
      jobIds,
      jobId: jobIds[0],
      status: "COMPLETED",
      companies: allSavedCompanies,
      totalFound,
      saved: allSavedCompanies.length,
      duplicatesSkipped: totalDuplicatesSkipped,
      searches: types.length * locs.length,
    });
  } catch (err) {
    console.error("Search error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Search failed" },
      { status: 500 }
    );
  }
}
