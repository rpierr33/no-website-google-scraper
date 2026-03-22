import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const company = await prisma.company.findUnique({
      where: { id },
      include: {
        statusHistory: { orderBy: { createdAt: "desc" } },
        searchJob: { select: { query: true, location: true } },
      },
    });

    if (!company) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json(company);
  } catch (err) {
    console.error("Company fetch error:", err);
    return NextResponse.json(
      { error: "Failed to fetch company" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const body = await req.json();
    const { status, notes } = body;

    const company = await prisma.company.findUnique({ where: { id } });
    if (!company) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};

    if (status && status !== company.status) {
      // Record status change
      await prisma.statusChange.create({
        data: {
          companyId: id,
          fromStatus: company.status,
          toStatus: status,
          note: notes,
        },
      });
      updateData.status = status;
      updateData.statusChangedAt = new Date();
    }

    if (notes !== undefined) {
      updateData.notes = notes;
    }

    const updated = await prisma.company.update({
      where: { id },
      data: updateData,
      include: {
        statusHistory: { orderBy: { createdAt: "desc" }, take: 5 },
      },
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error("Company update error:", err);
    return NextResponse.json(
      { error: "Failed to update company" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    await prisma.company.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Company delete error:", err);
    return NextResponse.json(
      { error: "Failed to delete company" },
      { status: 500 }
    );
  }
}
