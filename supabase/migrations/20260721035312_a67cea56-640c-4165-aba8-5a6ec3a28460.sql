
CREATE TABLE public.salas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  codigo TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'lobby',
  host_client_id TEXT NOT NULL,
  turno_idx INT NOT NULL DEFAULT 0,
  criada_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.jogadores (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sala_id UUID NOT NULL REFERENCES public.salas(id) ON DELETE CASCADE,
  client_id TEXT NOT NULL,
  nome TEXT NOT NULL DEFAULT 'Jogador',
  avatar TEXT NOT NULL DEFAULT '👨‍💼',
  ordem INT NOT NULL DEFAULT 0,
  pronto BOOLEAN NOT NULL DEFAULT false,
  posicao INT NOT NULL DEFAULT 0,
  pontos INT NOT NULL DEFAULT 0,
  vidas INT NOT NULL DEFAULT 3,
  ferramentas JSONB NOT NULL DEFAULT '[]'::jsonb,
  entrou_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(sala_id, client_id)
);

CREATE TABLE public.eventos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sala_id UUID NOT NULL REFERENCES public.salas(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_jogadores_sala ON public.jogadores(sala_id);
CREATE INDEX idx_eventos_sala ON public.eventos(sala_id, criado_em DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.salas TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.jogadores TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eventos TO anon, authenticated;
GRANT ALL ON public.salas TO service_role;
GRANT ALL ON public.jogadores TO service_role;
GRANT ALL ON public.eventos TO service_role;

ALTER TABLE public.salas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jogadores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eventos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "salas_all_anon" ON public.salas FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "jogadores_all_anon" ON public.jogadores FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "eventos_all_anon" ON public.eventos FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

ALTER PUBLICATION supabase_realtime ADD TABLE public.salas;
ALTER PUBLICATION supabase_realtime ADD TABLE public.jogadores;
ALTER PUBLICATION supabase_realtime ADD TABLE public.eventos;
