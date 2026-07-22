import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Mascot } from "@/components/Mascot";
import { BrandLogo } from "@/components/BrandLogo";
import { toast } from "sonner";
import {
  Bell,
  Plus,
  Eye,
  EyeOff,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  CreditCard,
  Home,
  ListTree,
  BarChart3,
  Wallet,
  Sparkles,
  LogOut,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Hoje pode?" },
      { name: "description", content: "Sua situação financeira em segundos. Hoje você pode gastar?" },
    ],
  }),
  component: DashboardPage,
});

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return { text: "Bom dia", emoji: "👋" };
  if (h < 18) return { text: "Boa tarde", emoji: "☀️" };
  return { text: "Boa noite", emoji: "🌙" };
}

function currency(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function DashboardPage() {
  const navigate = useNavigate();
  const [name, setName] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [hideBalance, setHideBalance] = useState(false);

  useEffect(() => {
    void (async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;
      const { data: profile } = await supabase
        .from("profiles")
        .select("display_name, onboarded")
        .eq("id", userData.user.id)
        .maybeSingle();
      if (!profile?.onboarded) {
        navigate({ to: "/onboarding", replace: true });
        return;
      }
      setName(profile.display_name ?? "");
      setLoading(false);
    })();
  }, [navigate]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-soft">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const g = greeting();
  const firstName = name.split(" ")[0] || "por aí";

  // MOCK DATA (visual foundation)
  const available = 2845.32;
  const perDay = 92.14;
  const daysLeft = 14;
  const totalBudget = 1290;
  const spentBudget = 580;

  const messages = [
    { icon: <Sparkles className="h-4 w-4" />, text: `Hoje você pode gastar até ${currency(perDay)} e continuar dentro do plano.`, tone: "primary" as const },
    { icon: <Calendar className="h-4 w-4" />, text: "Sua conta de internet vence amanhã (15/05).", tone: "warning" as const },
    { icon: <CreditCard className="h-4 w-4" />, text: "Seu cartão Nubank fecha em 4 dias.", tone: "purple" as const },
  ];

  return (
    <div className="min-h-screen bg-gradient-soft pb-24">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-border/40 bg-background/80 px-4 py-4 backdrop-blur-lg">
        <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="min-w-0">
            <div className="text-xs text-muted-foreground">{g.text},</div>
            <div className="truncate font-display text-lg font-bold">
              {firstName} <span aria-hidden>{g.emoji}</span>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button size="icon" variant="ghost" className="rounded-full" aria-label="Notificações">
              <Bell className="h-5 w-5" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="rounded-full"
              aria-label="Sair"
              onClick={handleSignOut}
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-4 px-4 pt-5">
        {/* Hero: money available */}
        <section
          className="relative overflow-hidden rounded-3xl bg-gradient-hero p-6 text-white shadow-elevated"
          aria-label="Dinheiro disponível"
        >
          <div
            aria-hidden
            className="glow-pulse absolute -right-16 -top-16 h-56 w-56 rounded-full blur-3xl"
            style={{ background: "oklch(0.72 0.17 160 / 0.5)" }}
          />
          <div
            aria-hidden
            className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full blur-3xl"
            style={{ background: "oklch(0.58 0.22 295 / 0.35)" }}
          />
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-white/70">
                <Wallet className="h-3.5 w-3.5" />
                Dinheiro disponível
              </div>
              <button
                type="button"
                onClick={() => setHideBalance((v) => !v)}
                className="rounded-full p-1.5 text-white/70 hover:bg-white/10"
                aria-label={hideBalance ? "Mostrar saldo" : "Ocultar saldo"}
              >
                {hideBalance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <div className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              {hideBalance ? "R$ ••••••" : currency(available)}
            </div>
            <div className="mt-1 text-xs text-white/60">Atualizado agora há pouco</div>

            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <div className="flex items-baseline justify-between gap-3">
                <div>
                  <div className="text-xs text-white/70">Você pode gastar hoje</div>
                  <div className="mt-0.5 font-display text-2xl font-bold text-primary-glow">
                    {currency(perDay)}
                    <span className="ml-1 text-xs font-medium text-white/60">por dia</span>
                  </div>
                </div>
                <div className="text-right text-xs text-white/60">
                  <div>Restam {daysLeft} dias</div>
                </div>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary-glow to-purple"
                  style={{ width: `${Math.min(100, (spentBudget / totalBudget) * 100)}%` }}
                />
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-white/50">
                <span>{currency(spentBudget)} gastos</span>
                <span>{currency(totalBudget)} planejado</span>
              </div>
            </div>
          </div>
        </section>

        {/* Smart messages */}
        <section aria-label="Mensagens do assistente" className="space-y-2">
          {messages.map((m, i) => (
            <SmartMessage key={i} icon={m.icon} tone={m.tone}>
              {m.text}
            </SmartMessage>
          ))}
        </section>

        {/* Quick add */}
        <section className="grid grid-cols-2 gap-3">
          <QuickAction
            tone="success"
            icon={<ArrowDownRight className="h-5 w-5" />}
            title="Recebi"
            hint="Adicionar entrada"
          />
          <QuickAction
            tone="destructive"
            icon={<ArrowUpRight className="h-5 w-5" />}
            title="Gastei"
            hint="Adicionar despesa"
          />
        </section>

        {/* Upcoming */}
        <section className="grid gap-3 sm:grid-cols-2">
          <UpcomingCard
            label="Próxima conta"
            title="Internet"
            amount="R$ 119,00"
            hint="Vence amanhã (15/05)"
            accent="warning"
            icon={<Calendar className="h-5 w-5" />}
          />
          <UpcomingCard
            label="Cartão"
            title="Nubank"
            amount="R$ 840,00"
            hint="Fecha em 4 dias"
            accent="purple"
            icon={<CreditCard className="h-5 w-5" />}
          />
        </section>

        {/* Add button */}
        <Button
          className="h-14 w-full rounded-2xl bg-gradient-primary text-base font-semibold shadow-premium hover:shadow-glow"
          onClick={() => toast.info("Em breve: registrar lançamentos", { description: "Estamos preparando essa etapa." })}
        >
          <Plus className="mr-2 h-5 w-5" />
          Adicionar lançamento
        </Button>
      </main>

      {/* Bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-background/95 backdrop-blur-lg">
        <div className="mx-auto grid max-w-3xl grid-cols-5">
          <NavItem icon={<Home className="h-5 w-5" />} label="Início" active />
          <NavItem icon={<ListTree className="h-5 w-5" />} label="Lançamentos" />
          <NavItem icon={<CreditCard className="h-5 w-5" />} label="Cartões" />
          <NavItem icon={<Calendar className="h-5 w-5" />} label="Contas" />
          <NavItem icon={<BarChart3 className="h-5 w-5" />} label="Resumo" />
        </div>
      </nav>
    </div>
  );
}

function SmartMessage({
  children,
  icon,
  tone,
}: {
  children: React.ReactNode;
  icon: React.ReactNode;
  tone: "primary" | "warning" | "purple";
}) {
  const styles: Record<typeof tone, string> = {
    primary: "border-primary/20 bg-primary/5 text-primary-deep",
    warning: "border-gold/30 bg-gold/10 text-gold-foreground",
    purple: "border-purple/20 bg-purple/5 text-purple",
  };
  const iconBg: Record<typeof tone, string> = {
    primary: "bg-primary text-primary-foreground",
    warning: "bg-gold text-gold-foreground",
    purple: "bg-purple text-purple-foreground",
  };
  return (
    <div className={cn("flex items-start gap-3 rounded-2xl border p-3.5 text-sm", styles[tone])}>
      <div className={cn("mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg", iconBg[tone])}>
        {icon}
      </div>
      <p className="min-w-0 flex-1 leading-relaxed">{children}</p>
    </div>
  );
}

function QuickAction({
  tone,
  icon,
  title,
  hint,
}: {
  tone: "success" | "destructive";
  icon: React.ReactNode;
  title: string;
  hint: string;
}) {
  const dot = tone === "success" ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground";
  return (
    <button
      type="button"
      onClick={() => toast.info(`Em breve: ${title}`)}
      className="group flex items-center gap-3 rounded-2xl border border-border/60 bg-card p-4 text-left shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-premium"
    >
      <div className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full shadow-md", dot)}>
        {icon}
      </div>
      <div className="min-w-0">
        <div className="font-semibold">{title}</div>
        <div className="truncate text-xs text-muted-foreground">{hint}</div>
      </div>
    </button>
  );
}

function UpcomingCard({
  label,
  title,
  amount,
  hint,
  accent,
  icon,
}: {
  label: string;
  title: string;
  amount: string;
  hint: string;
  accent: "warning" | "purple";
  icon: React.ReactNode;
}) {
  const chip = accent === "warning" ? "bg-gold/15 text-gold-foreground" : "bg-purple/15 text-purple";
  return (
    <article className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card p-4 shadow-soft">
      <div className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-xl", chip)}>{icon}</div>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="truncate font-semibold">{title}</div>
        <div className="text-sm font-bold text-foreground">{amount}</div>
        <div className="truncate text-xs text-muted-foreground">{hint}</div>
      </div>
    </article>
  );
}

function NavItem({ icon, label, active }: { icon: React.ReactNode; label: string; active?: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        "flex flex-col items-center gap-1 py-3 text-[11px] font-medium transition-colors",
        active ? "text-primary" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {icon}
      {label}
    </button>
  );
}
