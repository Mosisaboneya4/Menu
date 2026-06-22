import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import {
  ArrowLeft,
  Clock,
  Flame,
  MessageCircle,
  Phone,
  Search,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  Language,
  PUBLIC_PAGE_TRANSLATIONS,
} from "@/lib/public-page-translations";

const searchSchema = z.object({
  table: z.string().optional(),
});

const languages = ["en", "am", "om"] as const;

export const Route = createFileRoute("/menu/$restaurantId")({
  ssr: false,
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Menu — MenuFlow" },
      { name: "description", content: "Scan, browse and order — the digital menu reimagined." },
    ],
  }),
  component: MenuRouteWrapper,
});

function MenuRouteWrapper() {
  const { restaurantId } = Route.useParams();
  const { table } = Route.useSearch();
  return <MenuPageContent restaurantId={restaurantId} table={table} />;
}

type Restaurant = {
  id: string;
  business_name: string;
  tagline: string | null;
  description: string | null;
  logo_url: string | null;
  phone: string | null;
  address: string | null;
  currency: string;
  opening_hours: string | null;
  is_open: boolean;
  whatsapp_number: string | null;
};

type Category = {
  id: string;
  name: string;
  display_order: number;
};

type MenuItem = {
  id: string;
  category_id: string;
  item_name: string;
  description: string | null;
  ingredients: string | null;
  price: number;
  discount_price: number | null;
  image_url: string | null;
  is_available: boolean;
  is_featured: boolean;
  spicy_level: number;
  prep_time_minutes: number | null;
  calories: number | null;
};

function formatPrice(value: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `$${value.toFixed(2)}`;
  }
}

function useMenuData(restaurantId: string) {
  return useQuery({
    queryKey: ["menu", restaurantId],
    queryFn: async () => {
      const [r, c, m] = await Promise.all([
        supabase.from("restaurants").select("*").eq("id", restaurantId).maybeSingle(),
        supabase
          .from("categories")
          .select("*")
          .eq("restaurant_id", restaurantId)
          .order("display_order"),
        supabase
          .from("menu_items")
          .select("*")
          .eq("restaurant_id", restaurantId)
          .order("is_featured", { ascending: false })
          .order("item_name"),
      ]);
      if (r.error) throw r.error;
      if (c.error) throw c.error;
      if (m.error) throw m.error;
      return {
        restaurant: r.data as Restaurant | null,
        categories: (c.data ?? []) as Category[],
        items: (m.data ?? []).map((i) => ({ ...i, price: Number(i.price), discount_price: i.discount_price == null ? null : Number(i.discount_price) })) as MenuItem[],
      };
    },
  });
}

type MenuPageProps = {
  restaurantId: string;
  table?: string;
};

export function MenuPageContent({ restaurantId, table }: MenuPageProps) {
  const { data, isLoading, error } = useMenuData(restaurantId);

  const [language, setLanguage] = useState<Language>("en");
  const t = PUBLIC_PAGE_TRANSLATIONS[language];

  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [openItem, setOpenItem] = useState<MenuItem | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      const raw = localStorage.getItem("menuflow:favs");
      if (raw) setFavorites(new Set(JSON.parse(raw)));
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("menuflow:favs", JSON.stringify(Array.from(favorites)));
    } catch {}
  }, [favorites]);

  const toggleFav = (id: string) => {
    setFavorites((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    return data.items.filter((i) => {
      const inCat = activeCategory === "all" || i.category_id === activeCategory;
      if (!inCat) return false;
      if (!q) return true;
      return (
        i.item_name.toLowerCase().includes(q) ||
        (i.description ?? "").toLowerCase().includes(q) ||
        (i.ingredients ?? "").toLowerCase().includes(q)
      );
    });
  }, [data, activeCategory, query]);

  if (isLoading) return <MenuSkeleton />;
  if (error || !data?.restaurant) return <ErrorState />;

  const { restaurant, categories, items } = data;
  const featured = items.filter((i) => i.is_featured).slice(0, 6);

  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Sticky header */}
      <header className="sticky top-0 z-40 glass-card border-b border-border/60">
        <div className="mx-auto max-w-3xl px-4 py-3">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/15 via-primary-glow/10 to-transparent p-4 sm:p-5">
            <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-primary/20 blur-3xl" />
            <span className="chip bg-background/70 text-foreground/70 backdrop-blur">
              <Sparkles className="h-3 w-3" />
              {restaurant.tagline ?? t.welcomeFallback}
            </span>
            <h2 className="mt-3 text-xl font-bold tracking-tight sm:text-2xl">
              {restaurant.business_name}
            </h2>
            <p className="mt-2 text-sm font-semibold text-foreground">
              {t.heroTitle}
            </p>
            <p className="mt-2 max-w-prose text-sm text-muted-foreground">
              {t.heroDescription}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span>{t.languageLabel}</span>
              <div className="flex flex-wrap gap-2">
                {languages.map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                      language === lang
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-background text-foreground hover:border-primary/70"
                    }`}
                  >
                    {lang.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Search */}
          <div className="relative mt-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-full border border-border/70 bg-background/70 py-2.5 pl-9 pr-9 text-sm outline-none transition-shadow placeholder:text-muted-foreground focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-muted"
                aria-label="Clear"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {query.trim().toLowerCase().includes("admin") && (
            <div className="mt-3 flex justify-end">
              <Link
                to="/auth"
                className="inline-flex items-center rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-soft transition hover:bg-primary/90"
              >
                {t.adminLogin}
              </Link>
            </div>
          )}

          {/* Category tabs */}
          <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
            <CategoryPill
              label="All"
              active={activeCategory === "all"}
              onClick={() => setActiveCategory("all")}
            />
            {categories.map((c) => (
              <CategoryPill
                key={c.id}
                label={c.name}
                active={activeCategory === c.id}
                onClick={() => setActiveCategory(c.id)}
              />
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4">

        {/* Featured carousel */}
        {!query && activeCategory === "all" && featured.length > 0 && (
          <section className="pt-6">
            <div className="mb-3 flex items-baseline justify-between">
              <h3 className="text-lg font-semibold tracking-tight">{t.chefsPicks}</h3>
              <span className="text-xs text-muted-foreground">{featured.length} {t.itemsLabel}</span>
            </div>
            <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2">
              {featured.map((i) => (
                <button
                  key={i.id}
                  onClick={() => setOpenItem(i)}
                  className="group relative w-64 shrink-0 snap-start overflow-hidden rounded-2xl text-left shadow-soft transition-transform active:scale-[0.98]"
                >
                  <div className="relative h-40 w-full overflow-hidden bg-muted">
                    {i.image_url && (
                      <img
                        src={i.image_url}
                        alt={i.item_name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                    <span className="chip absolute left-3 top-3 bg-background/90 text-foreground">
                      <Star className="h-3 w-3 fill-primary text-primary" /> Featured
                    </span>
                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <p className="truncate text-sm font-semibold">{i.item_name}</p>
                      <p className="text-xs text-white/80">
                        {formatPrice(i.discount_price ?? i.price, restaurant.currency)}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Menu grid */}
        <section className="pt-6">
          <div className="mb-3 flex items-baseline justify-between">
            <h3 className="text-lg font-semibold tracking-tight">
              {activeCategory === "all"
                ? t.allItems
                : categories.find((c) => c.id === activeCategory)?.name ?? t.menuLabel}
            </h3>
            <span className="text-xs text-muted-foreground">{filtered.length} {t.itemsLabel}</span>
          </div>

          {filtered.length === 0 ? (
            <EmptyState />
          ) : (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {filtered.map((i) => (
                <ItemCard
                  key={i.id}
                  item={i}
                  currency={restaurant.currency}
                  favorite={favorites.has(i.id)}
                  onFav={() => toggleFav(i.id)}
                  onOpen={() => setOpenItem(i)}
                />
              ))}
            </ul>
          )}
        </section>
      </main>

      {/* Floating WhatsApp */}
      {restaurant.whatsapp_number && (
        <a
          href={`https://wa.me/${restaurant.whatsapp_number}`}
          target="_blank"
          rel="noreferrer"
          className="fixed bottom-5 right-5 z-30 grid h-14 w-14 place-items-center rounded-full bg-success text-success-foreground shadow-glow transition-transform hover:scale-105 active:scale-95"
          aria-label="Contact on WhatsApp"
        >
          <MessageCircle className="h-6 w-6" />
        </a>
      )}

      {openItem && (
        <ItemModal
          item={openItem}
          currency={restaurant.currency}
          onClose={() => setOpenItem(null)}
        />
      )}
    </div>
  );
}

function CategoryPill({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-all ${
        active
          ? "border-primary bg-primary text-primary-foreground shadow-soft"
          : "border-border bg-background text-foreground hover:border-primary/40 hover:bg-accent"
      }`}
    >
      {label}
    </button>
  );
}

function ItemCard({
  item,
  currency,
  favorite,
  onFav,
  onOpen,
}: {
  item: MenuItem;
  currency: string;
  favorite: boolean;
  onFav: () => void;
  onOpen: () => void;
}) {
  const hasDiscount = item.discount_price != null && item.discount_price < item.price;
  return (
    <li>
      <button
        onClick={onOpen}
        className="group relative flex w-full gap-3 overflow-hidden rounded-2xl bg-card p-3 text-left shadow-soft ring-1 ring-border/60 transition-all hover:-translate-y-0.5 hover:shadow-glow"
      >
        <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-muted">
          {item.image_url ? (
            <img
              src={item.image_url}
              alt={item.item_name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-muted to-accent" />
          )}
          {!item.is_available && (
            <div className="absolute inset-0 grid place-items-center bg-background/80 backdrop-blur-sm">
              <span className="chip bg-foreground text-background">Unavailable</span>
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start justify-between gap-2">
            <h4 className="line-clamp-2 text-sm font-semibold leading-tight">{item.item_name}</h4>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onFav();
              }}
              className="shrink-0 rounded-full p-1 text-muted-foreground hover:text-primary"
              aria-label="Save"
            >
              <Star
                className={`h-4 w-4 ${favorite ? "fill-primary text-primary" : ""}`}
              />
            </button>
          </div>
          {item.description && (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{item.description}</p>
          )}
          <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2">
            {item.spicy_level > 0 && (
              <span className="chip bg-destructive/10 text-destructive">
                <Flame className="h-3 w-3" />
                {Array.from({ length: item.spicy_level }).map((_, k) => "•").join("")}
              </span>
            )}
            {item.prep_time_minutes != null && (
              <span className="chip bg-muted text-muted-foreground">
                <Clock className="h-3 w-3" />
                {item.prep_time_minutes}m
              </span>
            )}
            {item.is_featured && (
              <span className="chip bg-primary/15 text-primary">
                <Star className="h-3 w-3 fill-current" /> Featured
              </span>
            )}
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            {hasDiscount ? (
              <>
                <span className="text-base font-bold text-primary">
                  {formatPrice(item.discount_price!, currency)}
                </span>
                <span className="text-xs text-muted-foreground line-through">
                  {formatPrice(item.price, currency)}
                </span>
              </>
            ) : (
              <span className="text-base font-bold">{formatPrice(item.price, currency)}</span>
            )}
          </div>
        </div>
      </button>
    </li>
  );
}

function ItemModal({
  item,
  currency,
  onClose,
}: {
  item: MenuItem;
  currency: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = original;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const hasDiscount = item.discount_price != null && item.discount_price < item.price;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 backdrop-blur-sm sm:items-center sm:p-4">
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative z-10 flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-card shadow-glow sm:rounded-3xl">
        <button
          onClick={onClose}
          className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-background/90 text-foreground shadow-soft backdrop-blur hover:bg-background"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
          {item.image_url ? (
            <img src={item.image_url} alt={item.item_name} className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-primary/20 to-accent" />
          )}
        </div>
        <div className="overflow-y-auto p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-xl font-bold tracking-tight">{item.item_name}</h3>
              {item.description && (
                <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
              )}
            </div>
            <div className="text-right">
              {hasDiscount ? (
                <>
                  <div className="text-xl font-bold text-primary">
                    {formatPrice(item.discount_price!, currency)}
                  </div>
                  <div className="text-xs text-muted-foreground line-through">
                    {formatPrice(item.price, currency)}
                  </div>
                </>
              ) : (
                <div className="text-xl font-bold">{formatPrice(item.price, currency)}</div>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {item.prep_time_minutes != null && (
              <span className="chip bg-muted text-muted-foreground">
                <Clock className="h-3 w-3" /> {item.prep_time_minutes} min
              </span>
            )}
            {item.calories != null && (
              <span className="chip bg-muted text-muted-foreground">{item.calories} kcal</span>
            )}
            {item.spicy_level > 0 && (
              <span className="chip bg-destructive/10 text-destructive">
                <Flame className="h-3 w-3" /> Spicy {item.spicy_level}/5
              </span>
            )}
            {item.is_featured && (
              <span className="chip bg-primary/15 text-primary">
                <Star className="h-3 w-3 fill-current" /> Chef's pick
              </span>
            )}
          </div>

          {item.ingredients && (
            <div className="mt-5">
              <h4 className="text-sm font-semibold">Ingredients</h4>
              <p className="mt-1 text-sm text-muted-foreground">{item.ingredients}</p>
            </div>
          )}

          <div className="sticky bottom-0 mt-6 -mx-5 flex gap-2 border-t border-border bg-card/95 px-5 py-4 backdrop-blur sm:-mx-6 sm:px-6">
            <button
              className="flex-1 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-soft transition-transform hover:bg-primary-glow active:scale-[0.98]"
              onClick={onClose}
            >
              Add to order
            </button>
            <button
              className="rounded-full border border-border bg-background px-4 py-3 text-sm font-medium hover:bg-accent"
              onClick={onClose}
            >
              <Phone className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MenuSkeleton() {
  return (
    <div className="mx-auto min-h-screen max-w-3xl px-4 py-6">
      <div className="shimmer mb-4 h-12 w-full rounded-2xl" />
      <div className="shimmer mb-6 h-44 w-full rounded-3xl" />
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="shimmer h-32 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

function ErrorState() {
  return (
    <div className="grid min-h-screen place-items-center p-6 text-center">
      <div>
        <h2 className="text-xl font-semibold">Menu unavailable</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          We couldn't load this menu. Please try again.
        </p>
        <Link
          to="/"
          className="mt-4 inline-flex rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-muted/40 p-10 text-center">
      <Search className="mb-3 h-6 w-6 text-muted-foreground" />
      <p className="text-sm font-medium">No items match your search</p>
      <p className="mt-1 text-xs text-muted-foreground">Try a different keyword or category.</p>
    </div>
  );
}
