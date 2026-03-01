"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import Link from "next/link";

export default function MarketplacePage() {
  const products = useQuery(api.products.list, {});

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="container mx-auto px-6 py-6 flex items-center justify-between border-b border-border/50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-foreground rounded"></div>
          <span className="text-xl font-heading font-semibold">Content Creator Platform</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-foreground/70 hover:text-foreground transition-colors font-body">
            Sign In
          </Link>
          <Link href="/signup">
            <button className="px-4 py-2 bg-foreground text-background rounded-lg hover:opacity-90 transition-opacity font-body">
              Get Started
            </button>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-6 py-12 space-y-8">
        <div>
          <h1 className="text-4xl md:text-5xl font-heading font-bold mb-3">Marketplace</h1>
          <p className="text-lg text-muted-foreground font-body">
            Prehľadajte produkty od tvorcov obsahu
          </p>
        </div>

        {/* Search */}
        <div className="max-w-md">
          <Input
            placeholder="Hľadať produkty..."
            className="rounded-lg border-border/50 font-body"
          />
        </div>

        {/* Products Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {products?.map((product) => (
            <Link key={product._id} href={`/product/${product._id}`}>
              <Card className="hover:shadow-md transition-all cursor-pointer rounded-xl border-border/50">
                <CardHeader>
                  <CardTitle className="font-heading">{product.title}</CardTitle>
                  <CardDescription className="line-clamp-2 font-body">
                    {product.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-heading font-bold">
                      €{product.price.toFixed(2)}
                    </span>
                    <span className="text-sm text-muted-foreground font-body">
                      {product.category}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {products && products.length === 0 && (
          <div className="text-center py-20">
            <p className="text-muted-foreground font-body text-lg">
              Zatiaľ nie sú k dispozícii žiadne produkty.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
