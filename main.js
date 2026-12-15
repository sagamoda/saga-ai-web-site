{
  const $ = s => document.querySelector(s);
  const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    texto: '<rect x="3" y="4" width="18" height="14" rx="4"/><path d="M8 22l3-4M7 9h10M7 13h6"/>',
    voz: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
    foto: '<rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/>',
    pdf: '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  };

  // Abas: cada formato de pedido com uma conversa de exemplo
  const me = t => `<p class="msg me">${t}</p>`;
  const her = t => `<p class="msg her">${t}</p>`;
  const lista = (intro, itens, fim) => `<div class="msg her">${intro}<ul class="items">${itens.map(([n, q]) => `<li><span>${n}</span><em>${q}</em></li>`).join('')}</ul>${fim}</div>`;
  const abas = [
    { id: 'texto', t: 'Texto', d: 'Pedidos longos numa mensagem só, com abreviações e nomes populares de produto. A Sofia separa o que entrou, o que falta confirmar e o que você não tem.',
      ticks: ['Até 60 itens por mensagem', 'Pergunta só o que falta: cor, tamanho, modelo', 'Diz “não temos” em vez de trocar o produto'],
      chat: me('20 cx de A4, 5 toner 85A, 2 cx pasta suspensa e 1 grampeador') + her('Adicionei 3 itens. Falta um detalhe: o grampeador é para 25 ou para 100 folhas?') + me('100 folhas') + her('Pronto, adicionei ao seu orçamento.') },
    { id: 'voz', t: 'Voz', d: 'O áudio vira texto e a Sofia confirma antes de mexer no orçamento. Um número mal entendido aparece na pergunta, antes de virar pedido.',
      ticks: ['Áudios de até 60 segundos', 'Confirmação antes de qualquer mudança', 'O cliente responde por texto ou por voz'],
      chat: `<p class="msg me audio"><span class="wave"></span> 0:12</p>` + her('Deixa eu ver se entendi: você quer 5 toners HP 85A preto?') + me('Isso') + her('Pronto, adicionei ao seu orçamento.') },
    { id: 'foto', t: 'Foto', d: 'Lista escrita à mão ou impressa. A Sofia mostra o que leu e só procura os itens quando o cliente diz que a lista está certa.',
      ticks: ['Lê listas à mão e impressas', 'O cliente corrige antes da busca', 'A foto não é gravada'],
      chat: `<div class="msg me"><div class="photo" role="img" aria-label="Foto de uma lista escrita à mão"></div></div>` + lista('Li estes itens na sua foto:', [['Papel A4, caixa', 20], ['Toner HP 85A', 3], ['Pasta suspensa, caixa', 2]], 'Está certo?') + me('O toner são 5') + her('Corrigi: 5 toners HP 85A. Agora está certo?') },
    { id: 'pdf', t: 'PDF', d: 'Listas de compra, de projeto e planilhas exportadas, com texto ou escaneadas pelo celular. O fluxo é o mesmo da foto: conferir, depois buscar.',
      ticks: ['PDF com texto ou escaneado', 'Confere a lista antes de buscar', 'O arquivo não é gravado'],
      chat: `<div class="msg me file"><i>PDF</i><span>lista_compras.pdf<br><small>2 páginas</small></span></div>` + her('Li 18 itens no seu PDF. Confere a lista abaixo e me diz se está certa.') + me('Tudo certo') + her('Procurei no catálogo: 16 adicionados, 1 a confirmar e 1 que não temos.') },
  ];
  const tablist = $('#tablist');
  tablist.innerHTML = abas.map((a, i) => `<button role="tab" id="tab-${a.id}" aria-controls="tabpanel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${icon(I[a.id])}${a.t}</button>`).join('');
  const tabs = [...tablist.children];
  const abrir = i => {
    const a = abas[i];
    tabs.forEach((b, j) => { b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
    $('#tabpanel').setAttribute('aria-labelledby', `tab-${a.id}`);
    $('#tab-title').textContent = a.t;
    $('#tab-desc').textContent = a.d;
    $('#tab-ticks').innerHTML = a.ticks.map(t => `<li>${t}</li>`).join('');
    $('#tab-chat').innerHTML = a.chat;
  };
  tabs.forEach((b, i) => b.addEventListener('click', () => abrir(i)));
  tablist.addEventListener('keydown', e => {
    const atual = tabs.indexOf(document.activeElement);
    if (atual < 0) return;
    const passo = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!passo) return;
    e.preventDefault();
    const prox = (atual + passo + tabs.length) % tabs.length;
    tabs[prox].focus();
    abrir(prox);
  });
  abrir(0);

  // Etapas do atendimento; ai = etapa feita pela IA
  const etapas = [
    { t: 'Mensagem', d: 'O cliente escreve, grava um áudio ou manda a foto da lista.', who: 'Cliente', i: '<path d="M4 5h16v11H9l-5 4z"/>' },
    { t: 'Entende', d: 'A IA separa produto, medida, marca e quantidade de cada item.', who: 'IA', ai: 1, i: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M6 18l2-2M16 8l2-2"/><circle cx="12" cy="12" r="3"/>' },
    { t: 'Busca', d: 'Regras no código procuram no seu catálogo e dizem “não temos” quando não tem.', who: 'Seu catálogo', i: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>' },
    { t: 'Confirma', d: 'A Sofia mostra a lista e pergunta o que falta.', who: 'IA', ai: 1, i: '<path d="M5 12l4 4 10-10"/>' },
    { t: 'Aprova', d: 'O vendedor revisa, ajusta preço ou desconto e libera.', who: 'Sua equipe', i: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>' },
    { t: 'Fecha', d: 'O cliente recebe o orçamento aprovado no mesmo chat.', who: 'Cliente', i: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h5"/>' },
  ];
  $('#steps').innerHTML = etapas.map(e => `
    <li class="${e.ai ? 'ai' : ''}">
      <span class="dot">${icon(e.i)}</span>
      <h3>${e.t}</h3>
      <p>${e.d}</p>
      <small>${e.who}</small>
    </li>`).join('');

  // Comandos do vendedor (exemplo)
  const cmds = [
    ['/orc 12', 'Mostra o orçamento atual do cliente'],
    ['/item 12', 'Põe, muda a quantidade ou tira um item'],
    ['/preco 12', 'Preço especial para um item neste orçamento'],
    ['/desconto 12', 'Desconto no total, em % ou em reais'],
    ['/mandar 12', 'Envia o orçamento ajustado ao cliente'],
  ];
  $('#cmds').innerHTML = cmds.map(([c, s]) => `<div class="cmd"><code>${c}</code><span>${s}</span></div>`).join('');

  // Regras de segurança
  const regras = [
    ['A lista vem do código', 'Nomes, códigos e quantidades são montados a partir da busca no catálogo, nunca escritos pelo modelo.', '<path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/>'],
    ['Toda frase é validada', 'Texto do modelo com dígitos, preço, link, emoji ou HTML é recusado antes de chegar ao cliente.', '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'],
    ['Ninguém fica sem resposta', 'Se o modelo falhar, o agente responde com um texto padrão e o atendimento segue.', '<path d="M4 5h16v11H9l-5 4z"/><path d="M9 10h6"/>'],
    ['Nada de produto trocado', 'Um modelo ou tamanho que o cliente não pediu não entra no lugar do item.', '<path d="M7 7h11l-3-3M17 17H6l3 3"/>'],
    ['Humano no controle', 'Nenhum orçamento chega ao cliente sem a aprovação do vendedor.', '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'],
    ['Dados com prazo', 'A conversa é apagada depois de 24 horas sem mensagem. Fotos e PDFs não são gravados.', '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'],
  ];
  $('#rules').innerHTML = regras.map(([t, d, i]) => `<article class="rule">${icon(i)}<h3>${t}</h3><p>${d}</p></article>`).join('');

  // Etapas de implantação
  const fases = [
    ['Conectar o catálogo', 'Os produtos do seu sistema viram a base da busca. É dali que saem nomes, códigos e preços.'],
    ['Ajustar às suas regras', 'Como a sua equipe atende, o que precisa de aprovação e quando chamar um vendedor.'],
    ['Testar antes de abrir', 'Roteiros com conversas reais e testes automáticos antes do primeiro cliente.'],
    ['No ar, com supervisão', 'A Sofia atende, a sua equipe aprova, e ajustamos juntos o que aparecer.'],
  ];
  $('#phases').innerHTML = fases.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('');

  // Menu no celular
  const burger = $('#burger'), menu = $('#menu');
  const fechar = () => { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => burger.setAttribute('aria-expanded', String(menu.classList.toggle('open'))));
  menu.addEventListener('click', e => { if (e.target.closest('a')) fechar(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });

  // Borda da navegação ao rolar
  const nav = $('.nav');
  const marcar = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  addEventListener('scroll', marcar, { passive: true });
  marcar();

  // Formulário de contato, enviado pelo Formspree.
  // O endereço fica no action do <form id="form"> em index.html.
  const form = $('#form'), msg = $('#form-msg'), botao = form.querySelector('button');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    let ok = true;
    for (const el of form.querySelectorAll('input:not([type=hidden]):not([name=_gotcha])')) {
      const vazio = !el.value.trim();
      el.setAttribute('aria-invalid', String(vazio));
      if (vazio && ok) { el.focus(); ok = false; }
    }
    if (!ok) { msg.textContent = 'Preencha os três campos, por favor.'; return; }

    botao.disabled = true;
    msg.textContent = 'Enviando…';
    try {
      const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(r.status);
      form.reset();
      msg.textContent = 'Recebemos o seu contato. Falamos com você em breve.';
    } catch {
      msg.textContent = 'Não conseguimos enviar agora. Tente de novo em alguns minutos.';
    } finally {
      botao.disabled = false;
    }
  });

  $('#ano').textContent = new Date().getFullYear();
}
