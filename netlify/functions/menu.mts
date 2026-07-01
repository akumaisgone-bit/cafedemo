import type { Config, Context } from "@netlify/functions";
import { eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { menuItems } from "../../db/schema.js";

export default async (req: Request, context: Context) => {
  const { id } = context.params;

  if (req.method === "GET" && !id) {
    const items = await db.select().from(menuItems);
    return Response.json(items);
  }

  if (req.method === "POST" && id) {
    const body = await req.json();
    if (typeof body.inStock !== "boolean") {
      return Response.json({ error: "Missing 'inStock' boolean in request body" }, { status: 400 });
    }

    const [updated] = await db
      .update(menuItems)
      .set({ inStock: body.inStock })
      .where(eq(menuItems.id, id))
      .returning();

    if (!updated) {
      return Response.json({ error: "Menu item not found" }, { status: 404 });
    }
    return Response.json({ success: true, item: updated });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = {
  path: ["/api/menu", "/api/menu/:id/toggle"],
};
