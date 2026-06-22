import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, Loader2, Search } from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const RESTAURANT_ID = "11111111-1111-1111-1111-111111111111";

type MenuItem = {
  id: string;
  category_id: string;
  restaurant_id: string;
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

type Category = { id: string; name: string };

export const Route = createFileRoute("/_authenticated/admin/menu")({
  component: MenuPage,
});

const emptyItem: Partial<MenuItem> = {
  item_name: "",
  description: "",
  ingredients: "",
  price: 0,
  discount_price: null,
  image_url: "",
  is_available: true,
  is_featured: false,
  spicy_level: 0,
  prep_time_minutes: null,
  calories: null,
};

function MenuPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: categories } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("id, name")
        .eq("restaurant_id", RESTAURANT_ID)
        .order("display_order");
      if (error) throw error;
      return data as Category[];
    },
  });

  const { data: items, isLoading } = useQuery({
    queryKey: ["admin-menu-items"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("menu_items")
        .select("*")
        .eq("restaurant_id", RESTAURANT_ID)
        .order("item_name");
      if (error) throw error;
      return data as MenuItem[];
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("menu_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Item deleted");
      qc.invalidateQueries({ queryKey: ["admin-menu-items"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
      setDeleteId(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const filtered = (items ?? []).filter((i) =>
    i.item_name.toLowerCase().includes(search.toLowerCase()),
  );

  const categoryName = (id: string) => categories?.find((c) => c.id === id)?.name ?? "—";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Menu items</h1>
          <p className="text-sm text-muted-foreground mt-1">{items?.length ?? 0} items total</p>
        </div>
        <Button onClick={() => setCreating(true)} disabled={!categories?.length}>
          <Plus className="mr-2 h-4 w-4" /> New item
        </Button>
      </div>

      {!categories?.length && (
        <Card className="p-4 text-sm text-muted-foreground border-amber-500/30 bg-amber-500/5">
          Create a category before adding menu items.
        </Card>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search items..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : !filtered.length ? (
        <Card className="p-12 text-center text-sm text-muted-foreground">
          {search ? "No items match your search." : "No menu items yet."}
        </Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map((item) => (
            <Card key={item.id} className="p-4 flex items-center gap-4">
              <div className="h-16 w-16 rounded-md bg-muted overflow-hidden flex-shrink-0">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.item_name} className="h-full w-full object-cover" />
                ) : null}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium truncate">{item.item_name}</span>
                  {!item.is_available && <Badge variant="secondary" className="text-xs">Hidden</Badge>}
                  {item.is_featured && <Badge className="text-xs">Featured</Badge>}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5 truncate">
                  {categoryName(item.category_id)} · ${Number(item.price).toFixed(2)}
                  {item.discount_price ? ` (sale $${Number(item.discount_price).toFixed(2)})` : ""}
                </div>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => setEditing(item)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setDeleteId(item.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ItemDialog
        open={creating || editing !== null}
        item={editing}
        categories={categories ?? []}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
      />

      <AlertDialog open={deleteId !== null} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete item?</AlertDialogTitle>
            <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function ItemDialog({
  open,
  item,
  categories,
  onClose,
}: {
  open: boolean;
  item: MenuItem | null;
  categories: Category[];
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const [form, setForm] = useState<Partial<MenuItem>>(emptyItem);

  useEffect(() => {
    if (open) {
      setForm(item ?? { ...emptyItem, category_id: categories[0]?.id });
    }
  }, [open, item, categories]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        restaurant_id: RESTAURANT_ID,
        category_id: form.category_id!,
        item_name: form.item_name!,
        description: form.description || null,
        ingredients: form.ingredients || null,
        price: Number(form.price ?? 0),
        discount_price: form.discount_price ? Number(form.discount_price) : null,
        image_url: form.image_url || null,
        is_available: !!form.is_available,
        is_featured: !!form.is_featured,
        spicy_level: Number(form.spicy_level ?? 0),
        prep_time_minutes: form.prep_time_minutes ? Number(form.prep_time_minutes) : null,
        calories: form.calories ? Number(form.calories) : null,
      };
      if (item) {
        const { error } = await supabase.from("menu_items").update(payload).eq("id", item.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("menu_items").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success(item ? "Item updated" : "Item created");
      qc.invalidateQueries({ queryKey: ["admin-menu-items"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
      onClose();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{item ? "Edit item" : "New item"}</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label>Name</Label>
              <Input
                value={form.item_name ?? ""}
                onChange={(e) => setForm({ ...form, item_name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={form.category_id}
                onValueChange={(v) => setForm({ ...form, category_id: v })}
              >
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Image URL</Label>
              <Input
                value={form.image_url ?? ""}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                placeholder="https://..."
              />
            </div>
            <div className="space-y-2">
              <Label>Price</Label>
              <Input
                type="number"
                step="0.01"
                value={form.price ?? 0}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Discount price</Label>
              <Input
                type="number"
                step="0.01"
                value={form.discount_price ?? ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    discount_price: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Description</Label>
              <Textarea
                value={form.description ?? ""}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Ingredients</Label>
              <Textarea
                value={form.ingredients ?? ""}
                onChange={(e) => setForm({ ...form, ingredients: e.target.value })}
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label>Spicy level (0-3)</Label>
              <Input
                type="number"
                min={0}
                max={3}
                value={form.spicy_level ?? 0}
                onChange={(e) => setForm({ ...form, spicy_level: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>Calories</Label>
              <Input
                type="number"
                value={form.calories ?? ""}
                onChange={(e) =>
                  setForm({ ...form, calories: e.target.value === "" ? null : Number(e.target.value) })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Prep time (min)</Label>
              <Input
                type="number"
                value={form.prep_time_minutes ?? ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    prep_time_minutes: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
              />
            </div>
            <div className="flex items-center justify-between rounded-md border p-3">
              <Label htmlFor="avail" className="cursor-pointer">Available</Label>
              <Switch
                id="avail"
                checked={!!form.is_available}
                onCheckedChange={(v) => setForm({ ...form, is_available: v })}
              />
            </div>
            <div className="flex items-center justify-between rounded-md border p-3 sm:col-span-2">
              <Label htmlFor="feat" className="cursor-pointer">Featured</Label>
              <Switch
                id="feat"
                checked={!!form.is_featured}
                onCheckedChange={(v) => setForm({ ...form, is_featured: v })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saveMutation.isPending || !form.category_id}>
              {saveMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
