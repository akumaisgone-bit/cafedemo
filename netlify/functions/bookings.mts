import type { Config, Context } from "@netlify/functions";
import { eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { bookings } from "../../db/schema.js";

function generateBookingId() {
  return "CLAP-" + Math.floor(1000 + Math.random() * 9000);
}

export default async (req: Request, context: Context) => {
  const { id } = context.params;
  const isCancel = new URL(req.url).pathname.endsWith("/cancel");

  if (req.method === "GET" && !id) {
    const list = await db.select().from(bookings);
    const sorted = list.sort(
      (a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime()
    );
    return Response.json(sorted);
  }

  if (req.method === "POST" && !id) {
    const { name, phone, email, guests, date, time, seating, occasion, requests } = await req.json();

    if (!name || !phone || !email || !guests || !date || !time) {
      return Response.json(
        { error: "Please fill out all required fields: name, phone, email, guests, date, time" },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(bookings)
      .values({
        id: generateBookingId(),
        name,
        phone,
        email,
        guests,
        date,
        time,
        seating: seating || "Indoor",
        occasion: occasion || "None",
        requests: requests || "",
      })
      .returning();

    return Response.json({ success: true, booking: created }, { status: 201 });
  }

  if (req.method === "POST" && id && isCancel) {
    const [updated] = await db
      .update(bookings)
      .set({ status: "cancelled" })
      .where(eq(bookings.id, id))
      .returning();

    if (!updated) {
      return Response.json({ error: "Booking not found" }, { status: 404 });
    }
    return Response.json({ success: true, booking: updated });
  }

  if (req.method === "DELETE" && id) {
    const deleted = await db.delete(bookings).where(eq(bookings.id, id)).returning();
    if (deleted.length === 0) {
      return Response.json({ error: "Booking not found" }, { status: 404 });
    }
    return Response.json({ success: true, message: `Booking ${id} deleted successfully` });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = {
  path: ["/api/bookings", "/api/bookings/:id", "/api/bookings/:id/cancel"],
};
