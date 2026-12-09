import { defineAction } from "@agent-native/core/action";
import { z } from "zod";
import { asc } from "drizzle-orm";
import { getDb, schema } from "../server/db.js";

export default defineAction({
  description: "List restaurant menu items.",
  schema: z.object({}),
  http: { method: "GET" },
  run: async () => getDb().select().from(schema.products).orderBy(asc(schema.products.position)).limit(100),
});
