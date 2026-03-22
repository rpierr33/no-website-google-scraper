import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyNoWebsite } from "@/lib/verify";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const company = await prisma.company.findUnique({ where: { id } });
    if (!company) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const result = await verifyNoWebsite(company.website);

    const updated = await prisma.company.update({
      where: { id },
      data: {
        websiteStatus: result.websiteStatus,
        websiteCheckedAt: result.checkedAt,
      },
    });

    return NextResponse.json({
      company: updated,
      websiteStatus: result.websiteStatus,
    });
  } catch (err) {
    console.error("Verify error:", err);
    return NextResponse.json(
      { error: "Failed to verify website" },
      { status: 500 }
    );
  }
}
