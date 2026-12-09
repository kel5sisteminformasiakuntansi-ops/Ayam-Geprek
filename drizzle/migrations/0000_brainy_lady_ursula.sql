CREATE TABLE "cart_items" (
	"id" text PRIMARY KEY NOT NULL,
	"cart_id" text NOT NULL,
	"product_id" text NOT NULL,
	"quantity" integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"category" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"price" integer NOT NULL,
	"image" text NOT NULL,
	"badge" text,
	"rating" text NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
INSERT INTO "products" ("id", "name", "category", "description", "price", "image", "badge", "rating", "position") VALUES
('merah', 'Ayam Geprek Sambal Merah', 'Makanan', 'Ayam krispi geprek dengan sambal bawang merah pedas nampol', 15000, 'https://images.pexels.com/photos/28041446/pexels-photo-28041446.jpeg', 'BESTSELLER', '4.9', 1),
('hijau', 'Ayam Geprek Sambal Hijau', 'Makanan', 'Ayam krispi geprek dengan sambal cabai hijau segar gurih', 16000, 'https://images.pexels.com/photos/37107035/pexels-photo-37107035.jpeg', 'FAVORITE', '4.8', 2),
('teh-es', 'Teh Es', 'Minuman', 'Teh manis dingin yang menyegarkan', 4000, 'https://images.pexels.com/photos/792613/pexels-photo-792613.jpeg', NULL, '4.8', 3),
('teh-hangat', 'Teh Hangat', 'Minuman', 'Teh hangat untuk teman makanmu', 4000, 'https://images.pexels.com/photos/30742323/pexels-photo-30742323.jpeg', NULL, '4.8', 4),
('air-es', 'Air Es', 'Minuman', 'Air dingin yang menyegarkan', 2000, 'https://images.pexels.com/photos/9303934/pexels-photo-9303934.jpeg', NULL, '4.7', 5),
('air-hangat', 'Air Hangat', 'Minuman', 'Air hangat untuk menemani hidangan', 2000, 'https://images.pexels.com/photos/9303934/pexels-photo-9303934.jpeg', NULL, '4.7', 6),
('es-jeruk', 'Es Jeruk', 'Minuman', 'Jeruk segar disajikan dingin', 6000, 'https://images.pexels.com/photos/15823268/pexels-photo-15823268.jpeg', NULL, '4.9', 7),
('jeruk-hangat', 'Jeruk Hangat', 'Minuman', 'Jeruk segar disajikan hangat', 6000, 'https://images.pexels.com/photos/15823268/pexels-photo-15823268.jpeg', NULL, '4.8', 8);
