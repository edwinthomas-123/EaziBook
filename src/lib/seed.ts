import { prisma } from "./prisma";

export async function ensureSeeded() {
  const sCount = await prisma.serviceItem.count();
  if (sCount === 0) {
    await prisma.serviceItem.createMany({
      data: [
        { name: "Signature Haircut & Styling", category: "Hair", durationMin: 40, price: 650, isAddon: false },
        { name: "Keratin Smooth Spa", category: "Hair", durationMin: 75, price: 1800, isAddon: false },
        { name: "Hydra Glow Facial", category: "Skin", durationMin: 50, price: 1400, isAddon: false },
        { name: "Aroma De-Stress Massage", category: "Wellness", durationMin: 45, price: 1200, isAddon: false },
        { name: "Beard Trim & Hot Towel", category: "Add-on", durationMin: 15, price: 250, isAddon: true },
        { name: "Scalp Detox Serum", category: "Add-on", durationMin: 10, price: 300, isAddon: true },
        { name: "Express Manicure", category: "Add-on", durationMin: 20, price: 350, isAddon: true },
      ],
    });
  }

  const bCount = await prisma.booking.count();
  if (bCount === 0) {
    await prisma.booking.createMany({
      data: [
        {
          tokenCode: "BK-101",
          customerName: "Neha Kapoor",
          phone: "9847088111",
          staffName: "Maya (Senior Stylist)",
          servicesJson: JSON.stringify(["Signature Haircut & Styling", "Scalp Detox Serum"]),
          slotTime: "10:30 AM",
          totalMin: 50,
          totalPrice: 950,
          status: "IN_CHAIR",
          isWalkIn: false,
        },
        {
          tokenCode: "BK-102",
          customerName: "Vikram Joshi",
          phone: "9847088222",
          staffName: "Karan (Barber)",
          servicesJson: JSON.stringify(["Signature Haircut & Styling", "Beard Trim & Hot Towel"]),
          slotTime: "11:15 AM",
          totalMin: 55,
          totalPrice: 900,
          status: "CHECKED_IN",
          isWalkIn: true,
        },
        {
          tokenCode: "BK-103",
          customerName: "Sneha Iyer",
          phone: "9847088333",
          staffName: "Priya (Esthetician)",
          servicesJson: JSON.stringify(["Hydra Glow Facial"]),
          slotTime: "12:00 PM",
          totalMin: 50,
          totalPrice: 1400,
          status: "BOOKED",
          isWalkIn: false,
        },
      ],
    });
  }
}
