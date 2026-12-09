import { useEffect, useMemo, useState } from "react";
import { useActionMutation, useActionQuery } from "@agent-native/core/client/hooks";
import { IconArrowRight, IconBowlSpoon, IconCup, IconFlame, IconMinus, IconPlus, IconSearch, IconShoppingBag, IconToolsKitchen2, IconTrash, IconX } from "@tabler/icons-react";

export function meta() {
  return [{ title: "Ayam Geprek Juara — Pedasnya Bikin Nagih" }, { name: "description", content: "Ayam geprek segar, renyah, dan sambal pilihan." }];
}

const money = (value: number) => `Rp ${value.toLocaleString("id-ID")}`;
const categories = [
  { name: "All Menu", icon: IconToolsKitchen2, note: "Semua favorit" },
  { name: "Makanan", icon: IconBowlSpoon, note: "Lapar? Sini!" },
  { name: "Minuman", icon: IconCup, note: "Segar selalu" },
];

export default function HomeRoute() {
  const [category, setCategory] = useState("All Menu");
  const [search, setSearch] = useState("");
  const [cartId, setCartId] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [cartError, setCartError] = useState("");
  useEffect(() => {
    const existing = document.cookie.split("; ").find((part) => part.startsWith("juara_cart="))?.split("=")[1];
    const id = existing || crypto.randomUUID();
    if (!existing) document.cookie = `juara_cart=${id}; path=/; max-age=31536000; SameSite=Lax`;
    setCartId(id);
  }, []);
  const { data: products = [], isLoading } = useActionQuery("list-products", {});
  const { data: cart = [] } = useActionQuery("list-cart-items", { cartId: cartId || "pending" });
  const create = useActionMutation("create-cart-item");
  const update = useActionMutation("update-cart-item");
  const remove = useActionMutation("delete-cart-item");
  const filtered = useMemo(() => products.filter((item) => (category === "All Menu" || item.category === category) && `${item.name} ${item.description}`.toLowerCase().includes(search.toLowerCase())), [products, category, search]);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + (products.find((product) => product.id === item.productId)?.price || 0) * item.quantity, 0);
  const total = subtotal;
  const onError = () => setCartError("Keranjang belum bisa diperbarui. Coba lagi ya.");
  const addItem = (productId: string) => {
    if (!cartId) return;
    setCartError("");
    const current = cart.find((item) => item.productId === productId);
    if (current) update.mutate({ id: current.id, cartId, quantity: current.quantity + 1 }, { onError });
    else create.mutate({ cartId, productId }, { onError });
  };
  const changeQuantity = (id: string, quantity: number) => {
    setCartError("");
    if (quantity < 1) remove.mutate({ id, cartId }, { onError });
    else update.mutate({ id, cartId, quantity }, { onError });
  };

  return (
    <div className="restaurant" id="home">
      <div className="announcement">Buka Setiap Hari: 10.00 - 22.00 WITA <span>•</span> Melayani Makan di Tempat &amp; Pesan Antar</div>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Ayam Geprek Juara home"><span className="brand-mark"><IconFlame size={24} stroke={2.2} /></span><span>AYAM GEPREK <strong>JUARA<span className="brand-dot">.</span></strong></span></a>
        <nav className="desktop-nav" aria-label="Main navigation"><a className="nav-active" href="#home">Home</a><a href="#menu">Menu</a></nav>
        <div className="header-right"><span className="header-greeting">Lapar? <strong>Pesan sekarang!</strong></span><button className="cart-button" onClick={() => setCartOpen(true)} aria-label={`Open cart, ${count} items`}><IconShoppingBag size={22} stroke={1.8} /><span>{count}</span></button></div>
      </header>
      <main className="main-content">
        <section className="hero" aria-label="Ayam geprek promotion"><div className="hero-image"/><div className="hero-content"><div className="hero-eyebrow"><span/> SELAMAT DATANG DI JUARA</div><h1>PEDASNYA BIKIN NAGIH.<br/><em>RENYAHNYA JUARA.</em></h1><p>Ayam geprek segar digoreng dadakan dengan sambal ulek pilihan.</p><div className="hero-bottom"><span>✦</span> DIBUAT DENGAN SEPENUH HATI <span>✦</span></div></div><div className="hero-seal"><IconFlame size={20}/><span>PEDAS<br/>JUARA!</span></div></section>
        <section id="menu" className="menu-section"><div className="section-heading"><div><p className="eyebrow">SELALU FRESH, SELALU NIKMAT</p><h2>Menu <span>Juara.</span></h2><p className="section-description">Pilihan favorit, dibuat spesial untuk kamu.</p></div><span className="menu-count">{filtered.length} MENU</span></div>
          <div className="menu-toolbar"><div className="categories">{categories.map(({ name, icon: Icon, note }) => <button key={name} className={`category ${category === name ? "selected" : ""}`} onClick={() => setCategory(name)}><span className="category-icon"><Icon size={21} stroke={1.6}/></span><span><strong>{name}</strong><small>{note}</small></span></button>)}</div><div className="search-box menu-search"><IconSearch size={18} stroke={1.8}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari menu favoritmu..." aria-label="Cari menu" />{search && <button onClick={() => setSearch("")} aria-label="Hapus pencarian"><IconX size={16}/></button>}</div></div>
          {isLoading ? <div className="bento-grid"><div className="card-skeleton featured-skeleton"/><div className="bento-items">{[1,2,3,4,5,6].map((n) => <div className="card-skeleton" key={n}/>)}</div></div> : filtered.length ? <div className={`bento-grid ${filtered.some((item) => item.id === "merah") ? "has-featured" : ""}`}>{filtered.filter((item) => item.id === "merah").map((item) => <article className="menu-card featured-card" key={item.id}><div className="card-image"><img src={item.image} alt={item.name} loading="lazy"/>{item.badge && <span className="badge">✦ {item.badge}</span>}</div><div className="card-body"><div className="card-topline"><span>{item.category.toUpperCase()}</span></div><h3>{item.name}</h3><p>{item.description}</p><div className="card-bottom"><strong>{money(item.price)}</strong><button className="add-button" onClick={() => addItem(item.id)} disabled={!cartId || create.isPending || update.isPending} aria-label={`Add ${item.name} to cart`}><IconPlus size={21}/></button></div></div></article>)}<div className="bento-items">{filtered.filter((item) => item.id !== "merah").map((item) => <article className="menu-card compact-card" key={item.id}><div className="card-image"><img src={item.image} alt={item.name} loading="lazy"/>{item.badge && <span className="badge">{item.badge === "BESTSELLER" ? "✦ " : "♥ "}{item.badge}</span>}</div><div className="card-body"><div className="card-topline"><span>{item.category.toUpperCase()}</span></div><h3>{item.name}</h3><p>{item.description}</p><div className="card-bottom"><strong>{money(item.price)}</strong><button className="add-button" onClick={() => addItem(item.id)} disabled={!cartId || create.isPending || update.isPending} aria-label={`Add ${item.name} to cart`}><IconPlus size={20}/></button></div></div></article>)}</div></div> : <div className="empty-menu">Menu tidak ditemukan. Coba kata kunci atau kategori lain.</div>}
          {cartError && <p className="error-message" role="alert">{cartError}</p>}
        </section>
      </main>
      <footer><div className="footer-inner"><div><a className="brand footer-brand" href="#home"><span className="brand-mark"><IconFlame size={24}/></span><span>AYAM GEPREK <strong>JUARA.</strong></span></a><p>Pedasnya bikin nagih,<br/>renyahnya selalu juara.</p></div><div><h4>KUNJUNGI KAMI</h4><p>Alamat akan segera hadir</p><p>Jam buka akan segera hadir</p></div><div><h4>JELAJAHI</h4><a href="#home">Home</a><a href="#menu">Menu</a><button onClick={() => setCartOpen(true)}>Order Online</button></div></div><div className="footer-bottom"><span>© 2025 Ayam Geprek Juara</span><span>MADE WITH ♥ AND SAMBAL</span></div></footer>
      {cartOpen && <div className="cart-overlay" onClick={() => setCartOpen(false)}><aside className="cart-panel" role="dialog" aria-modal="true" aria-label="Your cart" onClick={(event) => event.stopPropagation()}><div className="cart-heading"><div><p className="eyebrow">PILIHAN JUARAMU</p><h2>Keranjang<span>.</span></h2></div><button onClick={() => setCartOpen(false)} aria-label="Close cart"><IconX size={23}/></button></div>{cart.length === 0 ? <div className="empty-cart"><IconShoppingBag size={42} stroke={1.2}/><h3>Keranjang masih kosong</h3><p>Yuk, pilih menu favoritmu dulu!</p><button onClick={() => setCartOpen(false)}>Lihat Menu</button></div> : <><div className="cart-items">{cart.map((item) => { const product = products.find((p) => p.id === item.productId); if (!product) return null; return <div className="cart-item" key={item.id}><img src={product.image} alt=""/><div className="cart-item-info"><strong>{product.name}</strong><span>{money(product.price)}</span><div className="quantity"><button onClick={() => changeQuantity(item.id, item.quantity - 1)} aria-label={`Remove one ${product.name}`}>{item.quantity === 1 ? <IconTrash size={15}/> : <IconMinus size={15}/>}</button><span>{item.quantity}</span><button onClick={() => changeQuantity(item.id, item.quantity + 1)} aria-label={`Add one ${product.name}`}><IconPlus size={15}/></button></div></div></div>; })}</div><div className="cart-summary"><div><span>Total</span><strong>{money(total)}</strong></div><p>Checkout online belum tersedia. Keranjangmu tersimpan untuk nanti.</p><button onClick={() => setCartOpen(false)}>Lanjut Pilih Menu <IconArrowRight size={18}/></button></div></>}{cartError && <p className="error-message" role="alert">{cartError}</p>}</aside></div>}
    </div>
  );
}
