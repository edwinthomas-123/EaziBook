import { WhatsAppDashboard } from "@/components/WhatsAppDashboard";

const TEMPLATES = [
  {
    "id": "confirm",
    "title": "Booking Confirmation",
    "trigger": "New Booking",
    "enabled": true,
    "message": "Hi {customerName}, your appointment ({orderCode}) at {shopName} is booked for {slotTime}. See you soon!"
  },
  {
    "id": "reminder",
    "title": "1-Hour Appointment Reminder",
    "trigger": "60m Before Slot",
    "enabled": true,
    "message": "Reminder from {shopName}: Your session with {staffName} starts in 1 hour ({slotTime}). Reply R to reschedule."
  },
  {
    "id": "queue",
    "title": "Walk-In Token Called",
    "trigger": "Stage: IN_CHAIR",
    "enabled": true,
    "message": "Token {orderCode} is now being served at {shopName}! Please proceed to your specialist."
  },
  {
    "id": "autoreply",
    "title": "Salon Auto-Reply",
    "trigger": "Inbound Message",
    "enabled": true,
    "message": "Thanks for reaching {shopName}! Book hair, skin & wellness slots online or check today's wait time."
  }
];

export default function WhatsAppPage() {
  return (
    <WhatsAppDashboard
      appKey="eazibook"
      appName="EaziBook"
      defaultShopName="Aura studio salon"
      defaultTemplates={TEMPLATES}
    />
  );
}
