const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const duration = (seconds = 0) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export function renderPost(post, state) {

  const saved = state.saved.includes(post.id);
  const liked = state.liked.includes(post.id);
  const note = state.notes?.[post.id] ?? '';
  const backDetails = post.readings?.length
    ? `<h4>Pra se aprofundar</h4>${post.readings.map(reading => `<p><a href="${escapeHtml(reading.url)}" target="_blank" rel="noreferrer">${escapeHtml(reading.title)} ↗</a><br>${escapeHtml(reading.note)}</p>`).join('')}<small>Ilustrações geradas por IA.</small>`
    : post.rights
    ? `<p>${escapeHtml(post.rights)}</p><a href="${escapeHtml(post.source)}" target="_blank" rel="noreferrer">Abrir fonte e licença ↗</a>`
    : `<p>Uma ideia curta para guardar e retomar quando quiser.</p>`;
  const visual = (slide, i) => `<div class="post-visual ${post.visual}-visual" data-post-visual="${post.id}" data-index="${i}">
    <div class="flip-inner">
      <div class="flip-face flip-front">${slide.image ? `<img loading="lazy" decoding="async" class="scene-image" src="${escapeHtml(slide.image)}" alt="${escapeHtml(slide.alt)}">` : ''}
        ${slide.image ? '' : '<div class="visual-grain"></div><div class="orb-ring"></div><div class="orb-ring ring-two"></div><div class="visual-orb"></div>'}
        <div class="visual-caption" data-slide-caption>${escapeHtml(slide.title)}<small>${escapeHtml(slide.subtitle)}</small></div>
        <span class="visual-label" data-slide-label>${escapeHtml(slide.label)}</span>
        <span class="visual-count" data-slide-count>1 / ${post.slides.length}</span>
        <button class="flip-trigger" data-flip="${post.id}" aria-label="Flip: ver o outro lado do card">↻<span>${escapeHtml(post.turnLabel || 'flip')}</span></button>
      </div>
      <div class="flip-face flip-back">
        <button class="flip-trigger flip-return" data-flip="${post.id}" aria-label="Voltar para a frente do card">↻<span>voltar</span></button>
        <div class="flip-back-copy"><span class="flip-kicker">${escapeHtml(post.reverseKicker || 'O outro lado')}</span><h3>${escapeHtml(post.reverseTitle || post.title || post.category)}</h3>${post.reverseCopy ? `<p class="reverse-story">${escapeHtml(post.reverseCopy)}</p>` : ''}${backDetails}${(post.book || post.format === 'noticia' || post.slides.length > 1) ? '' : `<button class="flop-button" data-flop="${post.id}">↥ flop · anotar uma ideia</button>`}</div>
      </div>
    </div>
  </div>`;
  const carousel = post.slides.length > 1;
  if (post.format === 'noticia' && !carousel) {
    return `<article class="post-card news-post" data-id="${post.id}" data-kind="${post.kind}" data-topics="${escapeHtml(post.tags.join(' '))}"><section class="deck"><div class="deck-stack">${visual(post.slides[0], 0)}</div></section></article>`;
  }
  const cover = carousel ? `<section class="deck" data-deck="${post.id}" aria-label="Carrossel">
    ${post.sound === "harbor" ? `<button class="harbor-sound" data-harbor-sound aria-label="Som do cais" aria-pressed="false">♫ Som do cais</button>` : ""}
    <div class="deck-stack">
      ${post.slides.map(visual).join("")}
    </div>
    <div class="deck-dots" aria-label="Páginas">${post.slides.map((_, i) => `<button data-page="${i}" aria-label="Página ${i + 1} de ${post.slides.length}"></button>`).join('')}</div>
  </section>` : visual(post.slides[0], 0);
  if (carousel) return `<article class="post-card" data-topics="${escapeHtml(post.tags.join(' '))}" data-kind="${post.kind}" data-id="${post.id}">${cover}</article>`;
  const player = post.audioUrl ? `<div class="audio-player" data-audio-card="${post.id}">
    <button class="play-button" data-play="${post.id}" aria-label="Reproduzir ${escapeHtml(post.title)}">▶</button>
    <div class="audio-info"><div class="audio-title"><span>${escapeHtml(post.title)}</span><span data-duration="${post.id}">0:00 / ${duration(post.duration)}</span></div><div class="audio-track" data-seek="${post.id}" role="slider" aria-label="Posição da faixa" aria-valuemin="0" aria-valuemax="100" tabindex="0"><div class="audio-progress" data-progress="${post.id}"></div></div></div>
    <div class="audio-wave" aria-hidden="true">${[7,13,9,16,11,6,14,9,17,8,12].map((height) => `<i style="height:${height}px"></i>`).join('')}</div>
  </div>` : '';
  return `<article class="post-card" data-topics="${escapeHtml(post.tags.join(' '))}" data-kind="${post.kind}" data-category="${escapeHtml(post.category)}" data-id="${post.id}">
    ${cover}
    <header class="post-header"><div class="creator-avatar" style="background:${post.avatarColor}">${escapeHtml(post.avatar)}</div><div class="post-author"><strong>${escapeHtml(post.creator)}</strong><span>${escapeHtml(post.category)} · ${escapeHtml(post.time)}</span></div><button class="post-menu" aria-label="Mais opções">···</button></header>
    <div class="post-bottom"><div class="post-actions"><button class="action-button ${liked ? 'liked' : ''}" data-like="${post.id}" aria-label="${liked ? 'Descurtir' : 'Curtir'}">${liked ? '♥' : '♡'}</button><button class="action-button share-action" data-share="${post.id}" aria-label="Compartilhar">⌁</button><button class="action-button note-action" data-flop="${post.id}" aria-label="Abrir bloquinho de notas">↥<span>flop</span></button><button class="action-button save-action ${saved ? 'saved' : ''}" data-save="${post.id}" aria-label="${saved ? 'Remover dos guardados' : 'Guardar'}">${saved ? '▣' : '▱'}</button></div>
      <p class="post-copy"><strong>${escapeHtml(post.creator)}</strong> ${escapeHtml(post.caption)}</p><div class="post-meta">${post.rights ? `<span class="dot-sep"></span><a href="${escapeHtml(post.source)}" target="_blank" rel="noreferrer">ⓘ direitos e fonte</a>` : ''}</div>${player}</div>
    <section class="note-sheet" data-note-sheet="${post.id}" aria-label="Seu bloquinho de notas"><div class="note-sheet-head"><span>✎ seu bloquinho</span><button data-flop-close="${post.id}" aria-label="Fechar bloquinho">×</button></div><textarea data-note-input="${post.id}" maxlength="10000" placeholder="O que essa ideia te fez pensar?">${escapeHtml(note)}</textarea><div class="note-sheet-foot"><span>uma nota só sua</span><button data-note-save="${post.id}">Guardar nota ↗</button></div></section>
  </article>`;
}
