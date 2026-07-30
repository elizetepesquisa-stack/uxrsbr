/* ============================================================
   UX Research Method Recommender — lógica do questionário
   Este arquivo é usado apenas na página questionario.html
============================================================ */
(function(){
  "use strict";

  /* ---------- 1. Dados: métodos, perguntas e pontuação ---------- */
  const METHODS = {
    etnografia: {
      name: "Etnografia",
      blurb: "ideal para observar comportamentos reais em contexto, revelando necessidades que os próprios usuários muitas vezes não sabem verbalizar."
    },
    survey: {
      name: "Survey",
      blurb: "eficiente para coletar opiniões e dados de satisfação de forma quantitativa, com boa escala de participantes."
    },
    metricas: {
      name: "Análise de Métricas de Negócio",
      blurb: "aproveita dados já existentes do produto em produção para entender desempenho e comportamento em larga escala."
    },
    desk: {
      name: "Desk Research",
      blurb: "reúne conhecimento já publicado sobre mercado e concorrência com baixo custo e tempo reduzido."
    },
    moderado: {
      name: "Teste de Usabilidade Moderado",
      blurb: "permite observar de perto usuários realizando tarefas, aprofundando o entendimento qualitativo sobre uma interface."
    },
    naoModerado: {
      name: "Teste de Usabilidade Não Moderado",
      blurb: "avalia uma interface com mais participantes e menor custo operacional, sem a presença de um moderador."
    }
  };

  const QUESTIONS = [
    {
      text: "Qual é o principal objetivo da sua pesquisa?",
      options: [
        { label: "Entender comportamentos e necessidades dos usuários", scores: { etnografia: 1 } },
        { label: "Medir opiniões ou satisfação",                        scores: { survey: 1 } },
        { label: "Avaliar uma interface ou protótipo",                  scores: { moderado: 1, naoModerado: 1 } },
        { label: "Entender o desempenho do produto",                    scores: { metricas: 1 } },
        { label: "Conhecer o mercado ou concorrentes",                  scores: { desk: 1 } },
      ]
    },
    {
      text: "Seu produto já existe?",
      options: [
        { label: "Não",                   scores: { etnografia: 1, desk: 1 } },
        { label: "Existe um protótipo",   scores: { moderado: 1 } },
        { label: "Sim, está em produção", scores: { metricas: 1, naoModerado: 1 } },
      ]
    },
    {
      text: "Você precisa de resultados...",
      options: [
        { label: "Qualitativos",  scores: { etnografia: 1, moderado: 1 } },
        { label: "Quantitativos", scores: { survey: 1, metricas: 1 } },
        { label: "Ambos",         scores: { survey: 1, moderado: 1 } },
      ]
    },
    {
      text: "Você pretende observar usuários realizando tarefas?",
      options: [
        { label: "Sim", scores: { moderado: 1, naoModerado: 1 } },
        { label: "Não", scores: { survey: 1, desk: 1 } },
      ]
    },
    {
      text: "Quantas pessoas participarão?",
      options: [
        { label: "Até 10",         scores: { etnografia: 1, moderado: 1 } },
        { label: "Entre 10 e 100", scores: { survey: 1, naoModerado: 1 } },
        { label: "Mais de 100",    scores: { survey: 1 } },
      ]
    },
    {
      text: "Qual é sua principal restrição?",
      options: [
        { label: "Pouco tempo",     scores: { desk: 1, naoModerado: 1 } },
        { label: "Pouco orçamento", scores: { survey: 1 } },
        { label: "Nenhuma",         scores: { etnografia: 1 } },
      ]
    },
  ];

  /* ---------- 2. Estado ---------- */
  let currentIndex = 0;
  let answers = new Array(QUESTIONS.length).fill(null);

  /* ---------- 3. Referências DOM ---------- */
  const questionMount = document.getElementById("questionMount");
  const progressFill  = document.getElementById("progressFill");
  const btnBack        = document.getElementById("btnBack");
  const btnNext        = document.getElementById("btnNext");
  const quizCard       = document.getElementById("quizCard");
  const resultCard     = document.getElementById("resultCard");
  const resultMount    = document.getElementById("resultMount");

  // se esta página não tiver o widget, não faz nada (segurança)
  if (!questionMount) return;

  /* ---------- 4. Render da pergunta atual ---------- */
  function renderQuestion(){
    const q = QUESTIONS[currentIndex];
    const selected = answers[currentIndex];

    const panel = document.createElement("div");
    panel.className = "question-panel";

    const stepLabel = document.createElement("div");
    stepLabel.className = "step-label";
    stepLabel.textContent = "Pergunta " + (currentIndex + 1) + " de " + QUESTIONS.length;

    const questionText = document.createElement("h2");
    questionText.className = "question-text";
    questionText.textContent = q.text;

    const optionsWrap = document.createElement("div");
    optionsWrap.className = "options";

    q.options.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option" + (selected === i ? " selected" : "");
      btn.innerHTML = '<span class="bullet"></span><span>' + opt.label + '</span>';
      btn.addEventListener("click", () => selectOption(i));
      optionsWrap.appendChild(btn);
    });

    panel.appendChild(stepLabel);
    panel.appendChild(questionText);
    panel.appendChild(optionsWrap);

    questionMount.innerHTML = "";
    questionMount.appendChild(panel);

    updateNavState();
    updateProgress();
  }

  function selectOption(i){
    answers[currentIndex] = i;
    renderQuestion();
  }

  function updateNavState(){
    btnBack.disabled = currentIndex === 0;
    btnNext.disabled = answers[currentIndex] === null;
    btnNext.textContent = (currentIndex === QUESTIONS.length - 1)
      ? "Ver recomendação"
      : "Próxima →";
  }

  function updateProgress(){
    const answeredCount = answers.filter(a => a !== null).length;
    const pct = Math.round((answeredCount / QUESTIONS.length) * 100);
    progressFill.style.width = pct + "%";
  }

  /* ---------- 5. Navegação ---------- */
  btnBack.addEventListener("click", () => {
    if (currentIndex > 0){
      currentIndex--;
      renderQuestion();
    }
  });

  btnNext.addEventListener("click", () => {
    if (answers[currentIndex] === null) return;
    if (currentIndex < QUESTIONS.length - 1){
      currentIndex++;
      renderQuestion();
    } else {
      showResult();
    }
  });

  /* ---------- 6. Cálculo da pontuação ---------- */
  function computeScores(){
    const totals = {};
    Object.keys(METHODS).forEach(key => totals[key] = 0);

    answers.forEach((optIndex, qIndex) => {
      if (optIndex === null) return;
      const chosen = QUESTIONS[qIndex].options[optIndex];
      Object.entries(chosen.scores).forEach(([methodKey, points]) => {
        totals[methodKey] += points;
      });
    });

    return totals;
  }

  /* ---------- 7. Resultado ---------- */
  function showResult(){
    const totals = computeScores();

    const ranking = Object.entries(totals)
      .map(([key, score]) => ({ key, score, ...METHODS[key] }))
      .sort((a, b) => b.score - a.score);

    const maxScore = ranking[0].score || 1;
    const winner = ranking[0];
    const runnersUp = ranking.slice(1, 3);

    resultMount.innerHTML = "";

    const header = document.createElement("div");
    header.className = "result-header";
    header.innerHTML = '<div class="result-eyebrow">Recomendação com base nas suas respostas</div>';
    resultMount.appendChild(header);

    const winnerCard = document.createElement("div");
    winnerCard.className = "winner-card";
    winnerCard.innerHTML = `
      <span class="winner-tag">✓ Método recomendado</span>
      <h2 class="winner-name">${winner.name}</h2>
      <p class="winner-explanation">
        Este método foi o mais indicado porque melhor combina o objetivo da sua pesquisa,
        a maturidade do produto e as restrições informadas. De forma resumida, ele é
        ${winner.blurb}
      </p>
    `;
    resultMount.appendChild(winnerCard);

    const rankTitle = document.createElement("div");
    rankTitle.className = "section-title";
    rankTitle.textContent = "Ranking completo";
    resultMount.appendChild(rankTitle);

    const rankList = document.createElement("div");
    rankList.className = "rank-list";

    ranking.forEach((item, i) => {
      const pct = Math.round((item.score / maxScore) * 100);
      const row = document.createElement("div");
      row.className = "rank-item" + (i === 0 ? " is-winner" : "");
      row.innerHTML = `
        <div class="rank-top">
          <span class="rank-name"><span class="rank-position">${i + 1}º</span>${item.name}</span>
          <span class="rank-score">${item.score} pt${item.score === 1 ? "" : "s"}</span>
        </div>
        <div class="bar-track"><div class="bar-fill" data-pct="${pct}"></div></div>
      `;
      rankList.appendChild(row);
    });
    resultMount.appendChild(rankList);

    const compTitle = document.createElement("div");
    compTitle.className = "section-title";
    compTitle.textContent = "Métodos complementares";
    resultMount.appendChild(compTitle);

    const compWrap = document.createElement("div");
    compWrap.className = "complementary";

    const medals = ["second", "third"];
    const medalLabels = ["2º", "3º"];

    runnersUp.forEach((item, i) => {
      const card = document.createElement("div");
      card.className = "comp-card";
      card.innerHTML = `
        <div class="comp-medal ${medals[i] === "third" ? "third" : ""}">${medalLabels[i]}</div>
        <div class="comp-body">
          <strong>${item.name}</strong>
          <span>Pode complementar a pesquisa: ${item.blurb}</span>
        </div>
      `;
      compWrap.appendChild(card);
    });
    resultMount.appendChild(compWrap);

    const restartRow = document.createElement("div");
    restartRow.className = "restart-row";
    restartRow.innerHTML = '<button class="btn btn-ghost" id="btnRestart">↺ Refazer questionário</button>';
    resultMount.appendChild(restartRow);

    document.getElementById("btnRestart").addEventListener("click", restartQuiz);

    quizCard.classList.add("hidden");
    resultCard.classList.remove("hidden");
    progressFill.style.width = "100%";

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.querySelectorAll(".bar-fill").forEach(bar => {
          bar.style.width = bar.dataset.pct + "%";
        });
      });
    });
  }

  function restartQuiz(){
    currentIndex = 0;
    answers = new Array(QUESTIONS.length).fill(null);
    resultCard.classList.add("hidden");
    quizCard.classList.remove("hidden");
    renderQuestion();
  }

  /* ---------- 8. Inicialização ---------- */
  renderQuestion();

})();
