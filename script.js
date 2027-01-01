const alvo = new Date(2026, 0, 1).getTime();

const relogio = document.getElementById('relogio');
const contagem = document.getElementById('contagem');
const portfolio = document.getElementById('portfolio');
let intervalo;
const modoPreview = new URLSearchParams(window.location.search).get('preview') === 'portfolio';

function criarDigito() {
  const d = document.createElement('div');
  d.className = 'd';
  d.innerHTML = ['cima', 'baixo', 'cima aba-cima', 'baixo aba-baixo']
    .map(c => `<div class="m ${c}"><span>0</span></div>`).join('');
  d.valor = '0';
  return d;
}

function mudar(d, novo) {
  if (d.valor === novo) return;            // só roda se o número mudar
  const [cima, baixo, abaCima, abaBaixo] = d.querySelectorAll('span');
  cima.textContent = novo;                 // aparece por trás da aba
  baixo.textContent = d.valor;             // fica até a aba o tapar
  abaCima.textContent = d.valor;           // metade que cai
  abaBaixo.textContent = novo;             // metade que assenta
  d.valor = novo;
  d.classList.remove('vira');
  void d.offsetWidth;                      // reinicia a animação
  d.classList.add('vira');
}

// dias, horas, minutos, segundos (os dias levam 3 algarismos se precisar)
const inicial = Math.max(0, alvo - Date.now());
const casas = [Math.max(2, String(Math.floor(inicial / 86400000)).length), 2, 2, 2];
const grupos = casas.map((n, i) => {
  if (i) relogio.insertAdjacentHTML('beforeend', '<div class="sep">:</div>');
  const g = document.createElement('div');
  g.className = 'grupo';
  for (let k = 0; k < n; k++) g.append(criarDigito());
  const unidade = document.createElement('div');
  unidade.className = 'unidade';
  unidade.innerHTML = `<div class="legenda">${['DIAS', 'HORAS', 'MINUTOS', 'SEGUNDOS'][i]}</div>`;
  unidade.prepend(g);
  relogio.append(unidade);
  return g;
});

function atualizar() {
  const s = Math.max(0, Math.floor((alvo - Date.now()) / 1000));
  const valores = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
  valores.forEach((v, i) => {
    const texto = String(v).padStart(casas[i], '0');
    [...grupos[i].children].forEach((d, k) => mudar(d, texto[k]));
  });
}

function abrirPortfolio() {
  contagem.hidden = true;
  portfolio.hidden = false;
  document.documentElement.classList.remove('modo-contagem');
  document.body.classList.remove('modo-contagem');
  document.title = 'Portfólio de Júlio Braga';
  clearInterval(intervalo);
}

if (modoPreview || Date.now() >= alvo) {
  abrirPortfolio();
} else {
  atualizar();
  intervalo = setInterval(() => {
    if (Date.now() >= alvo) {
      abrirPortfolio();
      return;
    }
    atualizar();
  }, 250);
}

document.querySelectorAll('.filtro').forEach((botao) => {
  botao.addEventListener('click', () => {
    const filtro = botao.dataset.filtro;
    document.querySelectorAll('.filtro').forEach((item) => {
      item.classList.toggle('ativo', item === botao);
      item.setAttribute('aria-pressed', String(item === botao));
    });
    document.querySelectorAll('.projeto').forEach((projeto) => {
      projeto.hidden = filtro !== 'todos' && projeto.dataset.categoria !== filtro;
    });
  });
});

const botaoMenu = document.querySelector('.menu-mobile');
const navegacao = document.querySelector('#navegacao-principal');

if (botaoMenu && navegacao) {
  const fecharMenu = () => {
    botaoMenu.setAttribute('aria-expanded', 'false');
    botaoMenu.setAttribute('aria-label', 'Abrir menu');
    navegacao.classList.remove('aberto');
  };

  botaoMenu.addEventListener('click', () => {
    const aberto = botaoMenu.getAttribute('aria-expanded') === 'true';
    botaoMenu.setAttribute('aria-expanded', String(!aberto));
    botaoMenu.setAttribute('aria-label', aberto ? 'Abrir menu' : 'Fechar menu');
    navegacao.classList.toggle('aberto', !aberto);
  });

  navegacao.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', fecharMenu);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 540) fecharMenu();
  });
}

