import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Mascot } from "@/components/Mascot";
import { BrandLogo } from "@/components/BrandLogo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Hoje pode? — Suas finanças, suas decisões" },
      {
        name: "description",
        content:
          "Assistente financeiro premium que ajuda você a decidir todos os dias: hoje pode gastar? Organize, planeje e viva com tranquilidade.",
      },
      { property: "og:title", content: "Hoje pode? — Assistente financeiro" },
      {
        property: "og:description",
        content: "Descubra em segundos se hoje você pode gastar. Organize, planeje, decida, viva.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

function Landing() {
  const navigate = useNavigate();

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/dashboard", replace: true });
      else navigate({ to: "/auth", replace: true });
    });
  }, [navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-hero">
      <div className="flex flex-col items-center gap-6">
        <Mascot size={180} />
        <BrandLogo variant="light" showSlogan />
      </div>
    </div>
  );
}
