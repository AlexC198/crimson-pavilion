import { useState, useEffect } from "react";
import { fetchMenu, placeOrder } from "./api";

/* ─── GALLERY (static — no backend needed) ──────────────────── */
const GALLERY = [
  { src: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=700&auto=format&fit=crop", caption: "Dim Sum Service" },
  { src: "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=700&auto=format&fit=crop", caption: "Handmade Dumplings" },
  { src: "https://images.unsplash.com/photo-1683639195129-44fc3ede05eb?w=700&auto=format&fit=crop", caption: "Hand-Pulled Noodles" },
  { src: "https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=700&auto=format&fit=crop", caption: "Signature Plating" },
  { src: "https://media.istockphoto.com/id/1344668288/photo/traditional-chinese-food-cantonese-style-crispy-fire-roasted-duck.webp?a=1&b=1&s=612x612&w=0&k=20&c=BS6_urOmLjxZLMWWbytBjrNLC4voa2Qj_Dc6y0uhnyI=", caption: "Roast Duck" },
  { src: "https://plus.unsplash.com/premium_photo-1661349604444-3c8416308121?w=1200&auto=format&fit=crop&q=60", caption: "Chef at Work" },
];

/* ─── CART HOOK ─────────────────────────────────────────────── */
function useCart() {
  const [cart, setCart] = useState({});
  const totalCount = Object.values(cart).reduce((s, i) => s + i.qty, 0);
  const totalPrice = Object.values(cart).reduce((s, i) => s + i.price * i.qty, 0);

  const addItem = (name, price) =>
    setCart(c => ({ ...c, [name]: c[name] ? { ...c[name], qty: c[name].qty + 1 } : { name, price, qty: 1 } }));

  const changeQty = (key, delta) =>
    setCart(c => {
      const next = { ...c };
      if (!next[key]) return next;
      next[key] = { ...next[key], qty: next[key].qty + delta };
      if (next[key].qty <= 0) delete next[key];
      return next;
    });

  const removeItem = (key) =>
    setCart(c => { const n = { ...c }; delete n[key]; return n; });

  const clearCart = () => setCart({});

  return { cart, totalCount, totalPrice, addItem, changeQty, removeItem, clearCart };
}

/* ─── NAVBAR ────────────────────────────────────────────────── */
function Navbar({ cartCount, onCartOpen, mobileOpen, setMobileOpen }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-16 py-4 transition-all duration-300 ${scrolled ? "bg-[#1a1210] shadow-2xl" : "bg-[#1a1210]"}`}>
        <a href="#home" className="flex flex-col leading-none no-underline">
          <span className="font-[Cormorant_Garamond] text-[1.6rem] font-normal text-white tracking-wide">Crimson Pavilion</span>
          <span className="font-[Noto_Serif_SC] text-[0.65rem] text-[#e0c070] tracking-[0.3em] mt-0.5">紅亭</span>
        </a>
        <ul className="hidden md:flex gap-10 list-none">
          {["home", "menu", "about", "contact"].map(s => (
            <li key={s}>
              <a href={`#${s}`} className="text-white/80 no-underline text-[0.65rem] uppercase tracking-[0.2em] hover:text-[#e0c070] transition-colors duration-300">
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-3">
          <button onClick={onCartOpen} className="relative flex items-center gap-2 border border-[#c9a84c] text-[#e0c070] px-4 py-1.5 text-[0.62rem] uppercase tracking-[0.18em] hover:bg-[#c9a84c] hover:text-[#1a1210] transition-all duration-300 cursor-pointer bg-transparent">
            🛒 Cart
            <span className="bg-[#c0392b] text-white rounded-full w-[18px] h-[18px] text-[0.55rem] flex items-center justify-center font-semibold">{cartCount}</span>
          </button>
          <button className="md:hidden flex flex-col gap-[5px] cursor-pointer p-1 bg-transparent border-none" onClick={() => setMobileOpen(o => !o)} aria-label="Toggle menu">
            <span className={`block w-[26px] h-[2px] bg-white transition-all duration-300 ${mobileOpen ? "rotate-45 translate-y-[7px]" : ""}`} />
            <span className={`block w-[26px] h-[2px] bg-white transition-all duration-300 ${mobileOpen ? "opacity-0" : ""}`} />
            <span className={`block w-[26px] h-[2px] bg-white transition-all duration-300 ${mobileOpen ? "-rotate-45 -translate-y-[7px]" : ""}`} />
          </button>
        </div>
      </nav>
      <div className={`fixed inset-0 bg-[#1a1210] z-40 flex flex-col items-center justify-center gap-10 transition-all duration-300 ${mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}>
        {["home", "menu", "about", "contact"].map(s => (
          <a key={s} href={`#${s}`} onClick={() => setMobileOpen(false)} className="text-[#f7f2ea] no-underline text-[1.1rem] uppercase tracking-[0.25em] hover:text-[#c9a84c] transition-colors duration-300">
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </a>
        ))}
      </div>
    </>
  );
}

/* ─── HERO ──────────────────────────────────────────────────── */
function Hero() {
  return (
    <section id="home" className="min-h-screen flex items-center justify-center text-center pt-[70px] relative"
      style={{ background: `linear-gradient(to bottom, rgba(15,8,8,0.6) 0%, rgba(15,8,8,0.25) 50%, rgba(15,8,8,0.75) 100%), url('https://images.unsplash.com/photo-1563245372-f21724e3856d?w=1600&auto=format&fit=crop') center/cover no-repeat` }}>
      <div className="text-white px-6 py-8">
        <p className="text-[0.68rem] uppercase tracking-[0.35em] text-[#e0c070] mb-5 animate-[fadeUp_1s_0.3s_both]">Est. 2011 &nbsp;·&nbsp; New York City</p>
        <p className="font-[Noto_Serif_SC] text-[clamp(2rem,5vw,3.5rem)] font-light text-[#e0c070] tracking-[0.5em] mb-2 animate-[fadeUp_1s_0.5s_both]">紅亭</p>
        <h1 className="font-[Cormorant_Garamond] text-[clamp(3.5rem,9vw,7rem)] font-light leading-none mb-6 animate-[fadeUp_1s_0.7s_both]">Crimson<br /><em className="italic text-[#e0c070]">Pavilion</em></h1>
        <p className="text-[0.75rem] uppercase tracking-[0.2em] text-white/60 mb-10 animate-[fadeUp_1s_0.9s_both]">Modern Chinese cuisine &nbsp;·&nbsp; Refined tradition &nbsp;·&nbsp; Intimate dining</p>
        <a href="#menu" className="inline-block border border-[#c9a84c] text-[#e0c070] no-underline px-10 py-3.5 text-[0.7rem] uppercase tracking-[0.2em] hover:bg-[#c9a84c] hover:text-[#1a1210] transition-all duration-300 animate-[fadeUp_1s_1.1s_both]">
          Explore Our Menu
        </a>
      </div>
    </section>
  );
}

/* ─── ABOUT ─────────────────────────────────────────────────── */
function About() {
  return (
    <section id="about" className="bg-[#1a1210] px-6 md:px-16 py-24">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
        <div>
          <span className="block text-[0.65rem] uppercase tracking-[0.35em] text-[#e0c070] mb-3">Our Story</span>
          <span className="block font-[Noto_Serif_SC] text-[0.85rem] tracking-[0.4em] text-[#c9a84c] mb-1">我们的故事</span>
          <h2 className="font-[Cormorant_Garamond] text-[clamp(2.5rem,5vw,4rem)] font-light leading-tight text-[#f7f2ea] mb-4">Where Tradition<br /><em className="italic text-[#c0392b]">Meets Craft</em></h2>
          <div className="w-14 h-px bg-[#c9a84c] mb-6" />
          <p className="text-[#f7f2ea]/70 leading-[1.9] text-[0.85rem] mb-4">Crimson Pavilion was founded on a single conviction: that Chinese cuisine deserves the same reverence given to the great kitchens of France and Japan. Chef Li Wei spent twelve years cooking across Sichuan, Guangdong, and Shanghai before arriving in New York with a vision for something new.</p>
          <p className="text-[#f7f2ea]/70 leading-[1.9] text-[0.85rem] mb-4">Our kitchen honors the depth of regional Chinese cooking — the fiery complexity of Sichuan peppercorns, the delicate restraint of Cantonese steaming, the bold sweetness of Shanghainese red-braising — while drawing on the finest local ingredients the Hudson Valley and New England have to offer.</p>
          <p className="text-[#f7f2ea]/70 leading-[1.9] text-[0.85rem] mb-8">Every dish is a conversation between old and new: ancient techniques, seasonal ingredients, and an unwavering commitment to balance.</p>
          <div className="flex gap-12">
            {[["13+", "Years Open"], ["8", "Regional Cuisines"], ["2", "Michelin Stars"]].map(([num, label]) => (
              <div key={label}>
                <div className="font-[Cormorant_Garamond] text-[2.8rem] font-light text-[#c9a84c] leading-none">{num}</div>
                <div className="text-[0.62rem] uppercase tracking-[0.15em] text-[#f7f2ea]/40 mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative h-[480px] md:h-[550px]">
          <img src="https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=700&auto=format&fit=crop" alt="Chef preparing dish" className="w-full h-full object-cover relative z-10" style={{ filter: "brightness(0.88) contrast(1.05) saturate(0.95)" }} />
          <div className="absolute border border-[#c9a84c] z-0 pointer-events-none" style={{ inset: "-12px -12px auto auto", width: "calc(100% - 24px)", height: "calc(100% - 24px)" }} />
        </div>
      </div>
    </section>
  );
}

/* ─── MENU SECTION — fetches from MongoDB via API ───────────── */
function MenuSection({ onAddToCart }) {
  const [menu, setMenu]       = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [active, setActive]   = useState(null);
  const [added, setAdded]     = useState({});

  useEffect(() => {
    setLoading(true);
    fetchMenu()
      .then(({ data }) => {
        setMenu(data);
        setActive(Object.keys(data)[0] || null);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const handleAdd = (name, price) => {
    onAddToCart(name, price);
    setAdded(a => ({ ...a, [name]: true }));
    setTimeout(() => setAdded(a => ({ ...a, [name]: false })), 900);
  };

  const tabs = Object.keys(menu);

  return (
    <section id="menu" className="bg-[#fdfaf5] px-6 md:px-16 py-24">
      <div className="text-center mb-14">
        <span className="block text-[0.65rem] uppercase tracking-[0.35em] text-[#c0392b] mb-2">What We Offer</span>
        <span className="block font-[Noto_Serif_SC] text-[0.85rem] tracking-[0.4em] text-[#c9a84c] mb-2">菜单</span>
        <h2 className="font-[Cormorant_Garamond] text-[clamp(2.5rem,5vw,4rem)] font-light leading-tight">Seasonal <em className="italic text-[#c0392b]">Menu</em></h2>
        <div className="w-14 h-px bg-[#c9a84c] mx-auto my-6" />
        <p className="text-[#7a6e65] text-[0.8rem] max-w-[500px] mx-auto leading-[1.8]">Our menu celebrates the breadth of Chinese regional cooking. Dishes are designed to share.</p>
      </div>

      {loading && (
        <div className="text-center py-24">
          <div className="inline-block w-8 h-8 border-2 border-[#c9a84c] border-t-transparent rounded-full mb-4" style={{ animation: "spin 0.8s linear infinite" }} />
          <p className="text-[#7a6e65] text-[0.8rem] uppercase tracking-[0.2em]">Loading menu…</p>
        </div>
      )}

      {error && !loading && (
        <div className="text-center py-24">
          <p className="text-[#c0392b] text-[0.85rem]">⚠ Could not load menu: {error}</p>
          <p className="text-[#7a6e65] text-[0.75rem] mt-2">Make sure the backend server is running on the correct port.</p>
        </div>
      )}

      {!loading && !error && active && (
        <>
          <div className="flex justify-center mb-12 flex-wrap border border-[#ddd4c2] w-fit mx-auto">
            {tabs.map(tab => (
              <button key={tab} onClick={() => setActive(tab)}
                className={`px-5 py-2.5 text-[0.62rem] uppercase tracking-[0.2em] border-r border-[#ddd4c2] last:border-r-0 cursor-pointer transition-all duration-300 font-[Josefin_Sans] ${active === tab ? "bg-[#1a1210] text-[#e0c070]" : "bg-transparent text-[#7a6e65] hover:bg-[#f7f2ea] hover:text-[#1a1210]"}`}>
                {tab}
              </button>
            ))}
          </div>

          <div className="grid gap-px bg-[#ddd4c2] border border-[#ddd4c2]" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))" }}>
            {(menu[active] || []).map(item => (
              <div key={item._id} className="bg-[#fdfaf5] p-8 hover:bg-[#f7f2ea] transition-colors duration-300">
                <div className="flex justify-between items-baseline mb-1">
                  <span className="font-[Cormorant_Garamond] text-[1.2rem] font-semibold text-[#1a1210]">{item.name}</span>
                  <span className="text-[0.85rem] text-[#c9a84c] font-light ml-4 whitespace-nowrap">${item.price}</span>
                </div>
                <div className="font-[Noto_Serif_SC] text-[0.7rem] text-[#c0392b] tracking-[0.15em] mb-2">{item.cn}</div>
                <p className="text-[0.75rem] text-[#7a6e65] leading-[1.7]">{item.desc}</p>
                {item.tag && (
                  <span className="inline-block mt-3 px-2.5 py-0.5 text-[0.55rem] uppercase tracking-[0.15em] border border-[#c0392b] text-[#c0392b]">{item.tag}</span>
                )}
                <button onClick={() => handleAdd(item.name, item.price)}
                  className={`mt-4 inline-flex items-center gap-1.5 px-4 py-1.5 text-[0.58rem] uppercase tracking-[0.15em] border cursor-pointer transition-all duration-300 font-[Josefin_Sans] bg-transparent ${added[item.name] ? "border-[#c0392b] text-[#c0392b]" : "border-[#ddd4c2] text-[#7a6e65] hover:border-[#c9a84c] hover:text-[#c9a84c]"}`}>
                  {added[item.name] ? "✓ Added" : "＋ Add to Cart"}
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

/* ─── GALLERY ───────────────────────────────────────────────── */
function Gallery() {
  const [slide, setSlide] = useState(0);
  const [spv, setSpv]     = useState(3);

  useEffect(() => {
    const fn = () => {
      if (window.innerWidth < 768) setSpv(1);
      else if (window.innerWidth < 1024) setSpv(2);
      else setSpv(3);
    };
    fn();
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  const dots = GALLERY.length - spv + 1;

  return (
    <section id="gallery" className="bg-[#1a1210] text-center px-6 md:px-16 py-24">
      <span className="block text-[0.65rem] uppercase tracking-[0.35em] text-[#e0c070] mb-2">Gallery</span>
      <span className="block font-[Noto_Serif_SC] text-[0.85rem] tracking-[0.4em] text-[#c9a84c] mb-2">餐廳風貌</span>
      <h2 className="font-[Cormorant_Garamond] text-[clamp(2.5rem,5vw,4rem)] font-light text-[#f7f2ea]">Our <em className="italic text-[#c0392b]">Pavilion</em></h2>
      <div className="w-14 h-px bg-[#c9a84c] mx-auto my-6" />
      <div className="mt-8 overflow-hidden">
        <div className="flex transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.175,1)]" style={{ transform: `translateX(-${(slide * 100) / spv}%)` }}>
          {GALLERY.map((img, i) => (
            <div key={i} className="flex-shrink-0 px-2 box-border" style={{ width: `${100 / spv}%` }}>
              <img src={img.src} alt={img.caption} className="w-full object-cover block" style={{ aspectRatio: "4/3", filter: "brightness(0.85) contrast(1.1) saturate(0.85)" }} />
              <p className="mt-2.5 text-[0.62rem] uppercase tracking-[0.2em] text-[#f7f2ea]/40 text-center">{img.caption}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="flex justify-center gap-2.5 mt-8">
        {Array.from({ length: dots }).map((_, i) => (
          <button key={i} onClick={() => setSlide(i)} className={`w-[9px] h-[9px] rounded-full border-none cursor-pointer transition-colors duration-300 ${slide === i ? "bg-[#c9a84c]" : "bg-[#f7f2ea]/20"}`} />
        ))}
      </div>
    </section>
  );
}

/* ─── CONTACT ───────────────────────────────────────────────── */
function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => setSent(false), 3000);
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <section id="contact" className="bg-[#fdfaf5] px-6 md:px-16 py-24">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
        <div>
          <span className="block text-[0.65rem] uppercase tracking-[0.35em] text-[#c0392b] mb-2">Get In Touch</span>
          <span className="block font-[Noto_Serif_SC] text-[0.85rem] tracking-[0.4em] text-[#c9a84c] mb-2">聯絡我們</span>
          <h2 className="font-[Cormorant_Garamond] text-[clamp(2.5rem,5vw,4rem)] font-light">Make a <em className="italic text-[#c0392b]">Reservation</em></h2>
          <div className="w-14 h-px bg-[#c9a84c] my-6" />
          <form onSubmit={handleSubmit} className="space-y-6">
            {[
              { id: "name",  label: "Your Name",    type: "text",  placeholder: "First & Last Name", value: form.name },
              { id: "email", label: "Email Address", type: "email", placeholder: "you@email.com",     value: form.email },
            ].map(f => (
              <div key={f.id}>
                <label className="block text-[0.62rem] uppercase tracking-[0.2em] text-[#7a6e65] mb-2">{f.label}</label>
                <input type={f.type} placeholder={f.placeholder} value={f.value}
                  onChange={e => setForm(p => ({ ...p, [f.id]: e.target.value }))}
                  className="w-full bg-transparent border-0 border-b border-[#ddd4c2] pb-2 pt-1 text-[0.9rem] text-[#1a1210] outline-none focus:border-[#c9a84c] transition-colors duration-300 font-[Josefin_Sans]" />
              </div>
            ))}
            <div>
              <label className="block text-[0.62rem] uppercase tracking-[0.2em] text-[#7a6e65] mb-2">Message / Special Request</label>
              <textarea placeholder="Allergies, occasion, party size, or special requests…" value={form.message}
                onChange={e => setForm(p => ({ ...p, message: e.target.value }))} rows={5}
                className="w-full bg-transparent border-0 border-b border-[#ddd4c2] pb-2 pt-1 text-[0.9rem] text-[#1a1210] outline-none focus:border-[#c9a84c] transition-colors duration-300 resize-y font-[Josefin_Sans]" />
            </div>
            <button type="submit" className={`px-10 py-4 text-[0.7rem] uppercase tracking-[0.2em] border-none cursor-pointer font-[Josefin_Sans] transition-colors duration-300 ${sent ? "bg-[#c9a84c] text-[#1a1210]" : "bg-[#1a1210] text-[#f7f2ea] hover:bg-[#c0392b]"}`}>
              {sent ? "Message Sent ✓" : "Send Message"}
            </button>
          </form>
        </div>
        <div>
          <h3 className="font-[Cormorant_Garamond] text-[1.6rem] font-light mb-6">Visit Us</h3>
          {[
            { icon: "📍", text: <>38 Mott Street<br />New York, NY 10013</> },
            { icon: "📞", text: "+1 (917) 463-8821" },
            { icon: "✉️", text: "ChinesePavillion@gmail.com" },
            { icon: "🕐", text: <>Tuesday – Friday: 5:30 pm – 10:30 pm<br />Saturday – Sunday: 11:30 am – 11:00 pm<br />Monday: Closed</> },
          ].map((row, i) => (
            <div key={i} className="flex gap-4 mb-5 items-start">
              <span className="text-[#c0392b] text-base mt-0.5">{row.icon}</span>
              <div className="text-[0.8rem] text-[#7a6e65] leading-[1.7]">{row.text}</div>
            </div>
          ))}
          <div className="mt-6 border border-[#ddd4c2] overflow-hidden">
            <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3024.1!2d-73.9975!3d40.7158!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c2598a6a4b4c1f%3A0x0!2sMott+St%2C+New+York%2C+NY+10013!5e0!3m2!1sen!2sus!4v1680000000000!5m2!1sen!2sus"
              title="Map" className="block w-full h-[250px] border-0" allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── FOOTER ────────────────────────────────────────────────── */
function Footer() {
  return (
    <footer className="bg-[#120c0c] text-[#f7f2ea]/55 px-6 py-16 text-center">
      <div className="font-[Cormorant_Garamond] text-[2rem] font-light text-[#f7f2ea] mb-1">Crimson Pavilion</div>
      <div className="font-[Noto_Serif_SC] text-[0.9rem] tracking-[0.5em] text-[#c9a84c] mb-6">紅亭</div>
      <p className="text-[0.65rem] uppercase tracking-[0.2em] mb-8">Modern Chinese Cuisine · New York City</p>
      <div className="flex justify-center gap-12 mb-10 flex-wrap">
        {[["Tue – Fri", "5:30 pm – 10:30 pm"], ["Sat – Sun", "11:30 am – 11:00 pm"], ["Monday", "Closed"]].map(([day, time]) => (
          <div key={day}>
            <div className="text-[0.62rem] uppercase tracking-[0.15em] text-[#e0c070] mb-1">{day}</div>
            <div className="text-[0.78rem]">{time}</div>
          </div>
        ))}
      </div>
      <div className="flex justify-center gap-6 mb-10">
        {["f", "ig", "𝕏", "wc"].map((s, i) => (
          <a key={i} href="#" className="w-[38px] h-[38px] border border-[#f7f2ea]/15 flex items-center justify-center text-[#f7f2ea]/55 no-underline text-[0.8rem] hover:bg-[#c0392b] hover:border-[#c0392b] hover:text-white transition-all duration-300">
            {s === "ig" ? (
              <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
              </svg>
            ) : s}
          </a>
        ))}
      </div>
      <div className="text-[0.65rem] border-t border-[#f7f2ea]/[0.08] pt-6 text-[#f7f2ea]/30 tracking-[0.1em]">© 2024 Crimson Pavilion. All rights reserved.</div>
    </footer>
  );
}

/* ─── CART DRAWER — places orders via API ───────────────────── */
function CartDrawer({ cart, totalPrice, onClose, onChangeQty, onRemove, onClear, open }) {
  const keys = Object.keys(cart);
  const [placing, setPlacing]   = useState(false);
  const [orderMsg, setOrderMsg] = useState(null);

  const handlePlaceOrder = async () => {
    if (keys.length === 0) return;
    setPlacing(true);
    setOrderMsg(null);
    try {
      const items = keys.map(k => ({ name: cart[k].name, price: cart[k].price, qty: cart[k].qty }));
      const result = await placeOrder({ items, totalPrice });
      setOrderMsg({ type: "success", text: `Order #${result.data._id.slice(-6).toUpperCase()} placed! Thank you.` });
      onClear();
      setTimeout(() => { setOrderMsg(null); onClose(); }, 3000);
    } catch (err) {
      setOrderMsg({ type: "error", text: `Could not place order: ${err.message}` });
    } finally {
      setPlacing(false);
    }
  };

  return (
    <>
      <div className={`fixed inset-0 bg-[#0f0808]/60 z-[1998] transition-opacity duration-300 ${open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`} onClick={onClose} />
      <div className={`fixed top-0 right-0 bottom-0 w-[420px] max-w-full bg-[#fdfaf5] z-[1999] flex flex-col shadow-2xl transition-transform duration-[380ms] ease-[cubic-bezier(0.77,0,0.175,1)] ${open ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between px-7 py-5 bg-[#1a1210] border-b border-[#ddd4c2]">
          <div>
            <div className="font-[Cormorant_Garamond] text-[1.4rem] font-light text-[#f7f2ea] tracking-wide">Your Order</div>
            <div className="font-[Noto_Serif_SC] text-[0.7rem] text-[#c9a84c] tracking-[0.3em] mt-0.5">購物車</div>
          </div>
          <button onClick={onClose} className="text-[#f7f2ea]/60 hover:text-[#e0c070] text-[1.4rem] bg-transparent border-none cursor-pointer transition-colors duration-200 leading-none px-1">✕</button>
        </div>

        <div className="flex-1 overflow-y-auto px-7 py-6">
          {orderMsg && (
            <div className={`mb-4 px-4 py-3 text-[0.75rem] tracking-[0.05em] ${orderMsg.type === "success" ? "bg-green-50 text-green-800 border border-green-200" : "bg-red-50 text-red-800 border border-red-200"}`}>
              {orderMsg.text}
            </div>
          )}
          {keys.length === 0 ? (
            <div className="text-center py-16 text-[#7a6e65] text-[0.78rem] tracking-[0.1em]">
              <div className="text-[2.5rem] mb-4 opacity-40">🥢</div>
              <p className="leading-[1.8]">Your cart is empty.<br />Browse our menu and add something delicious.</p>
            </div>
          ) : (
            keys.map(k => {
              const { name, price, qty } = cart[k];
              return (
                <div key={k} className="grid gap-y-1 py-4 border-b border-[#ddd4c2]" style={{ gridTemplateColumns: "1fr auto" }}>
                  <span className="font-[Cormorant_Garamond] text-[1.05rem] font-semibold text-[#1a1210]">{name}</span>
                  <span className="text-[0.82rem] text-[#c9a84c] font-light text-right whitespace-nowrap">${(price * qty).toFixed(2)}</span>
                  <div className="flex items-center gap-2 mt-1">
                    <button onClick={() => onChangeQty(k, -1)} className="w-[26px] h-[26px] border border-[#ddd4c2] bg-transparent cursor-pointer text-base text-[#1a1210] hover:border-[#c0392b] hover:text-[#c0392b] transition-all duration-200 flex items-center justify-center">−</button>
                    <span className="text-[0.85rem] min-w-[20px] text-center">{qty}</span>
                    <button onClick={() => onChangeQty(k, 1)} className="w-[26px] h-[26px] border border-[#ddd4c2] bg-transparent cursor-pointer text-base text-[#1a1210] hover:border-[#c0392b] hover:text-[#c0392b] transition-all duration-200 flex items-center justify-center">＋</button>
                  </div>
                  <button onClick={() => onRemove(k)} className="text-right text-[0.6rem] uppercase tracking-[0.12em] text-[#7a6e65] hover:text-[#c0392b] bg-transparent border-none cursor-pointer transition-colors duration-200 self-end">Remove</button>
                </div>
              );
            })
          )}
        </div>

        {keys.length > 0 && (
          <div className="px-7 py-5 border-t border-[#ddd4c2] bg-[#f7f2ea]">
            <div className="flex justify-between items-baseline mb-4">
              <span className="text-[0.65rem] uppercase tracking-[0.2em] text-[#7a6e65]">Order Total</span>
              <span className="font-[Cormorant_Garamond] text-[1.8rem] font-light text-[#1a1210]">${totalPrice.toFixed(2)}</span>
            </div>
            <button onClick={handlePlaceOrder} disabled={placing}
              className={`block w-full py-3.5 text-[0.68rem] uppercase tracking-[0.22em] border-none cursor-pointer transition-colors duration-300 mb-2 font-[Josefin_Sans] ${placing ? "bg-[#7a6e65] text-[#f7f2ea] cursor-not-allowed" : "bg-[#1a1210] text-[#f7f2ea] hover:bg-[#c0392b]"}`}>
              {placing ? "Placing Order…" : "Place Order"}
            </button>
            <button onClick={onClear} className="block w-full py-2.5 bg-transparent text-[#7a6e65] border border-[#ddd4c2] text-[0.62rem] uppercase tracking-[0.18em] cursor-pointer hover:border-[#c0392b] hover:text-[#c0392b] transition-all duration-300 font-[Josefin_Sans]">
              Clear Cart
            </button>
          </div>
        )}
      </div>
    </>
  );
}

/* ─── APP ROOT ──────────────────────────────────────────────── */
export default function App() {
  const { cart, totalCount, totalPrice, addItem, changeQty, removeItem, clearCart } = useCart();
  const [cartOpen, setCartOpen]     = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@300;400;600&family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Josefin+Sans:wght@200;300;400&display=swap');
        html { scroll-behavior: smooth; }
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin   { to   { transform: rotate(360deg); } }
      `}</style>
      <Navbar cartCount={totalCount} onCartOpen={() => setCartOpen(true)} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <Hero />
      <About />
      <MenuSection onAddToCart={addItem} />
      <Gallery />
      <Contact />
      <Footer />
      <CartDrawer cart={cart} totalPrice={totalPrice} open={cartOpen} onClose={() => setCartOpen(false)} onChangeQty={changeQty} onRemove={removeItem} onClear={clearCart} />
    </>
  );
}
