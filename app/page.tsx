import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Play, Menu } from "lucide-react";

export default function HomePage() {
  return (
    <div className="h-screen min-h-screen flex flex-col overflow-hidden bg-background font-body text-foreground selection:bg-primary/10">
      {/* Header – logo vľavo, nav presne v strede, tlačidlá vpravo */}
      <header className="container mx-auto px-6 py-6 flex items-center shrink-0">
        <div className="flex-1 flex items-center justify-start min-w-0">
          <div className="text-xl font-heading font-bold tracking-tight text-destructive">FLODLY</div>
        </div>
        <nav className="hidden md:flex flex-1 items-center justify-center gap-10 shrink-0">
          <Link href="#features" className="text-sm font-medium hover:text-primary transition-colors whitespace-nowrap">
            Features
          </Link>
          <Link href="#pricing" className="text-sm font-medium hover:text-primary transition-colors whitespace-nowrap">
            Pricing
          </Link>
          <Link href="#automation" className="text-sm font-medium hover:text-primary transition-colors whitespace-nowrap">
            Automation
          </Link>
        </nav>
        <div className="flex-1 flex items-center justify-end gap-4 min-w-0">
          <Link href="/login" className="hidden md:block">
            <Button variant="outline" size="sm" className="rounded-full bg-white border-gray-300 text-foreground hover:bg-gray-50 text-sm font-medium h-9 px-4">
              Login
            </Button>
          </Link>
          <Link href="/signup">
            <Button className="rounded-full px-6 bg-[#1a1a1a] text-white hover:bg-[#333] text-sm font-medium h-9">Sign up</Button>
          </Link>
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="w-6 h-6" />
          </Button>
        </div>
      </header>

      {/* Hero Section – jediný obsah, bez scrollu */}
      <section className="container mx-auto px-6 flex-1 flex flex-col justify-center text-center pb-12">
        <h1 className="text-6xl md:text-8xl lg:text-9xl font-heading font-bold mb-8 leading-[1.05]">
          Turn your visitors into <br />
          profitable <span className="relative inline-block">
            <span className="relative z-10">business</span>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[100%] bg-gradient-to-r from-blue-200/60 via-purple-200/60 to-pink-200/60 blur-xl rounded-[100%] rotate-[-2deg] -z-10"></div>
          </span>
        </h1>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
          <Button size="lg" className="rounded-lg px-8 py-6 text-lg bg-[#1a1a1a] text-white hover:bg-[#333]">
            Get more customers
          </Button>
          <Button variant="outline" size="lg" className="rounded-lg px-8 py-6 text-lg gap-2 bg-white hover:bg-gray-50 border-gray-200">
            <Play className="w-4 h-4 fill-current" /> Watch free demo
          </Button>
        </div>

      </section>

      {/* Footer */}
      <footer className="shrink-0 border-t border-border/40 bg-background">
        <div className="container mx-auto px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
            <Link href="#" className="hover:text-foreground transition-colors">Help &amp; Contacts</Link>
            <Link href="#" className="hover:text-foreground transition-colors">Terms &amp; Privacy</Link>
            <Link href="#" className="hover:text-foreground transition-colors">Download for iOS</Link>
            <Link href="#" className="hover:text-foreground transition-colors">Download for Android</Link>
          </div>
          <div className="text-sm text-muted-foreground">© 2026 Flodly</div>
        </div>
      </footer>
    </div>
  );
}
