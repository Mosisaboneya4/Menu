export type Language = "en" | "am" | "om";

export type PublicPageTranslations = {
  heroTitle: string;
  heroDescription: string;
  searchPlaceholder: string;
  adminLogin: string;
  chefsPicks: string;
  allItems: string;
  menuLabel: string;
  itemsLabel: string;
  languageLabel: string;
  welcomeFallback: string;
};

export const PUBLIC_PAGE_TRANSLATIONS: Record<Language, PublicPageTranslations> = {
  en: {
    heroTitle: "Welcome to MenuFlow",
    heroDescription:
      "Premium QR-code digital menus. Guests scan, browse and order — no app required.",
    searchPlaceholder: "Search dishes, ingredients…",
    adminLogin: "Admin login",
    chefsPicks: "Chef's picks",
    allItems: "All items",
    menuLabel: "Menu",
    itemsLabel: "items",
    languageLabel: "Language:",
    welcomeFallback: "Welcome",
  },
  am: {
    heroTitle: "እንኳን ወደ MenuFlow በደህና መጣችሁ",
    heroDescription:
      "የፕሪሚየም QR ኮድ ዲጂታል ምኑዎች። እንግዶች ይሰካን ይመልከቱ እና ይትዩ — መተግበሪያ የሚያስፈልገው የለም።",
    searchPlaceholder: "ምግቦችን እና እቃዎችን ይፈልጉ…",
    adminLogin: "አስተዳደር ግባ",
    chefsPicks: "የሾፍ ምርጦች",
    allItems: "ሁሉም እቃዎች",
    menuLabel: "ምኑ",
    itemsLabel: "እቃዎች",
    languageLabel: "ቋንቋ:",
    welcomeFallback: "እንኳን ደህና መጣችሁ",
  },
  om: {
    heroTitle: "MenuFlow'itti baga nagaan dhuftan",
    heroDescription:
      "Mennuwwan dijitaalaa QR-koodii sadarkaa ol’aanaa. Daawwattoonni banuu, ilaaluufi ajajuu danda’u — app tokko iyyuu hin barbaachisu.",
    searchPlaceholder: "Soorataawwan, wantoota nyaataa barbaadi…",
    adminLogin: "Seensa Abbaa Bulchinsaa",
    chefsPicks: "Filannoon Chef",
    allItems: "Wanta hunda",
    menuLabel: "Tarree nyaataa",
    itemsLabel: "wanta",
    languageLabel: "Afaan:",
    welcomeFallback: "Baga nagaan dhuftan",
  },
};
