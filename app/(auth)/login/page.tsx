"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye, EyeOff, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const signIn = useMutation(api.simpleAuth.signIn);
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    // Validácia
    if (password.length < 8) {
      setError("Heslo musí mať aspoň 8 znakov");
      return;
    }

    if (!email.includes("@")) {
      setError("Zadajte platný email");
      return;
    }
    
    setIsLoading(true);
    
    try {
      const result = await signIn({ email, password });
      
      // Uložíme session do localStorage
      localStorage.setItem("flodly_user", JSON.stringify(result.user));
      
      // Presmerujeme na dashboard
      router.push("/dashboard");
    } catch (err: any) {
      // Extrahujeme iba užívateľsky prívetivú správu
      const errorMessage = err.message || "Nastala neočakávaná chyba";
      
      if (errorMessage.includes("Nesprávny email alebo heslo")) {
        setError("Nesprávny email alebo heslo. Skontrolujte svoje údaje a skúste znova.");
      } else {
        setError("Prihlásenie zlyhalo. Skúste to prosím znova.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      {/* Logo */}
      <Link href="/" className="absolute top-6 left-6 flex items-center gap-2">
        <div className="text-xl font-heading font-bold tracking-tight text-destructive">FLODLY</div>
      </Link>

      <Card className="w-full max-w-md rounded-xl shadow-md border-border/50">
        <CardHeader className="space-y-2">
          <CardTitle className="text-3xl font-heading font-bold">Welcome back</CardTitle>
          <CardDescription className="font-body">
            Sign in to continue to Flodly
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2 rounded-lg mb-6">
              <TabsTrigger value="signin" className="rounded-lg">Sign In</TabsTrigger>
              <TabsTrigger value="signup" className="rounded-lg" asChild>
                <Link href="/signup">Sign Up</Link>
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="signin">
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {error}
                  </div>
                )}
                
                <div className="space-y-2">
                  <Label htmlFor="email" className="font-body">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={isLoading}
                    className="rounded-lg border-border/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password" className="font-body">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={isLoading}
                      className="rounded-lg border-border/50 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
                <Button 
                  type="submit" 
                  className="w-full rounded-lg shadow-sm font-body" 
                  size="lg"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
          
          <div className="mt-6 text-center text-sm text-muted-foreground font-body">
            Don't have an account?{" "}
            <Link href="/signup" className="text-foreground hover:underline font-medium">
              Sign up
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
