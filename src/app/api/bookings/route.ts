import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";

const createBookingSchema = z.object({
  customerName: z.string().trim().min(2),
  phone: z.string().trim().regex(/^[0-9]{10}$/, "Enter a 10-digit phone number"),
  staffName: z.string().trim().min(2),
  services: z.array(z.string()).min(1, "Select at least one service"),
  slotTime: z.string().min(2),
  totalMin: z.number().int().min(5),
  totalPrice: z.number().min(0),
  isWalkIn: z.boolean().default(false),
});

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["BOOKED", "CHECKED_IN", "IN_CHAIR", "COMPLETED"]),
});

export async function GET() {
  try {
    await ensureSeeded();
    const [services, bookings] = await Promise.all([
      prisma.serviceItem.findMany({ orderBy: { isAddon: "asc" } }),
      prisma.booking.findMany({ orderBy: { createdAt: "desc" } }),
    ]);
    return NextResponse.json({ services, bookings });
  } catch (error) {
    console.error("GET /api/bookings failed:", error);
    return NextResponse.json({ error: "Failed to load bookings" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid booking" }, { status: 400 });
    }
    const d = parsed.data;
    const booking = await prisma.booking.create({
      data: {
        tokenCode: `BK-${Math.floor(100 + Math.random() * 899)}`,
        customerName: d.customerName,
        phone: d.phone,
        staffName: d.staffName,
        servicesJson: JSON.stringify(d.services),
        slotTime: d.slotTime,
        totalMin: d.totalMin,
        totalPrice: d.totalPrice,
        status: d.isWalkIn ? "CHECKED_IN" : "BOOKED",
        isWalkIn: d.isWalkIn,
      },
    });
    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    console.error("POST /api/bookings failed:", error);
    return NextResponse.json({ error: "Could not create booking" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid status update" }, { status: 400 });
    }
    const booking = await prisma.booking.update({
      where: { id: parsed.data.id },
      data: { status: parsed.data.status },
    });
    return NextResponse.json({ booking });
  } catch (error) {
    console.error("PATCH /api/bookings failed:", error);
    return NextResponse.json({ error: "Could not update booking" }, { status: 500 });
  }
}
