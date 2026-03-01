"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewProductPage() {
  const router = useRouter();
  const createProduct = useMutation(api.products.create);
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [type, setType] = useState<"DIGITAL_PRODUCT" | "COURSE" | "MEMBERSHIP" | "TEMPLATE" | "EBOOK" | "PRESET">("DIGITAL_PRODUCT");
  const [category, setCategory] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createProduct({
        title,
        description,
        price: parseFloat(price),
        type,
        category,
      });
      router.push("/dashboard");
    } catch (error) {
      console.error("Error creating product:", error);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50">
        <div className="container mx-auto px-6 py-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-foreground rounded"></div>
            <span className="text-xl font-heading font-semibold">Content Creator Platform</span>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-12 max-w-2xl">
        <Card className="rounded-xl shadow-sm border-border/50">
          <CardHeader>
            <CardTitle className="text-2xl font-heading">Nový produkt</CardTitle>
            <CardDescription className="font-body">
              Vytvorte nový produkt alebo službu
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title" className="font-body">Názov</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="rounded-lg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="font-body">Popis</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  rows={5}
                  className="rounded-lg border-border/50 font-body"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price" className="font-body">Cena (€)</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                    className="rounded-lg"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="type" className="font-body">Typ</Label>
                  <Select value={type} onValueChange={(value: any) => setType(value)}>
                    <SelectTrigger className="rounded-lg border-border/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DIGITAL_PRODUCT">Digitálny produkt</SelectItem>
                      <SelectItem value="COURSE">Kurz</SelectItem>
                      <SelectItem value="MEMBERSHIP">Členstvo</SelectItem>
                      <SelectItem value="TEMPLATE">Šablóna</SelectItem>
                      <SelectItem value="EBOOK">E-kniha</SelectItem>
                      <SelectItem value="PRESET">Preset</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category" className="font-body">Kategória</Label>
                <Input
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                  className="rounded-lg"
                />
              </div>

              <div className="flex gap-4">
                <Button type="submit" className="rounded-lg">Vytvoriť produkt</Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                  className="rounded-lg"
                >
                  Zrušiť
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
