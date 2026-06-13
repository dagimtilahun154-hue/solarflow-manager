import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sun, Lock, User } from "lucide-react";
import { toast } from "sonner";

export default function LoginPage() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      const ok = login(username, password);

      if (ok) {
        if (username === "manager") toast.success("Welcome Manager");
        else if (username === "finance") toast.success("Welcome Finance");
        else if (username === "store") toast.success("Welcome Store Keeper");
        else if (username === "field") toast.success("Welcome Field Work Controller");
        else toast.success("Login successful");
      } else {
        toast.error("Invalid username or password");
      }

      setLoading(false);
    }, 400);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary mx-auto">
            <Sun className="h-9 w-9 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold font-heading text-foreground">SolarPump</h1>
          <p className="text-muted-foreground text-sm">Role Based Management System</p>
        </div>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-lg font-heading">Sign In</CardTitle>
            <CardDescription>Login with your role account</CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="username">Username</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="username"
                    className="pl-9"
                    placeholder="Enter username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoFocus
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    className="pl-9"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            <div className="mt-6 rounded-lg border p-3 text-sm space-y-1">
              <p className="font-semibold">Demo Accounts</p>
              <p>Manager: manager / 123</p>
              <p>Finance: finance / 123</p>
              <p>Store Keeper: store / 123</p>
              <p>Field Work: field / 123</p>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          Solar Pump Business Management System © 2026
        </p>
      </div>
    </div>
  );
}