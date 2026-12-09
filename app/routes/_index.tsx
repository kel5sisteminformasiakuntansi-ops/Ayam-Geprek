import { useEffect, useMemo, useState } from "react";
import { useActionMutation, useActionQuery } from "@agent-native/core/client/hooks";
import { IconArrowRight, IconBowlSpoon, IconChevronDown, IconCup, IconFlame, IconMenu2, IconMinus, IconPlus, IconSearch, IconShoppingBag, IconStarFilled, IconToolsKitchen2, IconTrash, IconX } from "@tabler/icons-react";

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
  const [filterOpen, setFilterOpen] = useState(false);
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
  const comboCount = Math.min(cart.filter((item) => item.productId === "merah").reduce((sum, item) => sum + item.quantity, 0), cart.filter((item) => item.productId === "teh-es").reduce((sum, item) => sum + item.quantity, 0));
  const total = subtotal - comboCount * 1000;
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
      <div className="announcement"><IconFlame size={15} /> PEDASNYA JUARA, NIKMATNYA BERSAMA <IconFlame size={15} /></div>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Ayam Geprek Juara home"><span className="brand-mark"><IconFlame size={24} stroke={2.2} /></span><span>AYAM GEPREK <strong>JUARA<span className="brand-dot">.</span></strong></span></a>
        <nav className="desktop-nav" aria-label="Main navigation"><a className="nav-active" href="#home">Home</a><a href="#menu">Menu</a><a href="#promo">Promo</a></nav>
        <div className="header-right"><span className="header-greeting">Lapar? <strong>Pesan sekarang!</strong></span><button className="cart-button" onClick={() => setCartOpen(true)} aria-label={`Open cart, ${count} items`}><IconShoppingBag size={22} stroke={1.8} /><span>{count}</span></button></div>
      </header>
      <main className="main-content">
        <div className="search-row"><div className="search-box"><IconSearch size={21} stroke={1.8}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search for ayam geprek or drinks..." aria-label="Search menu" />{search && <button onClick={() => setSearch("")} aria-label="Clear search"><IconX size={17}/></button>}</div><div className="filter-wrap"><button className="filter-button" onClick={() => setFilterOpen(!filterOpen)} aria-label="Filter menu" aria-expanded={filterOpen}><IconMenu2 size={20}/></button>{filterOpen && <div className="filter-menu">{categories.map((item) => <button key={item.name} onClick={() => { setCategory(item.name); setFilterOpen(false); document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" }); }}>{item.name}</button>)}</div>}</div></div>
        <section className="hero" aria-label="Ayam geprek promotion"><div className="hero-image"/><div className="hero-content"><div className="hero-eyebrow"><span/> SELAMAT DATANG DI JUARA</div><h1>PEDASNYA BIKIN NAGIH.<br/><em>RENYAHNYA JUARA.</em></h1><p>Ayam geprek segar digoreng dadakan dengan sambal ulek pilihan.</p><a className="hero-button" href="#menu">Order Now <IconArrowRight size={18}/></a><div className="hero-bottom"><span>✦</span> DIBUAT DENGAN SEPENUH HATI <span>✦</span></div></div><div className="hero-seal"><IconFlame size={20}/><span>PEDAS<br/>JUARA!</span></div></section>
        <section className="category-section" aria-label="Menu categories"><div><p className="eyebrow">MAU MAKAN APA HARI INI?</p><h2>Pilih favoritmu<span>.</span></h2></div><div className="categories">{categories.map(({ name, icon: Icon, note }) => <button key={name} className={`category ${category === name ? "selected" : ""}`} onClick={() => { setCategory(name); document.getElementById("menu")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}><span className="category-icon"><Icon size={23} stroke={1.6}/></span><span><strong>{name}</strong><small>{note}</small></span></button>)}</div></section>
        <section id="menu" className="menu-section"><div className="section-heading"><div><p className="eyebrow">SELALU FRESH, SELALU NIKMAT</p><h2>Menu <span>Juara.</span></h2><p className="section-description">Pilihan favorit, dibuat spesial untuk kamu.</p></div><span className="menu-count">{filtered.length} MENU <IconChevronDown size={14}/></span></div>
          {isLoading ? <div className="menu-grid">{[1,2,3,4].map((n) => <div className="card-skeleton" key={n}/>)}</div> : filtered.length ? <div className="menu-grid">{filtered.map((item) => <article className="menu-card" key={item.id}><div className="card-image"><img src={item.image} alt={item.name} loading="lazy"/>{item.badge && <span className="badge">{item.badge === "BESTSELLER" ? "✦ " : "♥ "}{item.badge}</span>}</div><div className="card-body"><div className="card-topline"><span>{item.category.toUpperCase()}</span><span className="rating"><IconStarFilled size={13}/> {item.rating} <small>(contoh)</small></span></div><h3>{item.name}</h3><p>{item.description}</p><div className="card-bottom"><strong>{money(item.price)}</strong><button className="add-button" onClick={() => addItem(item.id)} disabled={!cartId || create.isPending || update.isPending} aria-label={`Add ${item.name} to cart`}><IconPlus size={21}/></button></div></div></article>)}</div> : <div className="empty-menu">Menu tidak ditemukan. Coba kata kunci atau kategori lain.</div>}
          {cartError && <p className="error-message" role="alert">{cartError}</p>}
        </section>
        <section className="promo" id="promo"><div className="promo-icon"><IconFlame size={29}/></div><div><p className="eyebrow">LEBIH HEMAT, LEBIH NIKMAT</p><h2>PAKET HEMAT<span>!</span></h2><p>Ayam Geprek + Teh Es Cuma <strong>Rp 18.000</strong></p></div><a href="#menu">Lihat Menu <IconArrowRight size={18}/></a><span className="promo-decoration">✳</span></section>
      </main>
      <footer><div className="footer-inner"><div><a className="brand footer-brand" href="#home"><span className="brand-mark"><IconFlame size={24}/></span><span>AYAM GEPREK <strong>JUARA.</strong></span></a><p>Pedasnya bikin nagih,<br/>renyahnya selalu juara.</p></div><div><h4>KUNJUNGI KAMI</h4><p>Alamat akan segera hadir</p><p>Jam buka akan segera hadir</p></div><div><h4>JELAJAHI</h4><a href="#home">Home</a><a href="#menu">Menu</a><button onClick={() => setCartOpen(true)}>Order Online</button></div></div><div className="footer-bottom"><span>© 2025 Ayam Geprek Juara</span><span>MADE WITH ♥ AND SAMBAL</span></div></footer>
      {cartOpen && <div className="cart-overlay" onClick={() => setCartOpen(false)}><aside className="cart-panel" role="dialog" aria-modal="true" aria-label="Your cart" onClick={(event) => event.stopPropagation()}><div className="cart-heading"><div><p className="eyebrow">PILIHAN JUARAMU</p><h2>Keranjang<span>.</span></h2></div><button onClick={() => setCartOpen(false)} aria-label="Close cart"><IconX size={23}/></button></div>{cart.length === 0 ? <div className="empty-cart"><IconShoppingBag size={42} stroke={1.2}/><h3>Keranjang masih kosong</h3><p>Yuk, pilih menu favoritmu dulu!</p><button onClick={() => setCartOpen(false)}>Lihat Menu</button></div> : <><div className="cart-items">{cart.map((item) => { const product = products.find((p) => p.id === item.productId); if (!product) return null; return <div className="cart-item" key={item.id}><img src={product.image} alt=""/><div className="cart-item-info"><strong>{product.name}</strong><span>{money(product.price)}</span><div className="quantity"><button onClick={() => changeQuantity(item.id, item.quantity - 1)} aria-label={`Remove one ${product.name}`}>{item.quantity === 1 ? <IconTrash size={15}/> : <IconMinus size={15}/>}</button><span>{item.quantity}</span><button onClick={() => changeQuantity(item.id, item.quantity + 1)} aria-label={`Add one ${product.name}`}><IconPlus size={15}/></button></div></div></div>; })}</div><div className="cart-summary">{comboCount > 0 && <p>Hemat paket ({comboCount} × Rp 1.000): −{money(comboCount * 1000)}</p>}<div><span>Total</span><strong>{money(total)}</strong></div><p>Checkout online belum tersedia. Keranjangmu tersimpan untuk nanti.</p><button onClick={() => setCartOpen(false)}>Lanjut Pilih Menu <IconArrowRight size={18}/></button></div></>}{cartError && <p className="error-message" role="alert">{cartError}</p>}</aside></div>}
    </div>
  );
}
