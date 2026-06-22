import { createFileRoute } from "@tanstack/react-router";
import { MenuPageContent } from "./menu.$restaurantId";

const DEMO_RESTAURANT_ID = "11111111-1111-1111-1111-111111111111";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MenuFlow — QR digital menus for hotels & restaurants" },
      {
        name: "description",
        content:
          "Premium QR-code digital menus. Guests scan, browse and order — no app required.",
      },
      { property: "og:title", content: "MenuFlow — QR digital menus" },
      {
        property: "og:description",
        content: "Premium QR-code digital menus for hotels, cafés and restaurants.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  return <MenuPageContent restaurantId={DEMO_RESTAURANT_ID} table="12" />;
}
