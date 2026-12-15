{
  const $ = s => document.querySelector(s);
  const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

  // Formatos de pedido que a Sofia entende
  const formatos = [
    { t: 'Texto', d: 'Pedidos longos, com até 60 itens numa mensagem, abreviações e nomes populares de produto.', q: '10 disj bip 32 curva C e 3 rolo de 2,5 vermelho',
      i: '<rect x="3" y="4" width="18" height="14" rx="4"/><path d="M8 22l3-4M7 9h10M7 13h6"/>' },
    { t: 'Voz', d: 'O áudio vira texto, e a Sofia confirma antes de mexer no orçamento. Um 63 A ouvido como 73 A aparece antes de virar pedido.', q: 'Deixa eu ver se entendi: você quer…',
      i: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>' },
    { t: 'Foto', d: 'Lista escrita à mão ou impressa. A Sofia mostra o que leu e só busca quando o cliente diz que está certo.', q: 'Li estes 12 itens na sua foto. Está certo?',
      i: '<rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/>' },
    { t: 'PDF', d: 'Listas de projeto e planilhas exportadas, com texto ou escaneadas pelo celular.', q: 'lista_materiais_obra.pdf',
      i: '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>' },
  ];
  $('#formatos').innerHTML = formatos.map(f => `
    <article class="card">
      <span style="color:var(--deep2)">${icon(f.i)}</span>
      <h3>${f.t}</h3>
      <p>${f.d}</p>
      <q>${f.q}</q>
    </article>`).join('');

  // Etapas do atendimento; ai = etapa feita pela IA
  const etapas = [
    { t: 'Mensagem', d: 'O cliente escreve, grava um áudio ou manda a foto da lista.', who: 'Cliente', i: '<path d="M4 5h16v11H9l-5 4z"/>' },
    { t: 'Entende', d: 'A IA separa produto, medida, marca e quantidade de cada item.', who: 'IA', ai: 1, i: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M6 18l2-2M16 8l2-2"/><circle cx="12" cy="12" r="3"/>' },
    { t: 'Busca', d: 'Regras no código procuram no seu catálogo e dizem “não temos” quando não tem.', who: 'Seu catálogo', i: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>' },
    { t: 'Confirma', d: 'A Sofia mostra a lista e pergunta o que falta: cor, curva, bitola.', who: 'IA', ai: 1, i: '<path d="M5 12l4 4 10-10"/>' },
    { t: 'Aprova', d: 'O vendedor revisa, ajusta preço ou desconto e libera.', who: 'Vendedor', i: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>' },
    { t: 'Fecha', d: 'O cliente recebe o orçamento aprovado no mesmo chat.', who: 'Cliente', i: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h5"/>' },
  ];
  $('#steps').innerHTML = etapas.map(e => `
    <li class="${e.ai ? 'ai' : ''}">
      <span class="dot">${icon(e.i)}</span>
      <h3>${e.t}</h3>
      <p>${e.d}</p>
      <small>${e.who}</small>
    </li>`).join('');

  // Regras de segurança das respostas
  const regras = [
    ['A lista vem do código', 'Nomes, códigos e quantidades são montados a partir da busca no catálogo, nunca escritos pelo modelo.'],
    ['Toda frase é validada', 'Texto do modelo com dígitos, preço, link, emoji ou HTML é recusado antes de chegar ao cliente.'],
    ['Ninguém fica sem resposta', 'Se o modelo falhar, a Sofia responde com um texto padrão e o atendimento segue.'],
    ['Nada de produto trocado', 'Medida diferente ou variante não pedida não entra no lugar do item. A Sofia pergunta ou diz que não tem.'],
    ['Conversa com prazo', 'O histórico é apagado depois de 24 horas sem mensagem. Fotos e PDFs não são gravados.'],
  ];
  $('#rules').innerHTML = regras.map(([b, s]) => `<li><div><b>${b}</b><span>${s}</span></div></li>`).join('');

  // Comandos do vendedor (exemplo)
  const cmds = [
    ['/orc 12', 'Mostra o orçamento atual do cliente'],
    ['/item 12', 'Põe, muda a quantidade ou tira um item'],
    ['/preco 12', 'Preço especial para um item neste orçamento'],
    ['/desconto 12', 'Desconto no total, em % ou em reais'],
    ['/mandar 12', 'Envia o orçamento ajustado ao cliente'],
  ];
  $('#cmds').innerHTML = cmds.map(([c, s]) => `<div class="cmd"><code>${c}</code><span>${s}</span></div>`).join('');

  // Menu no celular
  const burger = $('#burger'), menu = $('#menu');
  const fechar = () => { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => {
    const aberto = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(aberto));
  });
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
    for (const el of form.querySelectorAll('input:not([name=_gotcha])')) {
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
