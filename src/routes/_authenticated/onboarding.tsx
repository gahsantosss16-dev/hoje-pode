import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Mascot } from "@/components/Mascot";
import { toast } from "sonner";
import { Loader2, TrendingDown, PiggyBank, Car, Home, Plane, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

type GoalId = "sair_dividas" | "economizar" | "comprar_carro" | "comprar_casa" | "viagem" | "organizar";

const GOALS: { id: GoalId; label: string; hint: string; icon: React.ReactNode; accent: string }[] = [
  { id: "sair_dividas", label: "Sair das dívidas", hint: "Recuperar o controle", icon: <TrendingDown className="h-6 w-6" />, accent: "text-destructive" },
  { id: "economizar", label: "Economizar dinheiro", hint: "Construir uma reserva", icon: <PiggyBank className="h-6 w-6" />, accent: "text-primary" },
  { id: "comprar_carro", label: "Comprar um carro", hint: "Realizar essa conquista", icon: <Car className="h-6 w-6" />, accent: "text-purple" },
  { id: "comprar_casa", label: "Comprar uma casa", hint: "Investir no seu lar", icon: <Home className="h-6 w-6" />, accent: "text-primary-deep" },
  { id: "viagem", label: "Fazer uma viagem", hint: "Guardar para o próximo destino", icon: <Plane className="h-6 w-6" />, accent: "text-gold" },
  { id: "organizar", label: "Apenas organizar minhas finanças", hint: "Clareza no dia a dia", icon: <Sparkles className="h-6 w-6" />, accent: "text-purple" },
];

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({
    meta: [
      { title: "Seu objetivo — Hoje pode?" },
      { name: "description", content: "Conte seu objetivo financeiro para personalizarmos sua experiência." },
    ],
  }),
  component: OnboardingPage,
});

function OnboardingPage() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<GoalId | null>(null);
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    void (async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;
      const { data: profile } = await supabase
        .from("profiles")
        .select("onboarded")
        .eq("id", userData.user.id)
        .maybeSingle();
      if (profile?.onboarded) {
        navigate({ to: "/dashboard", replace: true });
        return;
      }
      setChecked(true);
    })();
  }, [navigate]);

  const handleContinue = async () => {
    if (!selected) return;
    setLoading(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error("Sessão expirada");
      const { error } = await supabase
        .from("profiles")
        .update({ financial_goal: selected, onboarded: true })
        .eq("id", userData.user.id);
      if (error) throw error;
      toast.success("Perfeito! Vamos começar.");
      navigate({ to: "/dashboard", replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao salvar objetivo");
    } finally {
      setLoading(false);
    }
  };

  if (!checked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-soft">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-soft px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex flex-col items-center text-center">
          <Mascot size={140} float={false} />
          <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
            Qual é o seu <span className="text-primary">objetivo</span> financeiro?
          </h1>
          <p className="mt-2 max-w-lg text-muted-foreground">
            Vamos personalizar sua experiência com base no que importa para você agora.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {GOALS.map((goal) => {
            const isActive = selected === goal.id;
            return (
              <button
                key={goal.id}
                type="button"
                onClick={() => setSelected(goal.id)}
                className={cn(
                  "group flex items-center gap-4 rounded-2xl border-2 bg-card p-4 text-left shadow-soft transition-all",
                  isActive
                    ? "border-primary bg-accent/40 shadow-premium"
                    : "border-transparent hover:border-border hover:shadow-premium",
                )}
              >
                <div
                  className={cn(
                    "grid h-12 w-12 shrink-0 place-items-center rounded-xl transition-colors",
                    isActive ? "bg-primary text-primary-foreground" : "bg-muted",
                    !isActive && goal.accent,
                  )}
                >
                  {goal.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">{goal.label}</div>
                  <div className="truncate text-sm text-muted-foreground">{goal.hint}</div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="sticky bottom-4 mt-8">
          <Button
            onClick={handleContinue}
            disabled={!selected || loading}
            className="h-14 w-full rounded-2xl bg-gradient-primary text-base font-semibold shadow-premium transition-all hover:shadow-glow disabled:opacity-40"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Continuar"}
          </Button>
        </div>
      </div>
    </div>
  );
}
