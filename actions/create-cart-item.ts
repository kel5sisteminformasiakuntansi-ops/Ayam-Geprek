import { defineAction } from "@agent-native/core/action";
import { z } from "zod";
import { getDb, schema } from "../server/db.js";

export default defineAction({
  description: "Add a menu item to a cart.",
  schema: z.object({ cartId: z.string().min(1).describe("Private cart identifier"), productId: z.string().min(1).describe("Menu item identifier") }),
  run: async ({ cartId, productId }) => {
    const [row] = await getDb().insert(schema.cartItems).values({ id: crypto.randomUUID(), cartId, productId, quantity: 1 }).returning();
    return row;
  },
});
