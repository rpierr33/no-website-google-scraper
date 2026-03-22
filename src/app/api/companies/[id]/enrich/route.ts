import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { enrichCompanyFromGoogle } from "@/lib/search";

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

    const enriched = await enrichCompanyFromGoogle(company.name, company.city ?? undefined);

    const updateData: Record<string, unknown> = {
      enrichedAt: new Date(),
    };

    // Only update fields that are currently empty
    if (!company.phone && enriched.phone) {
      updateData.phone = enriched.phone;
    }
    if (!company.email && enriched.email) {
      updateData.email = enriched.email;
    }
    if (!company.address && enriched.address) {
      updateData.address = enriched.address;
    }

    const updated = await prisma.company.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      company: updated,
      enrichedFields: {
        phone: !company.phone && enriched.phone ? enriched.phone : null,
        email: !company.email && enriched.email ? enriched.email : null,
        address: !company.address && enriched.address ? enriched.address : null,
      },
    });
  } catch (err) {
    console.error("Enrich error:", err);
    return NextResponse.json(
      { error: "Failed to enrich company" },
      { status: 500 }
    );
  }
}
