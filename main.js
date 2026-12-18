/* Arrastou · site. JavaScript puro, sem dependências. */
(() => {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  /** Progresso (0 a 1) de um elemento atravessando a janela. */
  const progressOf = (el, start = 1, end = 0) => {
    const r = el.getBoundingClientRect();
    const vh = innerHeight;
    // start: posição do topo do elemento (em fração da janela) onde o progresso é 0
    // end: posição onde é 1
    return clamp((vh * start - r.top) / (vh * (start - end)));
  };

  const yearEl = $("[data-year]");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Carregamento ---------- */
  const loader = $(".loader");
  const startPage = () => {
    document.body.classList.remove("is-loading");
    $$(".hero .hero__title, .hero .reveal-up").forEach((el, i) => setTimeout(() => el.classList.add("is-in"), 120 + i * 90));
  };
  if (loader && !reduceMotion && !sessionStorage.getItem("arrastou.loaded")) {
    const countEl = $("[data-count]", loader);
    const duration = 1700;
    const t0 = performance.now();
    const tick = (now) => {
      const t = clamp((now - t0) / duration);
      countEl.textContent = Math.round(easeOut(t) * 100);
      if (t < 1) return requestAnimationFrame(tick);
      setTimeout(() => {
        loader.classList.add("is-done");
        sessionStorage.setItem("arrastou.loaded", "1");
        startPage();
        setTimeout(() => loader.remove(), 1200);
      }, 250);
    };
    requestAnimationFrame(tick);
  } else {
    loader && loader.remove();
    requestAnimationFrame(startPage);
  }

  /* ---------- Revelações ao entrar na tela ---------- */
  const revealObserver = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("is-in");
          revealObserver.unobserve(e.target);
          if (e.target.dataset.countup !== undefined) countUp(e.target);
        });
      }, { threshold: 0.2, rootMargin: "0px 0px -8% 0px" })
    : null;
  $$(".reveal-up, .privacy__title, .privacy__panel, [data-countup]")
    .filter((el) => !el.closest(".hero"))
    .forEach((el) => (revealObserver ? revealObserver.observe(el) : el.classList.add("is-in")));

  function countUp(el) {
    const target = Number(el.dataset.countup);
    if (reduceMotion || target === 0) return (el.textContent = target);
    const t0 = performance.now();
    const step = (now) => {
      const t = clamp((now - t0) / 1400);
      el.textContent = Math.round(easeOut(t) * target);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Cabeçalho some ao descer e volta ao subir ---------- */
  const header = $(".header");
  let lastY = scrollY;

  /* ---------- Cursor ---------- */
  const cursor = $(".cursor");
  if (cursor && finePointer && !reduceMotion) {
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; cursor.classList.remove("is-hidden"); }, { passive: true });
    document.addEventListener("pointerleave", () => cursor.classList.add("is-hidden"));
    const loop = () => {
      cx = lerp(cx, mx, 0.2); cy = lerp(cy, my, 0.2);
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener("pointerover", (e) => {
      const drag = e.target.closest("[data-cursor]");
      const link = e.target.closest("a, button");
      cursor.classList.toggle("is-drag", !!drag && !link);
      cursor.classList.toggle("is-link", !!link);
    });
  } else if (cursor) {
    cursor.remove();
  }

  /* ---------- Botões magnéticos ---------- */
  if (finePointer && !reduceMotion) {
    $$(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.25;
        const y = (e.clientY - r.top - r.height / 2) * 0.35;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transition = "transform .6s cubic-bezier(.16,1,.3,1), background .3s";
        el.style.transform = "";
        setTimeout(() => (el.style.transition = ""), 600);
      });
    });
  }

  /* ---------- Pilha de cards (demonstração do app) ---------- */
  const PHOTOS = [
    { e: "🧾", t: "Print do boleto (já pago)", mb: 1.2, g: "linear-gradient(160deg,#E8E4F5,#B8AEDB)" },
    { e: "🐶", t: "Paçoca dormindo", mb: 3.4, g: "linear-gradient(160deg,#FFD9A0,#FF8E5E)" },
    { e: "🫠", t: "Foto do teto sem querer", mb: 2.8, g: "linear-gradient(160deg,#D9D4C7,#8F8A7E)" },
    { e: "🤳", t: "Selfie nº 14 (igual às outras 13)", mb: 3.1, g: "linear-gradient(160deg,#FFB3C8,#C86BFA)" },
    { e: "👵", t: "Aniversário da vó", mb: 4.1, g: "linear-gradient(160deg,#FFE58A,#FF9F43)" },
    { e: "💬", t: "Print de conversa de 2021", mb: 0.9, g: "linear-gradient(160deg,#C7F0DB,#5CC9A7)" },
    { e: "🍝", t: "Cardápio do restaurante", mb: 2.2, g: "linear-gradient(160deg,#FFCBA4,#E8505B)" },
    { e: "🏖️", t: "Praia no feriado", mb: 3.9, g: "linear-gradient(160deg,#9BE7FF,#3B82F6)" },
    { e: "🌫️", t: "Pôr do sol borrado", mb: 3.7, g: "linear-gradient(160deg,#FFC58F,#8E6BFF)" },
    { e: "😂", t: "Meme de 2019", mb: 0.4, g: "linear-gradient(160deg,#F3EEFF,#9A7BFF)" },
  ];

  const deck = $("[data-deck]");
  if (deck) {
    const freedEl = $("[data-freed]");
    const markedEl = $("[data-marked]");
    const bin = $(".phone__bin");
    let queue = PHOTOS.map((p, i) => ({ ...p, id: i }));
    const history = [];
    let freed = 0, shownFreed = 0, marked = 0, busy = false;

    const animateFreed = () => {
      const from = shownFreed, to = freed, t0 = performance.now();
      const step = (now) => {
        const t = clamp((now - t0) / 500);
        shownFreed = lerp(from, to, easeOut(t));
        freedEl.textContent = shownFreed.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const makeCard = (p) => {
      const el = document.createElement("div");
      el.className = "card";
      el.style.setProperty("--g", p.g);
      el.style.setProperty("--x1", 20 + (p.id * 37) % 60 + "%");
      el.style.setProperty("--y1", 15 + (p.id * 23) % 40 + "%");
      el.innerHTML = `
        <span class="card__emoji" aria-hidden="true">${p.e}</span>
        <span class="card__stamp card__stamp--del">Tchau</span>
        <span class="card__stamp card__stamp--keep">Fica</span>
        <div class="card__meta"><span class="card__title">${p.t}</span><span class="card__size">${p.mb.toLocaleString("pt-BR")} MB</span></div>`;
      el.setAttribute("aria-label", `${p.t}, ${p.mb.toLocaleString("pt-BR")} MB`);
      return el;
    };

    const layout = () => {
      const cards = $$(".card", deck);
      cards.forEach((el, depth) => {
        el.style.zIndex = 10 - depth;
        el.style.transition = "transform .5s cubic-bezier(.16,1,.3,1)";
        el.style.transform = `translateY(${depth * 12}px) scale(${1 - depth * 0.045})`;
        el.style.pointerEvents = depth === 0 ? "auto" : "none";
      });
    };

    const render = () => {
      deck.innerHTML = "";
      if (!queue.length) {
        deck.innerHTML = `<div class="deck__empty"><b>${freed.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} MB</b>liberados. Viu como é rápido?<br><button class="pill pill--dark" data-restart style="margin:14px auto 0;border:0;cursor:pointer">De novo</button></div>`;
        $("[data-restart]", deck).addEventListener("click", restart);
        return;
      }
      queue.slice(0, 3).forEach((p) => deck.appendChild(makeCard(p)));
      layout();
      bindDrag($(".card", deck));
    };

    const restart = () => {
      queue = PHOTOS.map((p, i) => ({ ...p, id: i }));
      history.length = 0; freed = 0; marked = 0;
      markedEl.textContent = 0; animateFreed(); render();
    };

    const decide = (dir, el) => {
      if (busy || !queue.length) return;
      busy = true;
      const card = el || $(".card", deck);
      const p = queue.shift();
      history.push({ p, dir });
      if (dir === "left") {
        freed += p.mb; marked++;
        markedEl.textContent = marked;
        bin.classList.remove("is-bump"); void bin.offsetWidth; bin.classList.add("is-bump");
        animateFreed();
      }
      const sign = dir === "left" ? -1 : 1;
      const stamp = $(dir === "left" ? ".card__stamp--del" : ".card__stamp--keep", card);
      stamp.style.opacity = 1;
      card.style.transition = "transform .55s cubic-bezier(.3,.6,.2,1), opacity .55s";
      card.style.transform = `translate(${sign * 520}px, -40px) rotate(${sign * 28}deg)`;
      card.style.opacity = 0;
      card.style.pointerEvents = "none";
      setTimeout(() => {
        card.remove();
        const next = queue[2];
        if (next) deck.appendChild(makeCard(next));
        layout();
        bindDrag($(".card", deck));
        if (!queue.length) render();
        busy = false;
      }, reduceMotion ? 0 : 260);
    };

    const undo = () => {
      if (busy || !history.length) return;
      const { p, dir } = history.pop();
      if (dir === "left") { freed -= p.mb; marked--; markedEl.textContent = marked; animateFreed(); }
      queue.unshift(p);
      render();
      const top = $(".card", deck);
      top.style.transition = "none";
      top.style.transform = `translate(${dir === "left" ? -420 : 420}px, -40px) rotate(${dir === "left" ? -24 : 24}deg)`;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        top.style.transition = "transform .6s cubic-bezier(.16,1,.3,1)";
        top.style.transform = "";
      }));
    };

    function bindDrag(card) {
      if (!card) return;
      let x0 = 0, y0 = 0, dx = 0, dy = 0, t0 = 0, dragging = false;
      const del = $(".card__stamp--del", card), keep = $(".card__stamp--keep", card);
      card.addEventListener("pointerdown", (e) => {
        if (busy) return;
        dragging = true; x0 = e.clientX; y0 = e.clientY; t0 = performance.now();
        card.setPointerCapture(e.pointerId);
        card.style.transition = "none";
      });
      card.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        dx = e.clientX - x0; dy = (e.clientY - y0) * 0.3;
        card.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx * 0.07}deg)`;
        del.style.opacity = clamp(-dx / 90);
        keep.style.opacity = clamp(dx / 90);
      });
      const end = () => {
        if (!dragging) return;
        dragging = false;
        const v = Math.abs(dx) / Math.max(1, performance.now() - t0);
        if (Math.abs(dx) > 90 || (Math.abs(dx) > 30 && v > 0.6)) {
          decide(dx < 0 ? "left" : "right", card);
        } else {
          card.style.transition = "transform .6s cubic-bezier(.34,1.56,.64,1)";
          card.style.transform = "";
          del.style.opacity = 0; keep.style.opacity = 0;
        }
        dx = dy = 0;
      };
      card.addEventListener("pointerup", end);
      card.addEventListener("pointercancel", end);
    }

    $$("[data-swipe]").forEach((b) => b.addEventListener("click", () => decide(b.dataset.swipe)));
    $("[data-undo]").addEventListener("click", undo);
    deck.tabIndex = 0;
    deck.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") decide("left");
      if (e.key === "ArrowRight") decide("right");
      if ((e.metaKey || e.ctrlKey) && e.key === "z") undo();
    });
    render();

    // Inclinação do telefone acompanhando o mouse
    const phone = $(".phone");
    if (finePointer && !reduceMotion && innerWidth > 900) {
      addEventListener("pointermove", (e) => {
        const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
        phone.style.setProperty("--ry", `${-8 + x * 10}deg`);
        phone.style.setProperty("--rx", `${4 - y * 8}deg`);
      }, { passive: true });
    }
  }

  /* ---------- Manifesto: palavras acendem com a rolagem ---------- */
  const manifesto = $("[data-words]");
  let words = [];
  if (manifesto) {
    const highlight = new Set(["jogo", "de", "arrastar."]);
    const parts = manifesto.textContent.trim().split(/\s+/);
    manifesto.innerHTML = parts.map((w, i) => `<span class="w${i >= parts.length - 3 && highlight.has(w) ? " is-hl" : ""}">${w}</span>`).join(" ");
    words = $$(".w", manifesto);
  }

  /* ---------- Rolagem: um laço só para tudo que depende da posição ---------- */
  const marquee = $("[data-marquee]");
  const how = $("[data-how]");
  const howSteps = $$("[data-step]");
  const howBar = $("[data-how-bar]");
  const howCount = $("[data-how-count]");
  const mini = $("[data-mini]");
  const miniCards = mini ? $$(".mini__card", mini) : [];
  const drawPath = $("[data-draw]");
  const pathLen = drawPath ? drawPath.getTotalLength() : 0;
  if (drawPath) { drawPath.style.strokeDasharray = pathLen; drawPath.style.strokeDashoffset = pathLen; }
  const grow = $("[data-grow]");
  const cta = $("[data-cta]");

  let marqueeX = 0, marqueeDir = -1, velocity = 0, prevY = scrollY;

  const onFrame = () => {
    const y = scrollY;
    const delta = y - prevY;
    prevY = y;

    // Cabeçalho
    if (header) {
      if (y > 200 && y > lastY + 4) header.classList.add("is-hidden");
      else if (y < lastY - 4 || y < 200) header.classList.remove("is-hidden");
      lastY = y;
    }

    // Faixa: anda sozinha e acelera com a rolagem; inverte quando a rolagem inverte
    if (marquee && !reduceMotion) {
      if (delta !== 0) marqueeDir = delta > 0 ? -1 : 1;
      velocity = lerp(velocity, Math.abs(delta), 0.12);
      marqueeX += marqueeDir * (1.2 + velocity * 0.6);
      const half = marquee.scrollWidth / 2;
      if (marqueeX <= -half) marqueeX += half;
      if (marqueeX > 0) marqueeX -= half;
      marquee.style.transform = `translate3d(${marqueeX}px,0,0)`;
    }

    // Manifesto
    if (words.length) {
      const p = progressOf(manifesto, 0.85, 0.25);
      const lit = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle("is-on", i < lit));
    }

    // Como funciona
    if (how) {
      const r = how.getBoundingClientRect();
      const total = how.offsetHeight - innerHeight;
      const p = clamp(-r.top / total);
      const step = Math.min(2, Math.floor(p * 3));
      howSteps.forEach((s, i) => {
        s.classList.toggle("is-active", i === step);
        s.classList.toggle("is-past", i < step);
      });
      howBar.style.transform = `scaleX(${p})`;
      if (drawPath) drawPath.style.strokeDashoffset = pathLen * (1 - clamp(p * 1.15));

      if (mini && !reduceMotion) {
        const local = (a, b) => clamp((p - a) / (b - a));
        const left = easeOut(local(0.08, 0.3));   // passo 1: card do topo sai pra esquerda
        const right = easeOut(local(0.42, 0.62)); // passo 2: próximo sai pra direita
        const top = miniCards[2], second = miniCards[1], third = miniCards[0];
        top.style.transform = `translate(${-left * 130}%, ${-left * 6}%) rotate(${-left * 24}deg)`;
        top.style.opacity = 1 - left;
        second.style.transform = `translate(${right * 130}%, ${-right * 6}%) rotate(${right * 24}deg) scale(${lerp(0.95, 1, left)}) translateY(${lerp(14, 0, left)}px)`;
        second.style.opacity = 1 - right;
        third.style.transform = `translateY(${lerp(28, 0, right)}px) scale(${lerp(0.9, 1, right)})`;
        mini.classList.toggle("show-queue", p > 0.2 && p < 0.7);
        mini.classList.toggle("show-done", p >= 0.7);
        howCount.textContent = Math.round(easeOut(local(0.7, 0.92)) * 847);
      } else if (mini) {
        mini.classList.toggle("show-done", step === 2);
        howCount.textContent = 847;
      }
    }

    // Privacidade: o painel cresce até ocupar a largura
    if (grow && !reduceMotion) {
      const p = progressOf(grow, 1, 0.35);
      grow.style.setProperty("--s", lerp(0.86, 1, easeOut(p)).toFixed(4));
    }

    // Chamada final: "Baixa" e "aí" se encontram no meio
    if (cta && !reduceMotion) {
      const p = progressOf(cta, 1.05, 0.35);
      cta.style.setProperty("--c", (1 - easeOut(p)).toFixed(4));
    }

  };

  // A faixa anda o tempo todo; o resto só precisa recalcular quando há rolagem,
  // mas um laço único mantém tudo em sincronia e é barato.
  const loop = () => { onFrame(); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
})();
