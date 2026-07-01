import type { Config, Context } from "@netlify/functions";
import { desc, eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { messages } from "../../db/schema.js";

function generateMessageId() {
  return "MSG-" + Math.floor(1000 + Math.random() * 9000);
}

export default async (req: Request, context: Context) => {
  const { id } = context.params;
  const isRead = new URL(req.url).pathname.endsWith("/read");

  if (req.method === "GET" && !id) {
    const list = await db.select().from(messages).orderBy(desc(messages.createdAt));
    return Response.json(list);
  }

  if (req.method === "POST" && !id) {
    const { name, email, subject, message } = await req.json();

    if (!name || !email || !subject || !message) {
      return Response.json(
        { error: "Please fill out all fields: name, email, subject, message" },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(messages)
      .values({ id: generateMessageId(), name, email, subject, message })
      .returning();

    return Response.json({ success: true, message: created }, { status: 201 });
  }

  if (req.method === "POST" && id && isRead) {
    const [updated] = await db
      .update(messages)
      .set({ read: true })
      .where(eq(messages.id, id))
      .returning();

    if (!updated) {
      return Response.json({ error: "Message not found" }, { status: 404 });
    }
    return Response.json({ success: true, message: updated });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = {
  path: ["/api/contact", "/api/contact/:id/read"],
};
