// =========================================================
// Missão Qualidade: Salve a Fábrica — Multiplayer Realtime
// HTML/CSS/JS puro + Lovable Cloud (Supabase) via ESM CDN
// =========================================================

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const SUPABASE_URL = "https://ygieymjxpjcfmmuigdhy.supabase.co";
const SUPABASE_KEY = "sb_publishable_9eQwhwiqsFvrq5tc9_5JNw_8JLTgEDf";
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false },
});

// ---------- Dados do jogo ----------
const boardSpaces = [
  { name: "Entrada", icon: "🏁", description: "Início da missão" },
  { name: "Produção", icon: "🏭", description: "Defeitos aparecem" },
  { name: "Estoque", icon: "📦", description: "Organizar materiais" },
  { name: "Montagem", icon: "⚙️", description: "Linha intensa" },
  { name: "Manutenção", icon: "🛠️", description: "Falhas exigem ação" },
  { name: "Treinamento", icon: "🎓", description: "Capacitar equipe" },
  { name: "Auditoria", icon: "🔍", description: "Análise crítica" },
  { name: "Expedição", icon: "🚚", description: "Entrega" },
  { name: "Qualidade", icon: "📊", description: "Decisões estratégicas" },
  { name: "Segurança", icon: "🦺", description: "Controlar riscos" },
  { name: "Recepção", icon: "🚪", description: "Nova etapa" },
  { name: "Melhoria", icon: "📈", description: "Mudança como rotina" },
  { name: "Gestão", icon: "🧠", description: "Prioridades" },
  { name: "PCP", icon: "🗂️", description: "Planejamento" },
  { name: "Engenharia", icon: "🔧", description: "Melhorias técnicas" },
  { name: "Fábrica ✨", icon: "🏆", description: "Missão concluída" },
];

const pathCells = [
  { r: 0, c: 0 },
  { r: 0, c: 1 },
  { r: 0, c: 2 },
  { r: 0, c: 3 },
  { r: 0, c: 4 },
  { r: 1, c: 4 },
  { r: 2, c: 4 },
  { r: 3, c: 4 },
  { r: 4, c: 4 },
  { r: 4, c: 3 },
  { r: 4, c: 2 },
  { r: 4, c: 1 },
  { r: 4, c: 0 },
  { r: 3, c: 0 },
  { r: 2, c: 0 },
  { r: 1, c: 0 },
];

const questions = [
  {
    situation:
      "Uma fábrica tem muitos defeitos. Poucos problemas representam a maior parte dos defeitos. Qual ferramenta usar?",
    options: [
      { id: "a", text: "Programa 5S", correct: false },
      { id: "b", text: "Diagrama de Pareto", correct: true },
      { id: "c", text: "Kaizen", correct: false },
      { id: "d", text: "Matriz GUT", correct: false },
    ],
    explanation:
      "O Diagrama de Pareto identifica os problemas de maior impacto e prioriza.",
    tool: "Diagrama de Pareto",
  },
  {
    situation:
      "Um problema de segurança cresce rápido, afeta produtividade e tende a piorar. Qual ferramenta prioriza?",
    options: [
      { id: "a", text: "Matriz GUT", correct: true },
      { id: "b", text: "5S", correct: false },
      { id: "c", text: "Pareto", correct: false },
      { id: "d", text: "Kaizen", correct: false },
    ],
    explanation: "A Matriz GUT avalia Gravidade, Urgência e Tendência.",
    tool: "Matriz GUT",
  },
  {
    situation:
      "A equipe quer reduzir retrabalho e desperdícios sem grandes mudanças de uma vez. Qual abordagem?",
    options: [
      { id: "a", text: "Kaizen", correct: true },
      { id: "b", text: "Pareto", correct: false },
      { id: "c", text: "5S", correct: false },
      { id: "d", text: "GUT", correct: false },
    ],
    explanation: "Kaizen valoriza pequenas melhorias contínuas na rotina.",
    tool: "Kaizen",
  },
  {
    situation:
      "A montagem está bagunçada, ferramentas espalhadas. Qual ferramenta organiza o ambiente?",
    options: [
      { id: "a", text: "Programa 5S", correct: true },
      { id: "b", text: "Pareto", correct: false },
      { id: "c", text: "GUT", correct: false },
      { id: "d", text: "Kaizen", correct: false },
    ],
    explanation:
      "O 5S organiza: Utilização, Ordenação, Limpeza, Padronização e Disciplina.",
    tool: "Programa 5S",
  },
];

const AVATARES = ["👨‍💼", "👩‍💼", "👷‍♂️", "👷‍♀️", "🧑‍🔧", "👩‍🔬", "🧑‍🏭", "👨‍🎓"];

// ---------- Estado local ----------
const CLIENT_ID_KEY = "mq-client-id";
let clientId = localStorage.getItem(CLIENT_ID_KEY);
if (!clientId) {
  clientId = `c-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  localStorage.setItem(CLIENT_ID_KEY, clientId);
}

let salaAtual = null; // linha da tabela salas
let jogadores = []; // lista de jogadores da sala
let meuAvatar = AVATARES[0];
let meuNome = "";
let canalSala = null;
let respostaTimer = null;
let respostaSecs = 30;
let selectedOptionId = null;
let currentQuestionIndex = null;
let respostaEnviada = false;

// ---------- Elementos DOM ----------
const screens = {
  menu: document.getElementById("menu"),
  entrar: document.getElementById("entrar"),
  escolha: document.getElementById("escolha"),
  lobby: document.getElementById("lobby"),
  jogo: document.getElementById("jogo"),
  fim: document.getElementById("fim"),
  "ranking-screen": document.getElementById("ranking-screen"),
  "admin-login-screen": document.getElementById("admin-login-screen"),
  "admin-panel-screen": document.getElementById("admin-panel-screen"),
};
const $ = (id) => document.getElementById(id);

function show(name) {
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  screens[name].classList.add("active");
}

// ---------- Grid de avatares ----------
function renderAvatares() {
  const grid = $("avatar-grid");
  grid.innerHTML = "";
  AVATARES.forEach((av) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "avatar-btn" + (av === meuAvatar ? " selected" : "");
    btn.textContent = av;
    btn.addEventListener("click", () => {
      meuAvatar = av;
      renderAvatares();
    });
    grid.appendChild(btn);
  });
}

// ---------- Utilidades ----------
function gerarCodigo() {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 5; i++)
    s += letras[Math.floor(Math.random() * letras.length)];
  return s;
}

function meuJogador() {
  return jogadores.find((j) => j.client_id === clientId) || null;
}

function jogadorDaVez() {
  if (!salaAtual || jogadores.length === 0) return null;
  const ord = jogadores.slice().sort((a, b) => a.ordem - b.ordem);
  return ord[salaAtual.turno_idx % ord.length];
}

function ehMinhaVez() {
  const jv = jogadorDaVez();
  return jv && jv.client_id === clientId;
}

// ---------- Criar / Entrar em sala / Jogar Solo ----------
async function jogarSolo() {
  meuNome = "";
  meuAvatar = AVATARES[0];
  renderAvatares();
  $("escolha-erro").textContent = "";
  screens.escolha.dataset.modo = "solo";
  screens.escolha.dataset.codigo = "SOLO1";
  $("nome-jogador").value = "";
  show("escolha");
}

async function criarSala() {
  meuNome = "";
  meuAvatar = AVATARES[0];
  renderAvatares();
  $("escolha-erro").textContent = "";
  screens.escolha.dataset.modo = "criar";
  screens.escolha.dataset.codigo = "";
  $("nome-jogador").value = "";
  show("escolha");
}

async function abrirEntrar() {
  $("entrar-erro").textContent = "";
  $("input-codigo").value = "";
  show("entrar");
}

async function confirmarCodigo() {
  const codigo = $("input-codigo").value.trim().toUpperCase();
  if (codigo.length !== 5) {
    $("entrar-erro").textContent = "Código inválido — deve ter 5 caracteres.";
    return;
  }
  try {
    const { data, error } = await supabase
      .from("salas")
      .select("*")
      .eq("codigo", codigo)
      .maybeSingle();
    if (error || !data) {
      $("entrar-erro").textContent = "Sala não encontrada.";
      return;
    }
    if (data.status === "fim") {
      $("entrar-erro").textContent = "Esta partida já terminou.";
      return;
    }
    screens.escolha.dataset.codigo = codigo;
  } catch {
    $("entrar-erro").textContent = "Erro de conexão com o servidor de salas.";
    return;
  }
  meuNome = "";
  meuAvatar = AVATARES[0];
  renderAvatares();
  $("escolha-erro").textContent = "";
  screens.escolha.dataset.modo = "entrar";
  $("nome-jogador").value = "";
  show("escolha");
}

async function entrarNoLobby() {
  const nome = $("nome-jogador").value.trim();
  if (!nome) {
    $("escolha-erro").textContent = "Digite seu nome.";
    return;
  }
  meuNome = nome;
  const modo = screens.escolha.dataset.modo;

  if (modo === "solo") {
    salaAtual = {
      id: "local-solo",
      codigo: "SOLO1",
      host_client_id: clientId,
      status: "lobby",
      turno_idx: 0,
      isLocal: true,
    };
    jogadores = [
      {
        id: "j1",
        sala_id: "local-solo",
        client_id: clientId,
        nome: meuNome,
        avatar: meuAvatar,
        ordem: 0,
        pronto: true,
        vidas: 3,
        pontos: 0,
        posicao: 0,
        ferramentas: [],
      },
      {
        id: "j2",
        sala_id: "local-solo",
        client_id: "bot-1",
        nome: "Fábrica Bot 🤖",
        avatar: "🤖",
        ordem: 1,
        pronto: true,
        vidas: 3,
        pontos: 0,
        posicao: 0,
        ferramentas: [],
        isBot: true,
      },
    ];
    entrarNaTelaCorreta();
    return;
  }

  let useLocalFallback = false;
  if (modo === "criar") {
    // Cria nova sala com código aleatório
    let codigo,
      sala,
      tentativas = 0;
    while (tentativas < 3) {
      codigo = gerarCodigo();
      try {
        const { data, error } = await supabase
          .from("salas")
          .insert({
            codigo,
            host_client_id: clientId,
            status: "lobby",
            turno_idx: 0,
          })
          .select()
          .single();
        if (!error && data) {
          sala = data;
          break;
        }
      } catch (err) {
        console.warn("Supabase error creating room:", err);
        break;
      }
      tentativas++;
    }
    if (!sala) {
      useLocalFallback = true;
      salaAtual = {
        id: "local-" + Date.now(),
        codigo: gerarCodigo(),
        host_client_id: clientId,
        status: "lobby",
        turno_idx: 0,
        isLocal: true,
      };
    } else {
      salaAtual = sala;
    }
  } else {
    const codigo = screens.escolha.dataset.codigo;
    try {
      const { data } = await supabase
        .from("salas")
        .select("*")
        .eq("codigo", codigo)
        .maybeSingle();
      if (!data) {
        $("escolha-erro").textContent = "Sala expirou ou não existe.";
        return;
      }
      salaAtual = data;
    } catch {
      $("escolha-erro").textContent = "Erro ao conectar à sala.";
      return;
    }
  }

  if (salaAtual.isLocal || useLocalFallback) {
    jogadores = [
      {
        id: "j1",
        sala_id: salaAtual.id,
        client_id: clientId,
        nome: meuNome,
        avatar: meuAvatar,
        ordem: 0,
        pronto: false,
        vidas: 3,
        pontos: 0,
        posicao: 0,
        ferramentas: [],
      },
    ];
  } else {
    try {
      const { data: existente } = await supabase
        .from("jogadores")
        .select("*")
        .eq("sala_id", salaAtual.id)
        .eq("client_id", clientId)
        .maybeSingle();

      const ordem = existente ? existente.ordem : await contarJogadores();
      if (existente) {
        await supabase
          .from("jogadores")
          .update({ nome: meuNome, avatar: meuAvatar, pronto: false })
          .eq("id", existente.id);
      } else {
        await supabase.from("jogadores").insert({
          sala_id: salaAtual.id,
          client_id: clientId,
          nome: meuNome,
          avatar: meuAvatar,
          ordem,
        });
      }

      await carregarJogadores();
      subscribeSala();
    } catch (err) {
      console.warn("Erro ao registrar no Supabase, ativando modo local:", err);
      salaAtual.isLocal = true;
      jogadores = [
        {
          id: "j1",
          sala_id: salaAtual.id,
          client_id: clientId,
          nome: meuNome,
          avatar: meuAvatar,
          ordem: 0,
          pronto: false,
          vidas: 3,
          pontos: 0,
          posicao: 0,
          ferramentas: [],
        },
      ];
    }
  }

  entrarNaTelaCorreta();
}

async function contarJogadores() {
  const { count } = await supabase
    .from("jogadores")
    .select("*", { count: "exact", head: true })
    .eq("sala_id", salaAtual.id);
  return count || 0;
}

async function carregarJogadores() {
  const { data } = await supabase
    .from("jogadores")
    .select("*")
    .eq("sala_id", salaAtual.id)
    .order("ordem");
  jogadores = data || [];
}

async function recarregarSala() {
  const { data } = await supabase
    .from("salas")
    .select("*")
    .eq("id", salaAtual.id)
    .maybeSingle();
  if (data) salaAtual = data;
}

// ---------- Realtime ----------
function subscribeSala() {
  if (canalSala) supabase.removeChannel(canalSala);
  canalSala = supabase
    .channel(`sala-${salaAtual.id}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "jogadores",
        filter: `sala_id=eq.${salaAtual.id}`,
      },
      async () => {
        await carregarJogadores();
        renderTudo();
      },
    )
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "salas",
        filter: `id=eq.${salaAtual.id}`,
      },
      async (payload) => {
        const antesStatus = salaAtual.status;
        const antesTurno = salaAtual.turno_idx;
        salaAtual = payload.new;
        if (antesStatus === "lobby" && salaAtual.status === "jogando") {
          show("jogo");
          resetChallenge("A partida começou!");
        }
        if (
          antesTurno !== salaAtual.turno_idx &&
          salaAtual.status === "jogando"
        ) {
          resetChallenge("Aguardando o próximo jogador rolar o dado.");
        }
        if (salaAtual.status === "fim") mostrarFim();
        renderTudo();
      },
    )
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "eventos",
        filter: `sala_id=eq.${salaAtual.id}`,
      },
      (payload) => tratarEvento(payload.new),
    )
    .subscribe();
}

async function tratarEvento(ev) {
  logEvento(ev);
  if (ev.tipo === "pergunta") {
    // Todos veem a pergunta ao mesmo tempo
    currentQuestionIndex = ev.payload.qIndex;
    exibirPergunta(ev.payload.jogadorNome);
  }
}

function logEvento(ev) {
  const box = $("log-eventos");
  if (!box) return;
  const item = document.createElement("div");
  item.className = "log-item";
  const jogador = jogadores.find((j) => j.id === ev.payload.jogadorId);
  const nome = jogador?.nome || ev.payload.jogadorNome || "Alguém";
  if (ev.tipo === "dado")
    item.textContent = `🎲 ${nome} tirou ${ev.payload.roll} → ${boardSpaces[ev.payload.novaPos]?.name || "?"}`;
  else if (ev.tipo === "acerto")
    item.textContent = `✅ ${nome} acertou (+20 pts) — ${ev.payload.tool}`;
  else if (ev.tipo === "erro") item.textContent = `❌ ${nome} errou (-1 vida)`;
  else if (ev.tipo === "tempo")
    item.textContent = `⏰ ${nome} não respondeu a tempo`;
  else return;
  box.prepend(item);
  while (box.childElementCount > 20) box.removeChild(box.lastChild);
}

// ---------- Decidir tela ao entrar ----------
function entrarNaTelaCorreta() {
  if (salaAtual.status === "lobby") show("lobby");
  else if (salaAtual.status === "jogando") {
    show("jogo");
    resetChallenge("Aguardando o próximo jogador rolar o dado.");
  } else if (salaAtual.status === "fim") mostrarFim();
  renderTudo();
}

// ---------- Render ----------
function renderTudo() {
  if (screens.lobby.classList.contains("active")) renderLobby();
  if (screens.jogo.classList.contains("active")) renderJogo();
}

function renderLobby() {
  $("sala-codigo").textContent = salaAtual.codigo;
  $("lobby-count").textContent = jogadores.length;
  const eu = meuJogador();
  const todosProntos =
    jogadores.length >= 2 && jogadores.every((j) => j.pronto);
  $("lobby-status").textContent = todosProntos ? "Todos prontos" : "Aguardando";

  const grid = $("player-list");
  grid.innerHTML = "";
  jogadores.forEach((j) => {
    const card = document.createElement("div");
    card.className =
      "player-card" +
      (j.client_id === clientId ? " me" : "") +
      (j.client_id === salaAtual.host_client_id ? " host" : "");
    card.innerHTML = `
      <div class="avatar">${j.avatar}</div>
      <div class="nome">${escapeHtml(j.nome)}</div>
      <div class="status ${j.pronto ? "ready" : "wait"}">${j.pronto ? "Pronto ✓" : "Aguardando"}</div>
    `;
    grid.appendChild(card);
  });

  if (eu)
    $("btn-pronto").textContent = eu.pronto
      ? "Cancelar pronto"
      : "Estou pronto";

  const souHost = eu && eu.client_id === salaAtual.host_client_id;
  const btnIniciar = $("btn-iniciar-partida");
  btnIniciar.hidden = !souHost;
  btnIniciar.disabled = !todosProntos;

  $("lobby-info").textContent = souHost
    ? todosProntos
      ? "Você é o host. Pode iniciar a partida!"
      : "Você é o host. A partida inicia quando todos estiverem prontos (mín. 2 jogadores)."
    : "Aguarde o host iniciar a partida.";
}

function renderJogo() {
  $("jogo-codigo").textContent = salaAtual.codigo;
  const jv = jogadorDaVez();
  $("turno-de").textContent = jv
    ? `Vez de: ${jv.avatar} ${jv.nome}${jv.client_id === clientId ? " (você!)" : ""}`
    : "Vez de: —";

  const eu = meuJogador();
  if (eu) {
    $("meu-vidas").textContent = eu.vidas;
    $("meu-pontos").textContent = eu.pontos;
    $("meu-casa").textContent = boardSpaces[eu.posicao]?.name || "-";
  }

  // Tabuleiro (mostra posições de todos os jogadores)
  const board = $("board");
  board.innerHTML = "";
  const cellByPos = {};
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const idx = pathCells.findIndex((p) => p.r === r && p.c === c);
      const cell = document.createElement("div");
      cell.className = "board-cell";
      if (idx === -1) cell.classList.add("blank");
      else {
        const sp = boardSpaces[idx];
        cell.innerHTML = `<span class="cell-icon">${sp.icon}</span>
          <div><div class="cell-title">${sp.name}</div><div class="cell-meta">${sp.description}</div></div>
          <div class="cell-tokens" style="display:flex;gap:2px;flex-wrap:wrap;"></div>`;
        cellByPos[idx] = cell.querySelector(".cell-tokens");
        if (jv && jv.posicao === idx) cell.classList.add("current");
      }
      board.appendChild(cell);
    }
  }
  jogadores.forEach((j) => {
    const holder = cellByPos[j.posicao];
    if (!holder) return;
    const tok = document.createElement("span");
    tok.textContent = j.avatar;
    tok.title = j.nome;
    tok.style.fontSize = "1.2rem";
    holder.appendChild(tok);
  });

  // Mini lista de jogadores com destaque do turno
  const mini = $("players-mini");
  mini.innerHTML = "";
  jogadores
    .slice()
    .sort((a, b) => a.ordem - b.ordem)
    .forEach((j, i) => {
      const item = document.createElement("div");
      item.className =
        "player-mini" +
        (i === salaAtual.turno_idx % jogadores.length ? " turno" : "");
      item.innerHTML = `<span class="av">${j.avatar}</span>${escapeHtml(j.nome)} · ❤️${j.vidas} · ⭐${j.pontos}`;
      mini.appendChild(item);
    });

  // Botão dado — só habilita se for minha vez, sem pergunta ativa e com vidas > 0
  const perguntaAtiva = !$("desafio-card").hidden;
  const semVidas = eu && eu.vidas <= 0;
  $("btn-dado").disabled = !ehMinhaVez() || perguntaAtiva || semVidas;

  if (semVidas) {
    $("resultado-dado").textContent = "💀 GAME OVER — Sem Vidas!";
    $("resultado-dado").className = "dice-chip glow-red";
    verificarFim();
  }
}

function escapeHtml(s) {
  return String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}

// ---------- Helper & Bot Logic ----------
let botTimer = null;
let botExecutando = false;

function checkBotTurn() {
  if (!salaAtual || salaAtual.status !== "jogando" || botExecutando) return;
  const jv = jogadorDaVez();
  if (jv && jv.isBot && !botTimer) {
    botTimer = setTimeout(async () => {
      botTimer = null;
      botExecutando = true;
      await botJogar(jv);
      botExecutando = false;
    }, 1200);
  }
}

async function animarRolagemDado(nomeJogador, eHumano, roll, novaPos) {
  const el = $("resultado-dado");
  const btnDado = $("btn-dado");
  if (btnDado) btnDado.disabled = true;

  el.classList.add("rolling");
  el.classList.remove("pop");

  const faces = ["🎲 1", "🎲 2", "🎲 3", "🎲 1", "🎲 2", "🎲 3"];
  const interval = setInterval(() => {
    const f = faces[Math.floor(Math.random() * faces.length)];
    el.textContent = `${f} Rolando...`;
  }, 80);

  await new Promise((r) => setTimeout(r, 600));
  clearInterval(interval);

  el.classList.remove("rolling");
  const texto = eHumano
    ? `🎲 Você tirou ${roll} → ${boardSpaces[novaPos].name}`
    : `🎲 ${nomeJogador} tirou ${roll} → ${boardSpaces[novaPos].name}`;
  el.textContent = texto;

  el.classList.add("pop");
  setTimeout(() => el.classList.remove("pop"), 400);
}

async function botJogar(bot) {
  if (salaAtual.status !== "jogando") return;
  const roll = 1 + Math.floor(Math.random() * 3);
  const novaPos = Math.min(boardSpaces.length - 1, bot.posicao + roll);

  await animarRolagemDado(bot.nome, false, roll, novaPos);
  bot.posicao = novaPos;

  logEvento({
    tipo: "dado",
    payload: { jogadorId: bot.id, jogadorNome: bot.nome, roll, novaPos },
  });

  if (novaPos === boardSpaces.length - 1) {
    bot.pontos += 50;
    await finalizarPartida();
    return;
  }

  const qIndex = novaPos % questions.length;
  const q = questions[qIndex];

  // Bot acerta com 75% de chance
  const acertou = Math.random() < 0.75;
  if (acertou) {
    bot.pontos += 20;
    if (!bot.ferramentas.includes(q.tool)) bot.ferramentas.push(q.tool);
    logEvento({
      tipo: "acerto",
      payload: { jogadorId: bot.id, jogadorNome: bot.nome, tool: q.tool },
    });
  } else {
    bot.vidas = Math.max(0, bot.vidas - 1);
    bot.posicao = Math.max(0, bot.posicao - 1);
    logEvento({
      tipo: "erro",
      payload: { jogadorId: bot.id, jogadorNome: bot.nome },
    });
  }

  renderTudo();
  await new Promise((r) => setTimeout(r, 1000));
  await proximoTurno();
  await verificarFim();
}

async function proximoTurno() {
  const total = jogadores.length;
  if (total === 0) return;
  const novoIdx = (salaAtual.turno_idx + 1) % total;
  salaAtual.turno_idx = novoIdx;
  if (!salaAtual.isLocal) {
    try {
      await supabase
        .from("salas")
        .update({ turno_idx: novoIdx })
        .eq("id", salaAtual.id);
    } catch (err) {
      console.warn("Erro ao atualizar turno:", err);
    }
  }
  renderTudo();
  checkBotTurn();
}

// ---------- Rolar dado ----------
async function rolarDado() {
  if (!ehMinhaVez()) return;
  const eu = meuJogador();
  if (!eu) return;

  const roll = 1 + Math.floor(Math.random() * 3); // 1..3
  const novaPos = Math.min(boardSpaces.length - 1, eu.posicao + roll);

  await animarRolagemDado(eu.nome, true, roll, novaPos);
  eu.posicao = novaPos;

  if (!salaAtual.isLocal) {
    try {
      await supabase
        .from("jogadores")
        .update({ posicao: novaPos })
        .eq("id", eu.id);
    } catch (err) {
      console.warn("Erro ao atualizar posição:", err);
    }
  }

  logEvento({
    tipo: "dado",
    payload: { jogadorId: eu.id, jogadorNome: eu.nome, roll, novaPos },
  });

  // Chegou no final?
  if (novaPos === boardSpaces.length - 1) {
    eu.pontos += 50;
    if (!salaAtual.isLocal) {
      try {
        await supabase.from("eventos").insert({
          sala_id: salaAtual.id,
          tipo: "dado",
          payload: { jogadorId: eu.id, jogadorNome: eu.nome, roll, novaPos },
        });
        await supabase
          .from("jogadores")
          .update({ pontos: eu.pontos })
          .eq("id", eu.id);
      } catch (err) {
        console.warn("Erro no evento final:", err);
      }
    }
    await finalizarPartida();
    return;
  }

  const qIndex = novaPos % questions.length;
  currentQuestionIndex = qIndex;

  if (!salaAtual.isLocal) {
    try {
      await supabase.from("eventos").insert({
        sala_id: salaAtual.id,
        tipo: "dado",
        payload: { jogadorId: eu.id, jogadorNome: eu.nome, roll, novaPos },
      });
      await supabase.from("eventos").insert({
        sala_id: salaAtual.id,
        tipo: "pergunta",
        payload: { jogadorId: eu.id, jogadorNome: eu.nome, qIndex },
      });
    } catch (err) {
      console.warn("Erro ao enviar eventos:", err);
    }
  }

  exibirPergunta(eu.nome);
}

// ---------- Desafio ----------
function resetChallenge(msg) {
  stopTimer();
  $("desafio-card").hidden = true;
  $("titulo-desafio").textContent = "Aguardando próxima jogada";
  $("descricao-situacao").textContent = msg || "";
  $("feedback").innerHTML = "";
  $("feedback").className = "feedback-box";
  $("btn-confirmar").disabled = true;
  selectedOptionId = null;
  respostaEnviada = false;
  respostaSecs = 30;
  currentQuestionIndex = null;
}

function exibirPergunta(nomeJogador) {
  if (currentQuestionIndex === null) return;
  const q = questions[currentQuestionIndex];
  const jv = jogadorDaVez();
  const minha = jv && jv.client_id === clientId;

  $("desafio-card").hidden = false;
  $("titulo-desafio").textContent = minha
    ? "Sua vez de responder!"
    : `${nomeJogador} está respondendo…`;
  $("descricao-situacao").textContent = minha
    ? "Escolha a alternativa correta antes do tempo acabar."
    : "Aguarde a resposta para o jogo avançar.";
  $("situacao").textContent = q.situation;
  $("feedback").innerHTML = "";
  $("feedback").className = "feedback-box";

  const cont = $("opcoes-container");
  cont.innerHTML = "";
  q.options.forEach((op) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option-btn";
    btn.textContent = op.text;
    btn.disabled = !minha;
    btn.addEventListener("click", () => {
      if (!minha || respostaEnviada) return;
      selectedOptionId = op.id;
      cont
        .querySelectorAll(".option-btn")
        .forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      $("btn-confirmar").disabled = false;
    });
    cont.appendChild(btn);
  });

  $("btn-confirmar").disabled = true;
  $("btn-confirmar").hidden = !minha;
  respostaEnviada = false;
  startTimer(minha);
  renderTudo();
}

function startTimer(minha) {
  stopTimer();
  respostaSecs = 30;
  $("timer-remaining").textContent = respostaSecs;
  respostaTimer = setInterval(async () => {
    respostaSecs--;
    $("timer-remaining").textContent = respostaSecs;
    if (respostaSecs <= 0) {
      stopTimer();
      if (minha && !respostaEnviada) await tempoEsgotado();
    }
  }, 1000);
}
function stopTimer() {
  if (respostaTimer) {
    clearInterval(respostaTimer);
    respostaTimer = null;
  }
}

async function confirmarResposta() {
  if (respostaEnviada || currentQuestionIndex === null) return;
  const jv = jogadorDaVez();
  if (!jv || jv.client_id !== clientId) return;
  if (!selectedOptionId) return;

  const q = questions[currentQuestionIndex];
  const op = q.options.find((o) => o.id === selectedOptionId);
  respostaEnviada = true;
  stopTimer();

  const cont = $("opcoes-container");
  cont.querySelectorAll(".option-btn").forEach((b) => {
    b.disabled = true;
    const id = b.textContent;
    const opt = q.options.find((o) => o.text === id);
    if (opt && opt.correct) b.classList.add("correct");
    else if (opt && b.classList.contains("selected")) b.classList.add("wrong");
  });

  const eu = meuJogador();
  if (op.correct) {
    const ferramentas = Array.isArray(eu.ferramentas) ? eu.ferramentas : [];
    if (!ferramentas.includes(q.tool)) ferramentas.push(q.tool);
    eu.pontos += 20;
    eu.ferramentas = ferramentas;
    $("feedback").innerHTML = `<strong>Correto!</strong> ${q.explanation}`;
    $("feedback").className = "feedback-box success";

    logEvento({
      tipo: "acerto",
      payload: { jogadorId: eu.id, jogadorNome: eu.nome, tool: q.tool },
    });

    if (!salaAtual.isLocal) {
      try {
        await supabase
          .from("jogadores")
          .update({ pontos: eu.pontos, ferramentas })
          .eq("id", eu.id);
        await supabase.from("eventos").insert({
          sala_id: salaAtual.id,
          tipo: "acerto",
          payload: { jogadorId: eu.id, jogadorNome: eu.nome, tool: q.tool },
        });
      } catch (err) {
        console.warn("Erro ao salvar acerto:", err);
      }
    }
  } else {
    const novasVidas = Math.max(0, eu.vidas - 1);
    const novaPos = Math.max(0, eu.posicao - 1);
    eu.vidas = novasVidas;
    eu.posicao = novaPos;
    $("feedback").innerHTML = `<strong>Incorreto!</strong> ${q.explanation}`;
    $("feedback").className = "feedback-box error";

    logEvento({
      tipo: "erro",
      payload: { jogadorId: eu.id, jogadorNome: eu.nome },
    });

    if (!salaAtual.isLocal) {
      try {
        await supabase
          .from("jogadores")
          .update({ vidas: novasVidas, posicao: novaPos })
          .eq("id", eu.id);
        await supabase.from("eventos").insert({
          sala_id: salaAtual.id,
          tipo: "erro",
          payload: { jogadorId: eu.id, jogadorNome: eu.nome },
        });
      } catch (err) {
        console.warn("Erro ao salvar erro:", err);
      }
    }
  }

  setTimeout(async () => {
    resetChallenge("Sua vez de jogar!");
    const fim = await verificarFim();
    if (!fim) {
      await proximoTurno();
    }
  }, 2500);
}

async function tempoEsgotado() {
  respostaEnviada = true;
  const eu = meuJogador();
  const novasVidas = Math.max(0, eu.vidas - 1);
  eu.vidas = novasVidas;
  $("feedback").innerHTML = `<strong>Tempo esgotado!</strong>`;
  $("feedback").className = "feedback-box error";

  logEvento({
    tipo: "tempo",
    payload: { jogadorId: eu.id, jogadorNome: eu.nome },
  });

  if (!salaAtual.isLocal) {
    try {
      await supabase
        .from("jogadores")
        .update({ vidas: novasVidas })
        .eq("id", eu.id);
      await supabase.from("eventos").insert({
        sala_id: salaAtual.id,
        tipo: "tempo",
        payload: { jogadorId: eu.id, jogadorNome: eu.nome },
      });
    } catch (err) {
      console.warn("Erro ao salvar tempo esgotado:", err);
    }
  }

  setTimeout(async () => {
    resetChallenge("Sua vez de jogar!");
    const fim = await verificarFim();
    if (!fim) {
      await proximoTurno();
    }
  }, 2000);
}

async function verificarFim() {
  if (!salaAtual.isLocal) await carregarJogadores();
  const eu = meuJogador();
  const algumChegou = jogadores.some(
    (j) => j.posicao === boardSpaces.length - 1,
  );

  // Game Over: se o jogador humano zerar as vidas OU todos zerarem as vidas
  const semVidasEu = eu && eu.vidas <= 0;
  const todosSemVida =
    jogadores.length > 0 && jogadores.every((j) => j.vidas <= 0);
  const eGameOver = semVidasEu || todosSemVida;

  if (algumChegou || eGameOver) {
    await finalizarPartida(eGameOver);
    return true;
  }
  return false;
}

async function finalizarPartida(isGameOver = false) {
  salaAtual.status = "fim";
  salaAtual.isGameOver =
    isGameOver || (meuJogador() && meuJogador().vidas <= 0);
  if (!salaAtual.isLocal) {
    try {
      await supabase
        .from("salas")
        .update({ status: "fim" })
        .eq("id", salaAtual.id);
    } catch (err) {
      console.warn("Erro ao finalizar partida no Supabase:", err);
    }
  }
  mostrarFim();
}

function mostrarFim() {
  show("fim");
  const eu = meuJogador();
  const eGameOver =
    (salaAtual && salaAtual.isGameOver) || (eu && eu.vidas <= 0);

  const tituloFinal = $("titulo-final");
  const eyebrowFinal = document.querySelector("#fim .eyebrow");

  if (eGameOver) {
    if (eyebrowFinal)
      eyebrowFinal.textContent = "CRITICAL SYSTEM FAILURE — 0 LIVES REMAINING";
    if (tituloFinal) {
      tituloFinal.textContent = "💀 GAME OVER — Fim de Jogo!";
      tituloFinal.className = "glow-red";
    }
  } else {
    if (eyebrowFinal) eyebrowFinal.textContent = "Partida encerrada";
    const ordenados = jogadores.slice().sort((a, b) => b.pontos - a.pontos);
    if (tituloFinal) {
      tituloFinal.textContent = ordenados[0]
        ? `🏆 ${ordenados[0].nome} venceu com ${ordenados[0].pontos} pontos!`
        : "Missão concluída!";
      tituloFinal.className = "glow-green";
    }
  }

  const ordenados = jogadores.slice().sort((a, b) => b.pontos - a.pontos);
  const cont = $("ranking-final");
  cont.innerHTML = "";
  ordenados.forEach((j, i) => {
    const row = document.createElement("div");
    const eVitoria = i === 0 && !eGameOver;
    row.className = "rank-row" + (eVitoria ? " first" : "");
    row.innerHTML = `
      <div class="pos">${i + 1}º</div>
      <div class="av">${j.avatar}</div>
      <div class="info"><strong>${escapeHtml(j.nome)}</strong><span>${(j.ferramentas || []).join(", ") || "—"}</span></div>
      <div class="pontos">${j.pontos} pts ${j.vidas <= 0 ? "(💀 Eliminado)" : ""}</div>
    `;
    cont.appendChild(row);

    // Registra resultados no Ranking Global se for humano
    if (!j.isBot) {
      salvarNoRankingGlobal(j.nome, j.avatar, j.pontos, eVitoria);
    }
  });
}

// ---------- RANKING GLOBAL & HALL DA FAMA ----------
const RANKING_KEY = "mq-leaderboard-global";

function obterRankingLocal() {
  try {
    const raw = localStorage.getItem(RANKING_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

async function salvarNoRankingGlobal(nome, avatar, pontos, vitoria) {
  if (!nome) return;
  const list = obterRankingLocal();
  let item = list.find((x) => x.nome.toLowerCase() === nome.toLowerCase());

  if (item) {
    if (pontos > item.pontosMax) item.pontosMax = pontos;
    if (avatar) item.avatar = avatar;
    item.partidas = (item.partidas || 0) + 1;
    if (vitoria) item.vitorias = (item.vitorias || 0) + 1;
    item.ultimaPartida = new Date().toLocaleDateString("pt-BR");
  } else {
    item = {
      nome,
      avatar: avatar || "👨‍💼",
      pontosMax: pontos,
      vitorias: vitoria ? 1 : 0,
      partidas: 1,
      ultimaPartida: new Date().toLocaleDateString("pt-BR"),
    };
    list.push(item);
  }

  localStorage.setItem(RANKING_KEY, JSON.stringify(list));

  // Tenta sincronizar na nuvem do Supabase
  try {
    await supabase.from("ranking_global").upsert(
      {
        nome: item.nome,
        avatar: item.avatar,
        pontos_max: item.pontosMax,
        vitorias: item.vitorias,
        partidas: item.partidas,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "nome" },
    );
  } catch (err) {
    console.warn("Ranking sincronizado apenas localmente:", err);
  }
}

async function abrirRanking() {
  show("ranking-screen");
  const cont = $("lista-ranking-global");
  if (!cont) return;
  cont.innerHTML =
    "<p class='descricao glow-amber'>⌛ Carregando Hall da Fama...</p>";

  let ranking = obterRankingLocal();

  try {
    const { data, error } = await supabase
      .from("ranking_global")
      .select("*")
      .order("pontos_max", { ascending: false })
      .limit(20);

    if (!error && data && data.length > 0) {
      // Mescla dados remotos e locais
      data.forEach((r) => {
        const idx = ranking.findIndex(
          (x) => x.nome.toLowerCase() === r.nome.toLowerCase(),
        );
        const itemSupa = {
          nome: r.nome,
          avatar: r.avatar || "👨‍💼",
          pontosMax: r.pontos_max || 0,
          vitorias: r.vitorias || 0,
          partidas: r.partidas || 1,
          ultimaPartida: r.updated_at
            ? new Date(r.updated_at).toLocaleDateString("pt-BR")
            : "Recente",
        };
        if (idx >= 0) {
          ranking[idx] = {
            ...ranking[idx],
            pontosMax: Math.max(ranking[idx].pontosMax, itemSupa.pontosMax),
            vitorias: Math.max(ranking[idx].vitorias, itemSupa.vitorias),
            partidas: Math.max(ranking[idx].partidas, itemSupa.partidas),
          };
        } else {
          ranking.push(itemSupa);
        }
      });
    }
  } catch (err) {
    console.warn("Usando ranking local offline:", err);
  }

  // Ordena por Maior Pontuação -> Mais Vitórias
  ranking.sort((a, b) => b.pontosMax - a.pontosMax || b.vitorias - a.vitorias);

  cont.innerHTML = "";
  if (ranking.length === 0) {
    cont.innerHTML = `
      <div class="feedback-box">
        Nenhum recorde registrado ainda. Jogue uma partida para entrar no Hall da Fama!
      </div>
    `;
    return;
  }

  ranking.slice(0, 15).forEach((item, index) => {
    const trofeus = ["🥇", "🥈", "🥉"];
    const posSimbolo = trofeus[index] || `${index + 1}º`;
    const row = document.createElement("div");
    row.className = "rank-row" + (index === 0 ? " first" : "");
    row.innerHTML = `
      <div class="pos">${posSimbolo}</div>
      <div class="av">${item.avatar || "👨‍💼"}</div>
      <div class="info">
        <strong>${escapeHtml(item.nome)}</strong>
        <span>${item.vitorias || 0} Vitórias • ${item.partidas || 1} Partidas</span>
      </div>
      <div class="pontos">${item.pontosMax} pts</div>
    `;
    cont.appendChild(row);
  });
}

// ---------- PAINEL DE ADMINISTRAÇÃO E MONITOR EM TEMPO REAL ----------
let adminAutenticado = false;
let adminMonitorTimer = null;

function abrirAdmin() {
  if (adminAutenticado) {
    show("admin-panel-screen");
    atualizarMonitorAdmin();
  } else {
    $("input-admin-pass").value = "";
    $("admin-login-erro").textContent = "";
    show("admin-login-screen");
  }
}

function autenticarAdmin() {
  const senha = $("input-admin-pass").value.trim();
  if (senha === "jeff123") {
    adminAutenticado = true;
    $("admin-login-erro").textContent = "";
    $("input-admin-pass").value = "";
    show("admin-panel-screen");
    atualizarMonitorAdmin();
  } else {
    $("admin-login-erro").textContent = "❌ Senha incorreta! Acesso negado.";
  }
}

async function atualizarMonitorAdmin() {
  if (!adminAutenticado) return;
  const statusMsg = $("admin-status-msg");
  if (statusMsg) statusMsg.textContent = "⌛ Atualizando partidas...";

  let salasGrid = [];
  try {
    const { data: salas, error } = await supabase
      .from("salas")
      .select("*, jogadores(*)")
      .order("created_at", { ascending: false })
      .limit(12);

    if (!error && salas) {
      salasGrid = salas;
    }
  } catch (err) {
    console.warn("Erro ao buscar salas no Supabase:", err);
  }

  // Se houver partida local ativa no navegador
  if (salaAtual && salaAtual.isLocal) {
    const jaExiste = salasGrid.some((s) => s.codigo === salaAtual.codigo);
    if (!jaExiste) {
      salasGrid.unshift({
        id: "local-room",
        codigo: salaAtual.codigo + " (SOLO)",
        status: salaAtual.status,
        turno_idx: salaAtual.turno_idx,
        jogadores: jogadores,
        isLocal: true,
      });
    }
  }

  // Estatísticas do painel
  let totalJogadores = 0;
  let salasAtivasCount = 0;

  salasGrid.forEach((s) => {
    const jog = s.jogadores || [];
    totalJogadores += jog.length;
    if (s.status === "jogando" || s.status === "lobby") {
      salasAtivasCount++;
    }
  });

  $("admin-stat-salas").textContent = salasGrid.length;
  $("admin-stat-jogadores").textContent = totalJogadores;
  $("admin-stat-ativas").textContent = salasAtivasCount;

  const container = $("admin-salas-container");
  container.innerHTML = "";

  if (salasGrid.length === 0) {
    container.innerHTML = `
      <div class="glass panel-center" style="grid-column: 1 / -1; text-align: center;">
        <p class="descricao">Nenhuma sala ativa encontrada no servidor neste momento.</p>
      </div>
    `;
    if (statusMsg) statusMsg.textContent = "● Monitor em tempo real ativo";
    return;
  }

  salasGrid.forEach((sala) => {
    const card = document.createElement("div");
    card.className = `admin-sala-card ${sala.status === "jogando" ? "ativa" : sala.status}`;

    const jogList = sala.jogadores || [];
    const turnoIdx = sala.turno_idx || 0;
    const jogDaVez = jogList[turnoIdx % Math.max(1, jogList.length)];

    let playersHtml = "";
    if (jogList.length === 0) {
      playersHtml = `<div class="admin-player-item"><span>Aguardando jogadores...</span></div>`;
    } else {
      playersHtml = jogList
        .map((j, i) => {
          const ehTurno =
            i === turnoIdx % jogList.length && sala.status === "jogando";
          return `
            <div class="admin-player-item ${ehTurno ? "turn-now" : ""}">
              <span>${j.avatar || "👨‍💼"} <strong>${escapeHtml(j.nome)}</strong> ${ehTurno ? "🎲 (Vez)" : ""}</span>
              <span class="v-stat">❤️ ${j.vidas ?? 3} | ⭐ ${j.pontos ?? 0} pts</span>
            </div>
          `;
        })
        .join("");
    }

    card.innerHTML = `
      <div class="admin-sala-header">
        <span class="admin-sala-codigo">SALA: ${sala.codigo}</span>
        <span class="admin-sala-badge ${sala.status}">${sala.status}</span>
      </div>
      <div class="admin-players-list">
        ${playersHtml}
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-top: auto;">
        <span style="font-size:0.8rem; color:var(--crt-text-dim);">
          ${jogDaVez && sala.status === "jogando" ? `Vez de: <strong>${escapeHtml(jogDaVez.nome)}</strong>` : `${jogList.length} jogador(es)`}
        </span>
        ${
          !sala.isLocal && sala.status !== "fim"
            ? `<button class="aqua aqua-green btn-encerrar-admin" data-id="${sala.id}" style="padding:4px 8px; font-size:0.6rem;">Encerrar</button>`
            : ""
        }
      </div>
    `;

    container.appendChild(card);
  });

  // Event Listeners dos botões de encerrar sala pelo Admin
  document.querySelectorAll(".btn-encerrar-admin").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      const idSala = e.target.getAttribute("data-id");
      if (confirm(`Tem certeza que deseja encerrar a sala ${idSala}?`)) {
        try {
          await supabase
            .from("salas")
            .update({ status: "fim" })
            .eq("id", idSala);
          atualizarMonitorAdmin();
        } catch (err) {
          alert("Erro ao encerrar sala: " + err.message);
        }
      }
    });
  });

  if (statusMsg) statusMsg.textContent = "● Monitor em tempo real ativo";
}

// ---------- Sair / voltar ----------
async function sairSala() {
  const eu = meuJogador();
  if (eu && !salaAtual?.isLocal) {
    try {
      await supabase.from("jogadores").delete().eq("id", eu.id);
    } catch (err) {
      console.warn("Erro ao remover jogador:", err);
    }
  }
  if (canalSala) {
    try {
      supabase.removeChannel(canalSala);
    } catch {}
    canalSala = null;
  }
  salaAtual = null;
  jogadores = [];
  show("menu");
}

// ---------- Eventos DOM ----------
$("btn-solo")?.addEventListener("click", jogarSolo);
$("btn-criar").addEventListener("click", criarSala);
$("btn-entrar").addEventListener("click", abrirEntrar);
$("btn-voltar-entrar").addEventListener("click", () => show("menu"));
$("btn-confirmar-codigo").addEventListener("click", confirmarCodigo);
$("btn-voltar-escolha").addEventListener("click", () =>
  show(screens.escolha.dataset.modo === "criar" ? "menu" : "entrar"),
);
$("btn-entrar-lobby").addEventListener("click", entrarNoLobby);
$("btn-sair-sala").addEventListener("click", sairSala);
$("btn-pronto").addEventListener("click", async () => {
  const eu = meuJogador();
  if (!eu) return;
  eu.pronto = !eu.pronto;
  if (!salaAtual.isLocal) {
    try {
      await supabase
        .from("jogadores")
        .update({ pronto: eu.pronto })
        .eq("id", eu.id);
    } catch (err) {
      console.warn("Erro ao atualizar status pronto:", err);
    }
  }
  renderTudo();
});
$("btn-iniciar-partida").addEventListener("click", async () => {
  const eu = meuJogador();
  if (!eu || eu.client_id !== salaAtual.host_client_id) return;
  const minPlayers = salaAtual.isLocal ? 1 : 2;
  if (!(jogadores.length >= minPlayers && jogadores.every((j) => j.pronto)))
    return;
  salaAtual.status = "jogando";
  salaAtual.turno_idx = 0;
  if (!salaAtual.isLocal) {
    try {
      await supabase
        .from("salas")
        .update({ status: "jogando", turno_idx: 0 })
        .eq("id", salaAtual.id);
    } catch (err) {
      console.warn("Erro ao iniciar partida no Supabase:", err);
    }
  }
  show("jogo");
  resetChallenge("A partida começou!");
  renderTudo();
  checkBotTurn();
});
$("btn-dado").addEventListener("click", rolarDado);
$("btn-confirmar").addEventListener("click", confirmarResposta);
$("btn-voltar-menu").addEventListener("click", () => {
  salaAtual = null;
  jogadores = [];
  show("menu");
});

// Eventos de Navegação do Header CRT
$("nav-home")?.addEventListener("click", () => show("menu"));
$("nav-ranking")?.addEventListener("click", abrirRanking);
$("nav-admin")?.addEventListener("click", abrirAdmin);

// Eventos de Ranking e Admin
$("btn-ranking")?.addEventListener("click", abrirRanking);
$("btn-admin")?.addEventListener("click", abrirAdmin);
$("btn-voltar-ranking")?.addEventListener("click", () => show("menu"));
$("btn-voltar-admin-login")?.addEventListener("click", () => show("menu"));
$("btn-confirmar-admin")?.addEventListener("click", autenticarAdmin);
$("btn-admin-refresh")?.addEventListener("click", atualizarMonitorAdmin);
$("btn-admin-sair")?.addEventListener("click", () => {
  adminAutenticado = false;
  show("menu");
});

// Permitir pressionar ENTER no campo de senha do admin
$("input-admin-pass")?.addEventListener("keyup", (e) => {
  if (e.key === "Enter") autenticarAdmin();
});

// Init
renderAvatares();
show("menu");
