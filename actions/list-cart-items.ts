import { defineAction } from "@agent-native/core/action";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb, schema } from "../server/db.js";

export default defineAction({
  description: "List items in a shopping cart.",
  schema: z.object({ cartId: z.string().min(1).describe("Private cart identifier") }),
  http: { method: "GET" },
  run: async ({ cartId }) => getDb().select().from(schema.cartItems).where(eq(schema.cartItems.cartId, cartId)).limit(100),
});
