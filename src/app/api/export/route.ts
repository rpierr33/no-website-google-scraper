import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import Papa from "papaparse";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get("jobId");
    const status = searchParams.get("status");

    const where: Record<string, unknown> = {};
    if (jobId) where.searchJobId = jobId;
    if (status && status !== "ALL") where.status = status;

    const companies = await prisma.company.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    const csvData = companies.map((c) => ({
      Name: c.name,
      Phone: c.phone || "",
      Email: c.email || "",
      Address: c.address || "",
      City: c.city || "",
      State: c.state || "",
      "Zip Code": c.zipCode || "",
      Category: c.category || "",
      Rating: c.rating ?? "",
      Reviews: c.reviewCount ?? "",
      "Website Status": c.websiteStatus || "unchecked",
      Status: c.status,
      Notes: c.notes || "",
      "Google Maps": c.googleMapsUrl || "",
      "Found On": c.createdAt.toISOString().split("T")[0],
    }));

    const csv = Papa.unparse(csvData);

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="no-website-companies-${
          new Date().toISOString().split("T")[0]
        }.csv"`,
      },
    });
  } catch (err) {
    console.error("Export error:", err);
    return NextResponse.json(
      { error: "Failed to export" },
      { status: 500 }
    );
  }
}
