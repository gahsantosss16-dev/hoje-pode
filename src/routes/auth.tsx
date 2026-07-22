import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Mascot } from "@/components/Mascot";
import { BrandLogo } from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  isPasswordRecoveryActive,
  isPasswordRecoveryCallbackUrl,
  markPasswordRecovery,
} from "@/lib/password-recovery";
import { toast } from "sonner";
import { Loader2, Mail, Lock, Sparkles, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar — Hoje pode?" },
      {
        name: "description",
        content:
          "Acesse sua conta no Hoje pode? e descubra em segundos se hoje você pode gastar. Login seguro, criptografado.",
      },
      { property: "og:title", content: "Entrar no Hoje pode?" },
      {
        property: "og:description",
        content: "Seu assistente financeiro pessoal. Organize, planeje, decida, viva.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

type Mode = "signin" | "signup";

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isPasswordRecoveryCallbackUrl()) {
      markPasswordRecovery();
      navigate({ to: "/reset-password", replace: true });
      return;
    }
    if (isPasswordRecoveryActive()) {
      navigate({ to: "/reset-password", replace: true });
      return;
    }

    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/dashboard", replace: true });
    });
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { display_name: name || email.split("@")[0] },
          },
        });
        if (error) throw error;
        toast.success("Conta criada! Bem-vindo(a).");
        navigate({ to: "/dashboard", replace: true });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Bem-vindo(a) de volta!");
        navigate({ to: "/dashboard", replace: true });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao autenticar";
      toast.error(msg.includes("Invalid login") ? "E-mail ou senha inválidos" : msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      const isLocalhost = ["localhost", "127.0.0.1"].includes(window.location.hostname);

      if (isLocalhost) {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        return;
      }

      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin,
      });
      if (result.error) throw result.error;
      if (!result.redirected) {
        navigate({ to: "/dashboard", replace: true });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao entrar com Google");
      setLoading(false);
    }
  };

  const handleTrial = async () => {
    setLoading(true);
    try {
      const rand = Math.random().toString(36).slice(2, 10);
      const trialEmail = `visitante_${rand}@hojepode.app`;
      const trialPass = `Trial_${rand}_${Date.now()}`;
      const { error } = await supabase.auth.signUp({
        email: trialEmail,
        password: trialPass,
        options: {
          emailRedirectTo: window.location.origin,
          data: { display_name: "Visitante" },
        },
      });
      if (error) throw error;
      toast.success("Modo experimental ativado!");
      navigate({ to: "/dashboard", replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao iniciar modo experimental");
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async () => {
    if (!email) {
      toast.error("Digite seu e-mail primeiro");
      return;
    }
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      toast.success("Enviamos um e-mail para redefinir sua senha");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao enviar e-mail");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-soft lg:grid lg:grid-cols-2">
      {/* Left / Hero panel */}
      <div className="relative overflow-hidden bg-gradient-hero px-6 py-10 lg:px-12 lg:py-16">
        {/* decorative blobs */}
        <div
          aria-hidden
          className="glow-pulse absolute -left-20 top-20 h-72 w-72 rounded-full blur-3xl"
          style={{ background: "oklch(0.72 0.17 160 / 0.4)" }}
        />
        <div
          aria-hidden
          className="glow-pulse absolute -bottom-24 -right-16 h-96 w-96 rounded-full blur-3xl"
          style={{ background: "oklch(0.58 0.22 295 / 0.25)", animationDelay: "1.5s" }}
        />

        <div className="relative z-10 flex h-full flex-col">
          <BrandLogo variant="light" showSlogan />

          <div className="mt-8 flex flex-1 flex-col items-center justify-center text-center lg:mt-16">
            <Mascot size={280} />
            <h1 className="mt-6 max-w-md font-display text-3xl font-extrabold leading-tight text-white lg:text-4xl">
              Hoje você <span className="text-primary-glow">pode</span> gastar?
            </h1>
            <p className="mt-3 max-w-sm text-sm text-white/70 lg:text-base">
              Um assistente inteligente que te ajuda a decidir todos os dias, sem planilha, sem dor de cabeça.
            </p>
          </div>

          <div className="relative z-10 mt-8 hidden grid-cols-3 gap-3 lg:grid">
            <FeatureChip icon={<Sparkles className="h-4 w-4" />} label="Decisões diárias" />
            <FeatureChip icon={<ShieldCheck className="h-4 w-4" />} label="Dados protegidos" />
            <FeatureChip icon={<Mail className="h-4 w-4" />} label="Sem burocracia" />
          </div>
        </div>
      </div>

      {/* Right / Form panel */}
      <div className="flex items-center justify-center px-6 py-10 lg:px-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <BrandLogo showSlogan />
          </div>

          <div className="rounded-3xl border border-border/60 bg-card p-8 shadow-elevated">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold">
                {mode === "signin" ? "Bem-vindo(a) de volta 👋" : "Criar sua conta"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {mode === "signin"
                  ? "Entre e descubra se hoje você pode gastar."
                  : "Comece grátis. Leva menos de um minuto."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "signup" && (
                <div className="space-y-1.5">
                  <Label htmlFor="name">Nome</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Como podemos te chamar?"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-12 rounded-xl"
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="email">E-mail</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="voce@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-12 rounded-xl pl-11"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Senha</Label>
                  {mode === "signin" && (
                    <button
                      type="button"
                      onClick={handleForgot}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Esqueci minha senha
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    required
                    minLength={6}
                    autoComplete={mode === "signin" ? "current-password" : "new-password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 rounded-xl pl-11"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="h-12 w-full rounded-xl bg-gradient-primary text-base font-semibold shadow-premium transition-all hover:shadow-glow"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : mode === "signin" ? (
                  "Entrar"
                ) : (
                  "Criar conta"
                )}
              </Button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <span className="relative mx-auto flex w-fit bg-card px-3 text-xs uppercase tracking-wider text-muted-foreground">
                ou
              </span>
            </div>

            <div className="space-y-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleGoogle}
                disabled={loading}
                className="h-12 w-full rounded-xl border-border font-semibold"
              >
                <GoogleIcon />
                Continuar com Google
              </Button>

              <Button
                type="button"
                onClick={handleTrial}
                disabled={loading}
                variant="ghost"
                className="h-12 w-full rounded-xl font-semibold text-purple hover:bg-purple/10 hover:text-purple"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                Experimentar gratuitamente
              </Button>
            </div>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              {mode === "signin" ? "Ainda não tem conta?" : "Já tem conta?"}{" "}
              <button
                type="button"
                onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
                className="font-semibold text-primary hover:underline"
              >
                {mode === "signin" ? "Criar conta" : "Entrar"}
              </button>
            </p>
          </div>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-success" />
            Seus dados são criptografados e protegidos
          </div>

          <p className="mt-4 text-center text-xs text-muted-foreground">
            <Link to="/" className="hover:underline">
              ← Voltar
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function FeatureChip({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-white/90 backdrop-blur">
      {icon}
      {label}
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24" aria-hidden>
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09A6.99 6.99 0 0 1 5.47 12c0-.72.13-1.43.36-2.09V7.07H2.18A11 11 0 0 0 1 12c0 1.77.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" fill="#EA4335" />
    </svg>
  );
}
