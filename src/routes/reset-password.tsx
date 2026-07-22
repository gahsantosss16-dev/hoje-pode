import { BrandLogo } from "@/components/BrandLogo";
import { Mascot } from "@/components/Mascot";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import {
  clearPasswordRecovery,
  isPasswordRecoveryActive,
  isPasswordRecoveryCallbackUrl,
  markPasswordRecovery,
} from "@/lib/password-recovery";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { CheckCircle2, Loader2, LockKeyhole } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Redefinir senha — Hoje pode?" },
      {
        name: "description",
        content: "Defina uma nova senha para sua conta do Hoje pode?.",
      },
    ],
  }),
  component: ResetPasswordPage,
});

type RecoveryState = "checking" | "ready" | "invalid" | "success";

function validatePassword(password: string): string | null {
  if (password.length < 8) return "A senha deve ter pelo menos 8 caracteres";
  if (!/[a-z]/.test(password)) return "Inclua pelo menos uma letra minúscula";
  if (!/[A-Z]/.test(password)) return "Inclua pelo menos uma letra maiúscula";
  if (!/\d/.test(password)) return "Inclua pelo menos um número";
  return null;
}

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [recoveryState, setRecoveryState] = useState<RecoveryState>("checking");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    if (isPasswordRecoveryCallbackUrl()) markPasswordRecovery();

    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        markPasswordRecovery();
        if (active) setRecoveryState("ready");
      }
    });

    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (data.session && isPasswordRecoveryActive()) {
        setRecoveryState("ready");
        return;
      }
      clearPasswordRecovery();
      setRecoveryState("invalid");
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const validationError = validatePassword(password);
    if (validationError) {
      toast.error(validationError);
      return;
    }
    if (password !== confirmPassword) {
      toast.error("As senhas não coincidem");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;

      clearPasswordRecovery();
      setRecoveryState("success");
      toast.success("Senha atualizada com sucesso");

      window.setTimeout(() => {
        navigate({ to: "/dashboard", replace: true });
      }, 1500);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível atualizar a senha");
    } finally {
      setLoading(false);
    }
  };

  if (recoveryState === "checking") {
    return (
      <PageShell>
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-3 text-sm text-muted-foreground">Validando seu link seguro…</p>
      </PageShell>
    );
  }

  if (recoveryState === "invalid") {
    return (
      <PageShell>
        <LockKeyhole className="h-10 w-10 text-destructive" />
        <h1 className="mt-4 font-display text-2xl font-bold">Link inválido ou expirado</h1>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          Solicite um novo link de recuperação para definir sua senha com segurança.
        </p>
        <Button
          className="mt-6 h-12 w-full rounded-xl bg-gradient-primary font-semibold"
          onClick={() => {
            clearPasswordRecovery();
            navigate({ to: "/auth", replace: true });
          }}
        >
          Voltar para o login
        </Button>
      </PageShell>
    );
  }

  if (recoveryState === "success") {
    return (
      <PageShell>
        <CheckCircle2 className="h-12 w-12 text-success" />
        <h1 className="mt-4 font-display text-2xl font-bold">Senha atualizada!</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Tudo certo. Você será direcionado para o Dashboard.
        </p>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
        <LockKeyhole className="h-6 w-6" />
      </div>
      <h1 className="mt-4 font-display text-2xl font-bold">Defina sua nova senha</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Use pelo menos 8 caracteres, com letras maiúsculas, minúsculas e um número.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 w-full space-y-4 text-left">
        <div className="space-y-1.5">
          <Label htmlFor="new-password">Nova senha</Label>
          <Input
            id="new-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="h-12 rounded-xl"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="confirm-password">Confirmar nova senha</Label>
          <Input
            id="confirm-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="h-12 rounded-xl"
          />
        </div>
        <Button
          type="submit"
          disabled={loading}
          className="h-12 w-full rounded-xl bg-gradient-primary text-base font-semibold shadow-premium"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Atualizar senha"}
        </Button>
      </form>
    </PageShell>
  );
}

function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-soft px-4 py-10">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-md flex-col items-center justify-center">
        <div className="mb-6 flex flex-col items-center">
          <Mascot size={110} float={false} />
          <BrandLogo className="mt-2" showSlogan />
        </div>
        <div className="flex w-full flex-col items-center rounded-3xl border border-border/60 bg-card p-8 text-center shadow-elevated">
          {children}
        </div>
      </div>
    </div>
  );
}
