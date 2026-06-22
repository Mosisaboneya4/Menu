import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ListTree, UtensilsCrossed, ExternalLink } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const RESTAURANT_ID = "11111111-1111-1111-1111-111111111111";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: AdminHome,
});

function AdminHome() {
  const { data } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [{ count: itemCount }, { count: catCount }, { data: restaurant }] =
        await Promise.all([
          supabase.from("menu_items").select("*", { count: "exact", head: true }).eq("restaurant_id", RESTAURANT_ID),
          supabase.from("categories").select("*", { count: "exact", head: true }).eq("restaurant_id", RESTAURANT_ID),
          supabase.from("restaurants").select("business_name").eq("id", RESTAURANT_ID).single(),
        ]);
      return { itemCount: itemCount ?? 0, catCount: catCount ?? 0, name: restaurant?.business_name ?? "Restaurant" };
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
          Welcome back
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Managing <span className="font-medium text-foreground">{data?.name}</span>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Menu items</CardTitle>
            <UtensilsCrossed className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{data?.itemCount ?? "—"}</div>
            <Link to="/admin/menu" className="text-xs text-primary hover:underline mt-2 inline-block">
              Manage items →
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Categories</CardTitle>
            <ListTree className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{data?.catCount ?? "—"}</div>
            <Link to="/admin/categories" className="text-xs text-primary hover:underline mt-2 inline-block">
              Manage categories →
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Live customer menu</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-3">
            Preview what your guests see when they scan the QR code.
          </p>
          <Button asChild variant="outline">
            <Link to="/menu/$restaurantId" params={{ restaurantId: RESTAURANT_ID }} search={{ table: "12" }}>
              Open menu <ExternalLink className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
