import { createFileRoute, redirect } from "@tanstack/react-router";

// O jogo é servido como site estático em /jogo/index.html (HTML/CSS/JS puros).
// Esta rota apenas redireciona / para o jogo.
export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ href: "/jogo/index.html" });
  },
  component: () => null,
});
