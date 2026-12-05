(() => {
  "use strict";

  // =========================================================================
  // 1. Assets e pré-carregamento (preload) para troca instantânea sem piscar
  // =========================================================================
  const AVATARS = {
    paz: "img/avatar-paz.png",
    neutro: "img/avatar-neutro.png",
    admirado: "img/avatar-admirado.png",
    chocado: "img/avatar-chocado.png",
    desconfiado: "img/avatar-desconfiado.png",
    entediado: "img/avatar-entediado.png",
    julgando: "img/avatar-julgando.png",
    mirela: "img/avatar-mirela.png",
    triste: "img/avatar-triste.png",
  };

  // Mantém referência às imagens pré-carregadas em memória
  const preloadedImages = Object.values(AVATARS).map((src) => {
    const img = new Image();
    img.src = src;
    return img;
  });
  void preloadedImages;

  // =========================================================================
  // 2. Expressões e mensagens bem-humoradas
  // =========================================================================
  const DEFAULT_STATE = {
    key: "neutro",
    message: "Portfólio em obras! Clica em mim enquanto eu termino os últimos pixels.",
  };

  const CLICK_EXPRESSIONS = [
    {
      key: "paz",
      message: "Paz, café e um deploy sem bugs... é tudo que eu peço pra esse portfólio!",
    },
    {
      key: "neutro",
      message: "Calma, o portfólio tá saindo do forno. Prometo que não é só mais um 'Hello World'.",
    },
    {
      key: "admirado",
      message: "Uau, você realmente clicou! Já merece acesso VIP quando o site estrear.",
    },
    {
      key: "chocado",
      message: "EITA! Quase derrubei o CSS todo com esse clique!",
    },
    {
      key: "desconfiado",
      message: "Hmm... você veio testar se tem bug escondido antes do lançamento, né?",
    },
    {
      key: "entediado",
      message: "Esperando o npm install terminar pra conseguir lançar esse portfólio...",
    },
    {
      key: "julgando",
      message: "Tô vendo você clicando aqui em vez de ir tomar uma água, hein.",
    },
    {
      key: "mirela",
      message: "Relaxa, quando esse portfólio ficar pronto vai dar até orgulho de dar F5.",
    },
    {
      key: "triste",
      message: "Não me apressa não, tô alinhando essa div no centro há 3 dias...",
    },
  ];

  const SOCIAL_REACTIONS = {
    twitter: {
      key: "paz",
      message: "Bora lá pro Twitter/X! Sempre rola uns devaneios e novidades por lá.",
    },
    linkedin: {
      key: "mirela",
      message: "Partiu conectar no LinkedIn? Prometo que o papo é bom!",
    },
    github: {
      key: "admirado",
      message: "Quer bisbilhotar meus códigos? Passa lá no GitHub!",
    },
  };

  const IDLE_STATE = {
    key: "entediado",
    message: "Zzz... tá tudo quieto por aí. Ainda tô aqui construindo o portfólio, viu?",
  };

  const EXIT_INTENT_STATE = {
    key: "triste",
    message: "Poxa, já vai embora? Volta depois pra ver o portfólio prontinho!",
  };

  // =========================================================================
  // 3. Referências do DOM e estado
  // =========================================================================
  const avatarButton = document.getElementById("avatar-button");
  const avatarImg = document.getElementById("avatar-img");
  const speechBubble = document.getElementById("speech-bubble");
  const speechText = document.getElementById("speech-text");
  const socialLinks = document.querySelectorAll(".social-link");

  let currentKey = "paz"; // Imagem inicial ao abrir a página
  let isHoveringSocial = false;
  let isIdle = false;
  let idleTimerId = null;

  const IDLE_TIMEOUT_MS = 10000;

  // =========================================================================
  // 4. Funções auxiliares de animação e atualização visual
  // =========================================================================
  function triggerAnimation(element, className) {
    element.classList.remove(className);
    // Força reflow para permitir disparar novamente em cliques rápidos seguidos
    void element.offsetWidth;
    element.classList.add(className);
  }

  function setAvatarState(key, message, { popBubble = true } = {}) {
    const src = AVATARS[key];
    if (!src) return;

    const messageChanged = speechText.textContent !== message;

    if (currentKey !== key) {
      avatarImg.src = src;
      currentKey = key;
    }

    if (messageChanged) {
      speechText.textContent = message;
    }

    if (popBubble) {
      triggerAnimation(speechBubble, "is-popping");
    }
  }

  // =========================================================================
  // 5. Regra 1: Clique no avatar (aleatório sem repetir a mesma expressão)
  // =========================================================================
  function handleAvatarClick() {
    const candidates = CLICK_EXPRESSIONS.filter((item) => item.key !== currentKey);
    const picked = candidates[Math.floor(Math.random() * candidates.length)];

    isIdle = false;

    triggerAnimation(avatarImg, "is-squashing");
    setAvatarState(picked.key, picked.message, { popBubble: true });
    resetIdleTimer();
  }

  avatarButton.addEventListener("click", handleAvatarClick);

  // Limpa classes de animação ao terminar (mantém o DOM limpo)
  avatarImg.addEventListener("animationend", () => {
    avatarImg.classList.remove("is-squashing");
  });

  speechBubble.addEventListener("animationend", () => {
    speechBubble.classList.remove("is-popping");
  });

  // =========================================================================
  // 6. Regra 2: Hover / foco nos ícones sociais
  // =========================================================================
  socialLinks.forEach((link) => {
    const platform = link.dataset.social;
    const reaction = SOCIAL_REACTIONS[platform];
    if (!reaction) return;

    const activateSocial = () => {
      isHoveringSocial = true;
      isIdle = false;
      setAvatarState(reaction.key, reaction.message, { popBubble: true });
      resetIdleTimer();
    };

    const deactivateSocial = () => {
      isHoveringSocial = false;
      setAvatarState(DEFAULT_STATE.key, DEFAULT_STATE.message, { popBubble: true });
      resetIdleTimer();
    };

    link.addEventListener("mouseenter", activateSocial);
    link.addEventListener("mouseleave", deactivateSocial);
    link.addEventListener("focus", activateSocial);
    link.addEventListener("blur", deactivateSocial);
  });

  // =========================================================================
  // 7. Regra 3: Ociosidade após 10 segundos sem movimento do mouse ou clique
  // =========================================================================
  function resetIdleTimer() {
    if (idleTimerId !== null) {
      clearTimeout(idleTimerId);
    }

    idleTimerId = window.setTimeout(() => {
      if (isHoveringSocial || isIdle) return;
      isIdle = true;
      setAvatarState(IDLE_STATE.key, IDLE_STATE.message, { popBubble: true });
    }, IDLE_TIMEOUT_MS);
  }

  function handleUserActivity() {
    if (isIdle) {
      isIdle = false;
    }
    resetIdleTimer();
  }

  ["mousemove", "mousedown", "keydown", "touchstart"].forEach((eventName) => {
    document.addEventListener(eventName, handleUserActivity, { passive: true });
  });

  // Inicia contagem de ociosidade ao carregar a página
  resetIdleTimer();

  // =========================================================================
  // 8. Regra 4: Intenção de saída pelo topo da janela (clientY <= 0)
  // =========================================================================
  function handleExitIntent(event) {
    if (event.clientY > 0) return;
    if (currentKey === EXIT_INTENT_STATE.key && speechText.textContent === EXIT_INTENT_STATE.message) {
      return;
    }

    isIdle = false;
    setAvatarState(EXIT_INTENT_STATE.key, EXIT_INTENT_STATE.message, { popBubble: true });
  }

  document.addEventListener("mouseleave", handleExitIntent);
  document.addEventListener("mouseout", (event) => {
    if (!event.relatedTarget && event.clientY <= 0) {
      handleExitIntent(event);
    }
  });
})();
