import { useState, useRef, useEffect } from "react";
import { CRAFTS } from "./craftsData";
import { ArrowUpRight, Plus, Trash2, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";
import ruangTamu from "./assets/room-living.jpg";
import kamar from "./assets/room-bed.jpg";
import craftStoriesImg from "./assets/stories.jpg";
import behindClayImg from "./assets/process.jpg";
import petaJateng from "./assets/Map-Jateng.jpg";

type RoomKey = "living" | "bedroom";

type PlacedItem = {
  uid: string;
  room: RoomKey;
  craftId: (typeof CRAFTS)[number]["id"];
  x: number;
  y: number;
  scale: number;
};

const ROOMS: Record<RoomKey, { label: string; image: string }> = {
  living: { label: "Ruang Tamu", image: ruangTamu },
  bedroom: { label: "Kamar", image: kamar },
};

const BASE_WIDTH = 16;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

const PROCESS_STEPS = [
  { title: "Menggali Tanah", desc: "Tanah liat dipilih dan digali dari sekitar sentra, lalu dijemur hingga kering." },
  { title: "Menguleni", desc: "Tanah direndam, disaring, lalu diuleni sampai lentur dan bebas udara." },
  { title: "Membentuk", desc: "Dibentuk di atas meja putar, teknik putaran miring, atau dicetak dan diukir tangan." },
  { title: "Mengeringkan", desc: "Hasil bentukan diangin-anginkan perlahan agar tidak retak." },
  { title: "Membakar", desc: "Dibakar di tungku kayu atau jerami, bahkan hingga suhu tinggi untuk keramik." },
  { title: "Menyelesaikan", desc: "Diberi glasir atau dihaluskan, lalu siap menemani ruang kamu." },
];

type SentraKey = "melikan" | "bayat" | "mayong";

const SENTRA: Record<
  SentraKey,
  { name: string; desc: string; works: string; x: number; y: number; labelSide: "left" | "right" }
> = {
  mayong: {
    name: "Mayong, Jepara",
    desc: "Sentra terakota, guci, dan souvenir — tak jauh dari kota ukir Jepara.",
    works: "Guci Ukir Mayong, Pot Relief Mayong",
    x: 371,
    y: 73,
    labelSide: "right",
  },
  melikan: {
    name: "Melikan, Klaten",
    desc: "Desa gerabah dengan teknik putaran miring yang langka — konon diwariskan sejak era Sunan Pandanaran.",
    works: "Kendi Melikan, Kuali Tanah",
    x: 329,
    y: 231,
    labelSide: "right",
  },
  bayat: {
    name: "Bayat, Klaten",
    desc: "Pusat keramik yang memadukan bentuk tradisional dan glasir dekoratif modern.",
    works: "Vas Glasir Bayat, Set Cangkir Bayat",
    x: 352,
    y: 252,
    labelSide: "right",
  },
};

const SENTRA_POS: Record<SentraKey, { px: number; py: number }> = {
  mayong: { px: 70, py: 22 },
  melikan: { px: 62, py: 70 },
  bayat: { px: 66, py: 74 },
};

export default function App() {
  const [activeTab, setActiveTab] = useState<"home" | "explore" | "simulation" | "stories" | "process">("home");
  const [activeCraftIndex, setActiveCraftIndex] = useState(0);
  const [activeSentra, setActiveSentra] = useState<SentraKey>("melikan"); 
  const activeCraft = CRAFTS[activeCraftIndex] || CRAFTS[0];  

  const [fCategory, setFCategory] = useState("Semua");
const [fFunction, setFFunction] = useState("Semua");
const [fRegion, setFRegion] = useState("Semua");

const uniq = (arr: string[]) => ["Semua", ...Array.from(new Set(arr))];
const categoryOptions = uniq(CRAFTS.map((c) => c.category));
const functionOptions = uniq(CRAFTS.map((c) => c.functionType));
const regionOptions = uniq(CRAFTS.map((c) => c.region));

const filteredCrafts = CRAFTS.filter(
  (c) =>
    (fCategory === "Semua" || c.category === fCategory) &&
    (fFunction === "Semua" || c.functionType === fFunction) &&
    (fRegion === "Semua" || c.region === fRegion)
);

  // pindah halaman (+ scroll ke bagian tertentu bila ada)
  const goTo = (tab: "home" | "explore" | "simulation" | "stories" | "process", sectionId?: string) => {
    setActiveTab(tab);
    setTimeout(() => {
      if (sectionId) {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 50);
  };

  // ---- carousel hero ----
  const [heroPos, setHeroPos] = useState(1); // posisi di deretan slide (ada klon di awal & akhir)
  const [heroAnimate, setHeroAnimate] = useState(true);
  const [heroPaused, setHeroPaused] = useState(false);
  const [heroInfoOpen, setHeroInfoOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const total = CRAFTS.length;
  const heroIndex = (heroPos - 1 + total) % total; // indeks kerajinan asli (0..total-1)
  const heroCraft = CRAFTS[heroIndex];

  // deretan slide: [klon terakhir, ...semua, klon pertama]
  const heroSlides = [CRAFTS[total - 1], ...CRAFTS, CRAFTS[0]];

  const nextHero = () => {
    setHeroAnimate(true);
    setHeroPos((p) => Math.min(p + 1, total + 1));
    setHeroInfoOpen(false);
  };
  const prevHero = () => {
    setHeroAnimate(true);
    setHeroPos((p) => Math.max(p - 1, 0));
    setHeroInfoOpen(false);
  };
  const goHero = (i: number) => {
    setHeroAnimate(true);
    setHeroPos(i + 1);
    setHeroInfoOpen(false);
  };

  // setelah animasi selesai di slide klon, lompat diam-diam ke slide asli
  const handleHeroTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (heroPos === total + 1) {
      setHeroAnimate(false);
      setHeroPos(1);
    } else if (heroPos === 0) {
      setHeroAnimate(false);
      setHeroPos(total);
    }
  };

  // geser otomatis (hanya saat di Beranda)
  useEffect(() => {
    if (heroPaused || heroInfoOpen || activeTab !== "home") return;
    const timer = setInterval(() => {
      setHeroAnimate(true);
      setHeroPos((p) => Math.min(p + 1, total + 1));
    }, 4000);
    return () => clearInterval(timer);
  }, [heroPaused, heroInfoOpen, activeTab, total]);

  // rapikan posisi saat kembali ke Beranda
  useEffect(() => {
    if (activeTab !== "home") return;
    setHeroAnimate(false);
    setHeroPos((p) => (p === 0 ? total : p === total + 1 ? 1 : p));
  }, [activeTab, total]);

  // swipe di layar sentuh
  const handleHeroTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleHeroTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (diff < -50) nextHero();
    if (diff > 50) prevHero();
    touchStartX.current = null;
  };

  const [room, setRoom] = useState<RoomKey>("living");
  const [placed, setPlaced] = useState<PlacedItem[]>([]);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ uid: string; offX: number; offY: number } | null>(null);

  const roomItems = placed.filter((p) => p.room === room);
  const selectedItem = roomItems.find((p) => p.uid === selectedUid) || null;

  const changeRoom = (r: RoomKey) => {
    setRoom(r);
    setSelectedUid(null);
  };

  const addCraft = (craftId: PlacedItem["craftId"]) => {
    const uid = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    // posisi sedikit acak supaya objek tidak menumpuk persis
    const x = 50 + (Math.random() * 30 - 15);
    const y = 65 + (Math.random() * 16 - 8);
    setPlaced((prev) => [...prev, { uid, room, craftId, x, y, scale: 100 }]);
    setSelectedUid(uid);
  };

  const removeItem = (uid: string) => {
    setPlaced((prev) => prev.filter((p) => p.uid !== uid));
    if (selectedUid === uid) setSelectedUid(null);
  };

  const resetAll = () => {
    setPlaced([]);
    setSelectedUid(null);
  };

  const updateScale = (scale: number) => {
    if (!selectedUid) return;
    setPlaced((prev) => prev.map((p) => (p.uid === selectedUid ? { ...p, scale } : p)));
  };

  // ---- geser objek (drag) ----
  const handleItemPointerDown = (e: React.PointerEvent<HTMLDivElement>, item: PlacedItem) => {
    e.preventDefault();
    const rect = stageRef.current!.getBoundingClientRect();
    setSelectedUid(item.uid);
    dragRef.current = {
      uid: item.uid,
      offX: ((e.clientX - rect.left) / rect.width) * 100 - item.x,
      offY: ((e.clientY - rect.top) / rect.height) * 100 - item.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const rect = stageRef.current!.getBoundingClientRect();
    const x = clamp(((e.clientX - rect.left) / rect.width) * 100 - drag.offX, 0, 100);
    const y = clamp(((e.clientY - rect.top) / rect.height) * 100 - drag.offY, 0, 100);
    setPlaced((prev) => prev.map((p) => (p.uid === drag.uid ? { ...p, x, y } : p)));
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  return (
    <div className="min-h-screen bg-[#F8F5F0] text-[#241C18]">
{/* Editorial Navigation */}
<header className="sticky top-0 z-50 bg-[#F8F5F0]/90 backdrop-blur-md border-b border-[#E7DFD5]">
  <div className="max-w-7xl mx-auto px-6 h-24 flex items-center justify-between">
    <button onClick={() => goTo("home")} className="flex items-center gap-3 text-left">
      <img src="/logo.svg" alt="Logo TANA" className="h-12 w-auto" />
      <div>
        <span className="font-serif text-3xl font-bold tracking-[0.2em] text-[#8E4426]">TANA</span>
        <span className="block text-[9px] tracking-[0.3em] uppercase text-[#8A796E] font-medium">Crafted by Earth</span>
      </div>
    </button>

    <nav className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1 sm:gap-x-6 text-xs tracking-widest uppercase font-semibold">
      {(
        [
          { key: "explore", label: "Jelajahi" },
          { key: "stories", label: "Cerita Perajin" },
          { key: "process", label: "Proses Pembuatan" },
          { key: "simulation", label: "Simulasi Ruang" },
        ] as const
      ).map((item) => (
        <button
          key={item.key}
          onClick={() => goTo(item.key)}
          className={`pb-1 border-b-2 transition-all ${
            activeTab === item.key
              ? "border-[#8E4426] text-[#8E4426]"
              : "border-transparent text-[#6B5A4E] hover:text-[#8E4426]"
          }`}
        >
          {item.label}
        </button>
      ))}
    </nav>
  </div>
</header>

      {/* BERANDA EDITORIAL */}
      {activeTab === "home" && (
        <>
          {/* Hero Section */}
          <section className="relative px-6 py-12 lg:py-24 max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center min-h-[75vh]">
              <div className="animate-rise space-y-6">
                <span className="text-[11px] font-bold tracking-[0.25em] text-[#8E4426] uppercase">
                  Kerajinan Tanah Liat · Jawa Tengah
                </span>
                <h1 className="text-6xl sm:text-7xl lg:text-8xl font-serif font-light leading-[0.95] text-[#241C18]">
                  Dari tanah,<br />
                  <span className="italic font-normal text-[#8E4426]">untuk</span> rumah.
                </h1>
                <p className="text-[#6B5A4E] text-lg max-w-md font-light leading-relaxed">
                  TANA memperkenalkan proses, perajin, dan narasi di balik gerabah serta keramik tradisional Jawa Tengah — agar warisan leluhur tetap bernafas di ruang kontemporer.
                </p>
                <div className="pt-4 flex flex-wrap gap-4">
                  <button
                    onClick={() => goTo("explore")}
                    className="px-8 py-4 bg-[#8E4426] text-white text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#241C18] transition-all flex items-center gap-2"
                  >
                    Jelajahi kerajinan <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => goTo("process")}
                    className="px-8 py-4 border border-[#241C18]/30 text-[#241C18] text-xs uppercase tracking-[0.2em] font-semibold hover:border-[#8E4426] hover:text-[#8E4426] transition-all"
                  >
                    Lihat Proses
                  </button>
                </div>
              </div>

              {/* Hero Carousel */}
              <div className="w-full max-w-sm mx-auto lg:mx-0 lg:justify-self-center">
                <div
                  className="relative aspect-[4/5] overflow-hidden rounded-sm bg-[#EFEAE2] shadow-2xl select-none"
                  onMouseEnter={() => setHeroPaused(true)}
                  onMouseLeave={() => setHeroPaused(false)}
                  onTouchStart={handleHeroTouchStart}
                  onTouchEnd={handleHeroTouchEnd}
                >
                  {/* Deretan slide */}
                  <div
                    className={`flex h-full ${heroAnimate ? "transition-transform duration-700 ease-in-out" : ""}`}
                    style={{ transform: `translateX(-${heroPos * 100}%)` }}
                    onTransitionEnd={handleHeroTransitionEnd}
                  >
                    {heroSlides.map((craft, i) => (
                      <button
                        key={`${craft.id}-${i}`}
                        onClick={() => setHeroInfoOpen(true)}
                        aria-label={`Lihat informasi ${craft.name}`}
                        className="relative w-full h-full shrink-0 flex items-center justify-center bg-[#EFEAE2] p-6 cursor-pointer"
                      >
                        <img
                          src={craft.image}
                          alt={craft.name}
                          draggable={false}
                          className="max-w-full max-h-full object-contain"
                        />
                      </button>
                    ))}
                  </div>

                  {/* Label kategori */}
                  <div className="absolute top-4 left-4 bg-[#1C1613]/85 px-3 py-1 text-[10px] tracking-widest uppercase text-[#E3A57F] pointer-events-none">
                    {heroCraft.category}
                  </div>

                  {/* Titik indikator */}
                  <div className="absolute top-4 right-4 flex gap-1.5">
                    {CRAFTS.map((craft, i) => (
                      <button
                        key={craft.id}
                        onClick={() => goHero(i)}
                        aria-label={`Lihat ${craft.name}`}
                        className={`h-1.5 rounded-full transition-all ${i === heroIndex ? "w-6 bg-[#8E4426]" : "w-1.5 bg-[#8E4426]/30 hover:bg-[#8E4426]/60"
                          }`}
                      />
                    ))}
                  </div>

                  {/* Tombol panah */}
                  <button
                    onClick={prevHero}
                    aria-label="Sebelumnya"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center bg-white/85 hover:bg-white text-[#241C18] transition-all"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={nextHero}
                    aria-label="Berikutnya"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center bg-white/85 hover:bg-white text-[#241C18] transition-all"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  {/* Nama kerajinan (klik untuk info) */}
                  {!heroInfoOpen && (
                    <button
                      onClick={() => setHeroInfoOpen(true)}
                      className="absolute bottom-4 left-4 right-4 bg-[#241C18]/85 backdrop-blur-md px-4 py-3 text-left text-white flex justify-between items-center"
                    >
                      <div className="min-w-0">
                        <span className="block text-[10px] tracking-widest uppercase text-stone-300">
                          {heroCraft.region}
                        </span>
                        <span className="block font-serif text-lg truncate">{heroCraft.name}</span>
                      </div>
                      <span className="text-[10px] tracking-widest uppercase text-[#E3A57F] shrink-0 ml-3">
                        Info
                      </span>
                    </button>
                  )}

                  {/* Panel informasi */}
                  {heroInfoOpen && (
                    <div className="absolute inset-0 bg-[#1C1613]/95 text-white p-6 flex flex-col overflow-y-auto">
                      <button
                        onClick={() => setHeroInfoOpen(false)}
                        aria-label="Tutup informasi"
                        className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center bg-white/10 hover:bg-white/20 text-lg leading-none"
                      >
                        ×
                      </button>
                      <span className="text-[10px] tracking-[0.25em] uppercase text-[#E3A57F]">
                        {heroCraft.category} · {heroCraft.functionType}
                      </span>
                      <h3 className="font-serif text-2xl mt-2 pr-8">{heroCraft.name}</h3>
                      <p className="text-sm text-[#C9BFB5] leading-relaxed mt-3">{heroCraft.desc}</p>

                      <div className="space-y-3 pt-4 mt-4 border-t border-white/10 text-xs">
                        <div>
                          <span className="text-white/40 uppercase tracking-widest block text-[10px]">Daerah Asal</span>
                          <span className="font-medium">{heroCraft.region}</span>
                        </div>
                        <div>
                          <span className="text-white/40 uppercase tracking-widest block text-[10px]">Teknik Pembuatan</span>
                          <span className="font-medium">{heroCraft.technique}</span>
                        </div>
                        <div>
                          <span className="text-white/40 uppercase tracking-widest block text-[10px]">Perajin</span>
                          <span className="font-medium">{heroCraft.artisan}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Dark Ink Section: Object Explorer */}
          <section id="object-explorer" className="bg-[#1C1613] text-[#F8F5F0] py-24 px-6 mt-16">
            <div className="max-w-7xl mx-auto space-y-12">
              <div>
                <h2 className="text-4xl sm:text-6xl font-serif mt-2">Pilih sebuah karya.</h2>
              </div>

              <div className="grid lg:grid-cols-[1fr_1.3fr_1fr] gap-10 items-center">
                {/* List selector */}
                <div className="space-y-2">
                  {CRAFTS.map((craft, idx) => (
                    <button
                      key={craft.id}
                      onClick={() => setActiveCraftIndex(idx)}
                      className={`w-full text-left py-4 px-2 border-b border-white/10 font-serif text-2xl transition-all flex justify-between items-center ${activeCraftIndex === idx
                        ? "text-[#C27D56] pl-4 border-[#C27D56]"
                        : "text-white/50 hover:text-white"
                        }`}
                    >
                      <span>{craft.name}</span>
                      {activeCraftIndex === idx && <span className="text-xs font-sans tracking-widest uppercase">Aktif</span>}
                    </button>
                  ))}
                </div>

                {/* Big Preview Photo */}
                <div className="aspect-[4/5] bg-stone-900 rounded-sm overflow-hidden shadow-2xl relative">
                  <img
                    src={activeCraft.image}
                    alt={activeCraft.name}
                    className="w-full h-full object-cover transition-all duration-500"
                  />
                  <div className="absolute top-4 left-4 bg-[#1C1613]/90 px-3 py-1 text-[10px] tracking-widest uppercase text-[#C27D56]">
                    {activeCraft.category}
                  </div>
                </div>

                {/* Details Panel */}
                <div className="space-y-6 text-sm text-[#C9BFB5] leading-relaxed">
                  <h3 className="font-serif text-3xl text-white font-normal">{activeCraft.name}</h3>
                  <p>{activeCraft.desc}</p>
                  <div className="space-y-3 pt-4 border-t border-white/10 text-xs">
                    <div>
                      <span className="text-white/40 uppercase tracking-widest block text-[10px]">Daerah Asal</span>
                      <span className="text-white font-medium">{activeCraft.region}</span>
                    </div>
                    <div>
                      <span className="text-white/40 uppercase tracking-widest block text-[10px]">Teknik Pembuatan</span>
                      <span className="text-white font-medium">{activeCraft.technique}</span>
                    </div>
                    <div>
                      <span className="text-white/40 uppercase tracking-widest block text-[10px]">Perajin</span>
                      <span className="text-white font-medium">{activeCraft.artisan}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-[#F6EEE3] py-20 px-6">
            <div className="max-w-5xl mx-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  title: "Cerita Perajin",
                  sub: "Perajin dan desa asalnya.",
                  img: craftStoriesImg,
                  onClick: () => goTo("stories"),
                },
                {
                  title: "Proses pembuatan",
                  sub: "Perjalanan tanah menjadi karya.",
                  img: behindClayImg,
                  onClick: () => goTo("process"),
                },
                {
                  title: "Simulasi Ruangan",
                  sub: "Tradisi di ruang modern.",
                  img: ruangTamu,
                  onClick: () => goTo("simulation"),
                },
              ].map((card) => (
                <button key={card.title} onClick={card.onClick} className="group text-left">
                  <div className="aspect-[3/4] overflow-hidden bg-[#EAE3D9]">
                    <img
                      src={card.img}
                      alt={card.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  <h3 className="font-serif text-2xl mt-4 text-[#241C18] group-hover:text-[#8E4426] transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-xs text-[#8E4426] mt-1">{card.sub} →</p>
                </button>
              ))}
            </div>
          </section>
        </>
      )}

{activeTab === "explore" && (
  <section className="max-w-6xl mx-auto px-6 py-16">
    <h2 className="text-5xl sm:text-6xl font-serif mt-4 text-[#241C18]">Katalog kerajinan tanah liat.</h2>
    <p className="text-[#6B5A4E] mt-5">Saring berdasarkan jenis, fungsi, dan daerah asal.</p>

    {/* Filter */}
    <div className="mt-10 border-y border-[#E0D7CC] py-6 space-y-4">
      {[
        { label: "Jenis", options: categoryOptions, value: fCategory, set: setFCategory },
        { label: "Fungsi", options: functionOptions, value: fFunction, set: setFFunction },
        { label: "Daerah", options: regionOptions, value: fRegion, set: setFRegion },
      ].map((row) => (
        <div key={row.label} className="flex flex-wrap items-center gap-2">
          <span className="w-20 text-[10px] tracking-[0.25em] uppercase text-[#B4532F]">{row.label}</span>
          {row.options.map((opt) => (
            <button
              key={opt}
              onClick={() => row.set(opt)}
              className={`px-3 py-1.5 text-[11px] border transition-all ${
                row.value === opt
                  ? "bg-[#B4532F] border-[#B4532F] text-white"
                  : "border-[#DCC9B6] text-[#241C18] hover:border-[#B4532F]"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      ))}
    </div>

    <p className="text-[11px] text-[#6B5A4E] mt-6">{filteredCrafts.length} karya ditemukan</p>

    {/* Grid kartu */}
    {filteredCrafts.length === 0 ? (
      <p className="text-sm text-[#8A796E] py-20 text-center">Tidak ada karya yang cocok dengan filter ini.</p>
    ) : (
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        {filteredCrafts.map((craft) => (
          <div key={craft.id}>
            <div className="bg-[#FDF5EC] p-5">
              <div className="aspect-square bg-white flex items-center justify-center">
                <img src={craft.image} alt={craft.name} className="w-full h-full object-contain" />
              </div>
            </div>
            <div className="mt-4 space-y-1">
              <div className="text-[9px] tracking-[0.25em] uppercase text-[#B4532F]">
                {craft.category} · {craft.functionType}
              </div>
              <h3 className="font-serif text-2xl text-[#241C18]">{craft.name}</h3>
              <div className="text-xs text-[#6B5A4E]">{craft.region}</div>
              <p className="text-xs text-[#241C18] leading-relaxed pt-1">{craft.desc}</p>
            </div>
          </div>
        ))}
      </div>
    )}
  </section>
)}

{/* CRAFT STORIES */}
{activeTab === "stories" && (
  <>
    {/* Judul halaman */}
    <section className="max-w-6xl mx-auto px-6 pt-20 pb-16">
      <h2 className="text-5xl sm:text-7xl font-serif font-light mt-4 text-[#241C18]">
        Tangan, desa, dan <span className="italic text-[#B4532F]">ingatan</span>.
      </h2>
      <p className="text-[#6B5A4E] mt-6">Setiap benda menyimpan nama perajin dan tanah tempat ia lahir.</p>
    </section>

    {/* Peta sentra */}
    <section id="peta-sentra" className="bg-[#EADBC8] py-16 px-6">
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
        {/* Teks */}
        <div>
          <span className="text-[10px] tracking-[0.25em] text-[#B4532F] uppercase font-semibold">
            04 — Craft Map
          </span>
          <h3 className="text-4xl sm:text-5xl font-serif mt-3 text-[#241C18]">Peta sentra kerajinan.</h3>

<div key={activeSentra} className="animate-fade-slide">
  <h4 className="font-serif text-3xl text-[#B4532F] mt-8">{SENTRA[activeSentra].name}</h4>
  <p className="text-[#6B5A4E] mt-3 leading-relaxed">{SENTRA[activeSentra].desc}</p>
  <p className="text-sm text-[#241C18] mt-4">Karya: {SENTRA[activeSentra].works}</p>
</div>
        </div>

        {/* Peta */}
        <div className="bg-[#F8F1E7] p-0">
<div className="relative bg-[#F8F1E7] animate-fade-slide">
  <img
    src={petaJateng}
    alt="Peta sentra kerajinan Jawa Tengah"
    draggable={false}
    className="w-full h-auto block select-none"
  />

{(Object.keys(SENTRA) as SentraKey[]).map((key, idx) => {
  const s = SENTRA[key];
  const pos = SENTRA_POS[key];
  const active = key === activeSentra;
  return (
    <button
      key={key}
      onClick={() => setActiveSentra(key)}
      aria-label={s.name}
      className="group absolute flex items-center gap-2 -translate-x-1/2 -translate-y-1/2 p-2"
      style={{ left: `${pos.px}%`, top: `${pos.py}%` }}
    >
      <span className="relative flex items-center justify-center">
        {active && (
          <span className="absolute inline-flex h-full w-full rounded-full bg-[#B4532F] opacity-40 animate-ping" />
        )}
        <span
          className={`relative block rounded-full transition-all duration-300 group-hover:scale-125 animate-pop ${
            active ? "w-4 h-4 bg-[#B4532F] ring-4 ring-[#B4532F]/25" : "w-3 h-3 bg-[#34452F]"
          }`}
          style={{ animationDelay: `${300 + idx * 180}ms` }}
        />
      </span>

      <span
        className={`text-[11px] text-[#241C18] whitespace-nowrap transition-all duration-300 animate-fade-slide group-hover:translate-x-0.5 ${
          active ? "font-bold" : "font-medium"
        }`}
        style={{ animationDelay: `${450 + idx * 180}ms` }}
      >
        {s.name}
      </span>
    </button>
  );
})}
</div>
        </div>
      </div>
    </section>

    {/* Daftar perajin per karya */}
    <section className="max-w-5xl mx-auto px-6 py-20 space-y-10">
      {CRAFTS.map((craft, i) => (
        <div
          key={craft.id}
          className={`grid md:grid-cols-2 gap-8 items-center ${i % 2 === 1 ? "md:[&>*:first-child]:order-2" : ""}`}
        >
          <div className="aspect-[4/3] bg-[#EAE3D9] overflow-hidden">
            <img src={craft.image} alt={craft.name} className="w-full h-full object-contain p-6" />
          </div>
          <div className="space-y-3">
            <span className="text-[10px] tracking-widest uppercase text-[#8A796E]">{craft.region}</span>
            <h3 className="font-serif text-3xl">{craft.name}</h3>
            <p className="text-sm text-[#6B5A4E] leading-relaxed">{craft.desc}</p>
            <p className="text-xs">
              <span className="text-[#8A796E] uppercase tracking-widest text-[10px] block">Perajin</span>
              <span className="font-medium">{craft.artisan}</span>
            </p>
          </div>
        </div>
      ))}
    </section>
  </>
)}

      {/* BEHIND THE CLAY */}
      {activeTab === "process" && (
        <section className="max-w-5xl mx-auto px-6 py-16 space-y-12">
          <div className="text-center max-w-xl mx-auto space-y-3">
            <h2 className="text-5xl font-serif font-light">Perjalanan tanah menjadi karya.</h2>
            <p className="text-[#6B5A4E] text-sm">Enam tahap dari tanah mentah hingga siap dipajang.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {PROCESS_STEPS.map((step, i) => (
              <div key={step.title} className="bg-[#EFEAE2] border border-[#E0D7CC] p-6 space-y-2">
                <span className="font-serif text-4xl text-[#8E4426]">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="font-serif text-xl">{step.title}</h3>
                <p className="text-xs text-[#6B5A4E] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <button
              onClick={() => goTo("simulation")}
              className="px-8 py-4 bg-[#8E4426] text-white text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#241C18] transition-all"
            >
              Coba di Ruanganmu
            </button>
          </div>
        </section>
      )}

      {/* SIMULASI RUANG */}
      {activeTab === "simulation" && (
        <section className="max-w-7xl mx-auto px-6 py-10">
          <div className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">

            {/* ====== AREA RUANGAN ====== */}
            <div
              ref={stageRef}
              className="relative aspect-[3/2] overflow-hidden bg-stone-200 select-none touch-none"
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onPointerDown={(e) => {
                // klik area kosong = batal pilih objek
                if (e.target === e.currentTarget) setSelectedUid(null);
              }}
            >
              <img
                src={ROOMS[room].image}
                alt={ROOMS[room].label}
                draggable={false}
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              />

              <div className="absolute top-4 left-4 bg-white/90 px-3 py-1 text-xs text-[#241C18]">
                {roomItems.length} objek · {ROOMS[room].label}
              </div>

              {roomItems.map((item) => {
                const craft = CRAFTS.find((c) => c.id === item.craftId);
                if (!craft) return null;
                const isSelected = item.uid === selectedUid;
                return (
                  <div
                    key={item.uid}
                    onPointerDown={(e) => handleItemPointerDown(e, item)}
                    className={`absolute cursor-grab active:cursor-grabbing touch-none ${isSelected ? "outline outline-2 outline-[#7A2E12]" : ""
                      }`}
                    style={{
                      left: `${item.x}%`,
                      top: `${item.y}%`,
                      width: `${(BASE_WIDTH * item.scale) / 100}%`,
                      transform: "translate(-50%, -50%)",
                      zIndex: isSelected ? 20 : 10,
                    }}
                  >
                    <img
                      src={craft.image}
                      alt={craft.name}
                      draggable={false}
                      className="w-full aspect-square object-contain pointer-events-none drop-shadow-xl"
                    />
                  </div>
                );
              })}
            </div>

            {/* ====== PANEL KANAN ====== */}
            <div className="space-y-8">

              {/* Pilih ruangan */}
              <div>
                <h3 className="text-[11px] tracking-[0.25em] uppercase text-[#B4532F] mb-3">Ruangan</h3>
                <div className="grid grid-cols-2 gap-3">
                  {(Object.keys(ROOMS) as RoomKey[]).map((key) => (
                    <button
                      key={key}
                      onClick={() => changeRoom(key)}
                      className={`py-3 text-sm font-medium border transition-all ${room === key
                        ? "bg-[#B4532F] border-[#B4532F] text-white"
                        : "bg-white/60 border-[#E0D7CC] text-[#241C18] hover:bg-white"
                        }`}
                    >
                      {ROOMS[key].label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Pilih kerajinan (klik + untuk menambah, boleh berkali-kali) */}
              <div>
                <h3 className="text-[11px] tracking-[0.25em] uppercase text-[#B4532F] mb-3">Kerajinan</h3>
                <div className="grid grid-cols-3 gap-3">
                  {CRAFTS.map((craft) => (
                    <button
                      key={craft.id}
                      onClick={() => addCraft(craft.id)}
                      title={`Tambah ${craft.name}`}
                      className="relative aspect-square bg-white/60 border border-[#E0D7CC] hover:border-[#B4532F] p-1 transition-all"
                    >
                      <img src={craft.image} alt={craft.name} className="w-full h-full object-contain" />
                      <span className="absolute top-0 right-0 bg-white p-0.5">
                        <Plus className="w-4 h-4" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Daftar objek di ruangan */}
              <div>
                <h3 className="text-[11px] tracking-[0.25em] uppercase text-[#B4532F] mb-3">
                  Di Ruangan · {roomItems.length}
                </h3>
                {roomItems.length === 0 ? (
                  <p className="text-xs text-[#8A796E]">Belum ada objek. Tekan + pada kerajinan untuk menambahkan.</p>
                ) : (
                  <div className="space-y-2">
                    {roomItems.map((item) => {
                      const craft = CRAFTS.find((c) => c.id === item.craftId);
                      if (!craft) return null;
                      return (
                        <div key={item.uid} className="flex gap-2">
                          <button
                            onClick={() => setSelectedUid(item.uid)}
                            className={`flex-1 flex items-center gap-3 p-1.5 text-left text-sm font-medium transition-all ${item.uid === selectedUid
                              ? "bg-[#B4532F] text-white"
                              : "bg-white/60 hover:bg-white text-[#241C18]"
                              }`}
                          >
                            <img src={craft.image} alt={craft.name} className="w-7 h-7 object-contain bg-white" />
                            <span className="truncate">{craft.name}</span>
                          </button>
                          <button
                            onClick={() => removeItem(item.uid)}
                            title="Hapus"
                            className="w-10 flex items-center justify-center border border-[#E0D7CC] bg-white/60 hover:bg-white"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Slider ukuran (untuk objek yang dipilih) */}
              <div>
                <h3 className="text-[11px] tracking-[0.25em] uppercase text-[#B4532F] mb-3">
                  Ukuran · {selectedItem ? selectedItem.scale : 100}%
                </h3>
                <input
                  type="range"
                  min="40"
                  max="200"
                  value={selectedItem ? selectedItem.scale : 100}
                  disabled={!selectedItem}
                  onChange={(e) => updateScale(Number(e.target.value))}
                  className="w-full accent-[#B4532F] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                />
                {!selectedItem && (
                  <p className="text-[11px] text-[#8A796E] mt-1">Pilih satu objek dulu untuk mengubah ukurannya.</p>
                )}
              </div>

              <button
                onClick={resetAll}
                className="flex items-center gap-2 px-4 py-2.5 text-sm border border-[#E0D7CC] bg-white/60 hover:bg-white"
              >
                <RotateCcw className="w-4 h-4" /> Atur ulang semua
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-[#1F1410] text-[#E9DFD3]">
        <div className="max-w-5xl mx-auto px-6 py-14 grid gap-10 sm:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <button onClick={() => goTo("home")} className="font-serif text-4xl tracking-[0.25em] text-[#F6EEE3]">
              TANA
            </button>
            <p className="text-xs text-[#C9BFB5] mt-4 max-w-xs leading-relaxed">
              Crafted by Earth — kerajinan tanah liat Jawa Tengah untuk kehidupan modern.
            </p>
          </div>

          <div>
            <h4 className="text-[10px] tracking-[0.3em] uppercase text-[#B4532F] mb-4">Sentra</h4>
            <ul className="space-y-1.5 text-xs">
              {["Melikan, Klaten", "Bayat, Klaten", "Mayong, Jepara"].map((s) => (
                <li key={s}>
                  <button onClick={() => goTo("stories")} className="hover:text-[#E3A57F] transition-colors">
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] tracking-[0.3em] uppercase text-[#B4532F] mb-4"></h4>
            <ul className="space-y-1.5 text-xs">
<li><button onClick={() => goTo("explore")} className="hover:text-[#E3A57F] transition-colors">Jelajahi</button></li>
<li><button onClick={() => goTo("stories")} className="hover:text-[#E3A57F] transition-colors">Cerita Perajin</button></li>
<li><button onClick={() => goTo("process")} className="hover:text-[#E3A57F] transition-colors">Proses Pembuatan</button></li>
<li><button onClick={() => goTo("simulation")} className="hover:text-[#E3A57F] transition-colors">Simulasi Ruang</button></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 py-4 text-center text-[11px] text-[#C9BFB5]">
          © 2026 TANA · Dibuat dengan tanah, air, api, dan tangan.
        </div>
      </footer>
    </div>
  );
}
