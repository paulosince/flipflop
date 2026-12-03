const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const duration = (seconds = 0) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export function renderPost(post, state) {

  const saved = state.saved.includes(post.id);
  const liked = state.liked.includes(post.id);
  const note = state.notes?.[post.id] ?? '';
  const source = post.sourceInfo;
  const credit = source?.credit || (post.book || ['cobra','teseu','wald'].includes(post.visual) ? 'Ilustrações editoriais geradas por IA.' : '');
  const related = (post.readings || []).filter(item => item.url !== source?.url && !item.url.includes('openlibrary.org/search'));
  const sourceTitle = post.turnLabel === 'o livro' ? 'Sobre o livro' : post.turnLabel === 'a pesquisa' ? 'Sobre a pesquisa' : 'Sobre a fonte';
  const backDetails = source ? `
    <div class="source-heading"><a href="${escapeHtml(source.url)}" target="_blank" rel="noreferrer"><img loading="lazy" class="source-cover" src="${escapeHtml(source.cover)}" alt="Fonte: ${escapeHtml(source.work)}"></a>
    <div><p>${escapeHtml(source.author)}</p><h3>${escapeHtml(source.work)}</h3></div></div>
    ${source.excerpt ? `<h4>Trecho da fonte</h4><blockquote>${escapeHtml(source.excerpt)}${source.excerptCredit ? `<cite>${escapeHtml(source.excerptCredit)}</cite>` : ''}</blockquote>` : ''}
    <h4>${sourceTitle}</h4><p>${escapeHtml(source.about)}</p>
    <h4>Neste post</h4><p>${escapeHtml(source.focus)}</p>
    <a href="${escapeHtml(source.url)}" target="_blank" rel="noreferrer">Consultar a fonte ↗</a>
    ${source.videoUrl ? `<p><a href="${escapeHtml(source.videoUrl)}" target="_blank" rel="noreferrer">Ver a filmagem original ↗</a></p>` : ''}
    ${related.length ? `<h4>Outras referências</h4>${related.map(item => `<p><a href="${escapeHtml(item.url)}" target="_blank" rel="noreferrer">${escapeHtml(item.title)}</a><br>${escapeHtml(item.note)}</p>`).join('')}` : ''}
    ${credit ? `<p class="source-credit">${escapeHtml(credit)}
    ${source.imageSource ? `<a href="${escapeHtml(source.imageSource)}" target="_blank" rel="noreferrer">Imagem original</a>` : ''}
    ${source.imageLicense ? ` · <a href="${escapeHtml(source.imageLicense)}" target="_blank" rel="noreferrer">Licença da imagem</a>` : ''}</p>` : ''}
    <small>Trilha · ${escapeHtml(post.trackName)} · <a href="${import.meta.env.BASE_URL}music/CC0.txt" target="_blank" rel="noreferrer">CC0 1.0</a></small>`
    : `<h3>${escapeHtml(post.reverseTitle)}</h3><p>${escapeHtml(post.reverseCopy)}</p>`;
  const themes = post.themes.map(theme => {
    const hue = [...theme].reduce((hash, char) => (hash * 31 + char.codePointAt(0)) % 360, 0);
    return `<span style="--tag-hue:${hue}">${escapeHtml(theme)}</span>`;
  }).join('');
  const thumb = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10v11H3V10zm3 0 4-7c2-1 3 1 2 4l-1 3h5a2 2 0 0 1 2 2l-2 7c-.3 1.2-1 2-3 2h-7z"/></svg>';
  const voteButton = (direction, label) => `<button data-post="${post.id}" data-vote="${direction}" aria-label="Dar ${label}" aria-pressed="false">${thumb}<strong>${label}</strong><span data-total></span></button>`;
  const progress = index => post.slides.length > 1 ? `<div class="story-controls"><div class="story-bars" aria-label="Páginas">${post.slides.map((_, page) => `<button data-page="${page}" aria-label="Página ${page+1} de ${post.slides.length}" aria-current="${index===page}"><i style="--fill:${page<index ? 1 : 0}"></i></button>`).join('')}</div><button class="story-pause" data-story-pause aria-label="Pausar avanço automático">Ⅱ</button></div>` : '';
  const visual = (slide, i) => `<div class="post-visual ${post.visual}-visual" data-post-visual="${post.id}" data-index="${i}">
    <div class="flip-inner">
      <div class="flip-face flip-front">${slide.image ? `<img class="scene-bleed" aria-hidden="true" alt="" loading="lazy" decoding="async" src="${escapeHtml(slide.image)}"><div class="scene-window"><img draggable="false" loading="lazy" decoding="async" class="scene-image" src="${escapeHtml(slide.image)}" alt="${escapeHtml(slide.alt)}"></div>` : ''}
        ${slide.image ? '' : '<div class="visual-grain"></div><div class="orb-ring"></div><div class="orb-ring ring-two"></div><div class="visual-orb"></div>'}
        ${progress(i)}<div class="visual-caption" data-slide-caption><div class="topic-chips" aria-label="Temas">${themes}</div>${escapeHtml(slide.title)}<small>${escapeHtml(slide.subtitle)}</small></div>
        <button class="card-sound" data-play="${post.id}" aria-label="Tocar ${escapeHtml(post.trackName)}" aria-pressed="false"><span aria-hidden="true">♫</span> <span class="sound-state">Ouvir</span></button>
        <span class="visual-count" data-slide-count>${i + 1} / ${post.slides.length}</span>
        <button class="flip-trigger" data-flip="${post.id}" aria-label="Flip: ver o outro lado do card">↻<span>${escapeHtml(post.turnLabel || 'flip')}</span></button>
      </div>
      <div class="flip-face flip-back">
        <button class="flip-trigger flip-return" data-flip="${post.id}" aria-label="Voltar para a frente do card">↻<span>voltar</span></button>
        <div class="flip-back-copy">${backDetails}${(post.book || post.format === 'noticia' || post.slides.length > 1) ? '' : `<button class="flop-button" data-flop="${post.id}">Anotar uma ideia</button>`}</div>
      </div>
    </div>
  </div>`;
  const carousel = post.slides.length > 1;
  const stack = `<div class="deck-stack">${post.slides.map(visual).join('')}</div>`;
  const harbor = post.sound === 'harbor' ? '<button class="harbor-sound" data-harbor-sound aria-label="Som do cais" aria-pressed="false">♫ Som do cais</button>' : '';
  const airplane = `<svg class="share-plane" viewBox="0 0 48 32" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m4 13 6-2 4 1v7l-6 2-4-1zm0 0 4 1 6-2m-6 2v7m6-5 19 1m-20 1 20 3M20 8l17-5 8 3-18 6zm1 8 16-5 8 3-18 6zm-1-8 1 8m6-4v8m10-17v8m8-5v8m-14-3 1 6m-2 4 3 5 5-7m2-6 1 8"/><circle cx="33" cy="26" r="2.4"/></g></svg>`;
  const share = `<button data-share="${post.id}" aria-label="Compartilhar" title="Compartilhar">${airplane}</button>`;
  const frame = `<div class="card-frame">${stack}${harbor}<div class="card-social vote-circles">${voteButton(-1,'Flop')}${share}${voteButton(1,'Flip')}</div></div>`;
  if (post.format === 'noticia' && !carousel) {
    return `<article class="post-card news-post" data-id="${post.id}" data-kind="${post.kind}" data-topics="${escapeHtml(post.tags.join(' '))}"><section class="deck">${frame}</section></article>`;
  }
  const cover = carousel ? `<section class="deck" data-deck="${post.id}" aria-label="Carrossel">${frame}</section>` : frame;
  if (carousel) return `<article class="post-card" data-topics="${escapeHtml(post.tags.join(' '))}" data-kind="${post.kind}" data-id="${post.id}">${cover}</article>`;
  const player = post.audioUrl ? `<div class="audio-player" data-audio-card="${post.id}">
    <button class="play-button" data-play="${post.id}" aria-label="Reproduzir ${escapeHtml(post.title)}">▶</button>
    <div class="audio-info"><div class="audio-title"><span>${escapeHtml(post.title)}</span><span data-duration="${post.id}">0:00 / ${duration(post.duration)}</span></div><div class="audio-track" data-seek="${post.id}" role="slider" aria-label="Posição da faixa" aria-valuemin="0" aria-valuemax="100" tabindex="0"><div class="audio-progress" data-progress="${post.id}"></div></div></div>
    <div class="audio-wave" aria-hidden="true">${[7,13,9,16,11,6,14,9,17,8,12].map((height) => `<i style="height:${height}px"></i>`).join('')}</div>
  </div>` : '';
  return `<article class="post-card" data-topics="${escapeHtml(post.tags.join(' '))}" data-kind="${post.kind}" data-category="${escapeHtml(post.category)}" data-id="${post.id}">
    ${cover}
    <header class="post-header"><div class="creator-avatar" style="background:${post.avatarColor}">${escapeHtml(post.avatar)}</div><div class="post-author"><strong>${escapeHtml(post.creator)}</strong><span>${escapeHtml(post.category)} · ${escapeHtml(post.time)}</span></div><button class="post-menu" aria-label="Mais opções">···</button></header>
    <div class="post-bottom"><div class="post-actions"><button class="action-button ${liked ? 'liked' : ''}" data-like="${post.id}" aria-label="${liked ? 'Descurtir' : 'Curtir'}">${liked ? '♥' : '♡'}</button><button class="action-button share-action" data-share="${post.id}" aria-label="Compartilhar">⌁</button><button class="action-button note-action" data-flop="${post.id}" aria-label="Abrir bloquinho de notas">↥<span>anotar</span></button><button class="action-button save-action ${saved ? 'saved' : ''}" data-save="${post.id}" aria-label="${saved ? 'Remover dos guardados' : 'Guardar'}">${saved ? '▣' : '▱'}</button></div>
      <p class="post-copy"><strong>${escapeHtml(post.creator)}</strong> ${escapeHtml(post.caption)}</p><div class="post-meta">${post.rights ? `<span class="dot-sep"></span><a href="${escapeHtml(post.source)}" target="_blank" rel="noreferrer">ⓘ direitos e fonte</a>` : ''}</div>${player}</div>
    <section class="note-sheet" data-note-sheet="${post.id}" aria-label="Seu bloquinho de notas"><div class="note-sheet-head"><span>✎ seu bloquinho</span><button data-flop-close="${post.id}" aria-label="Fechar bloquinho">×</button></div><textarea data-note-input="${post.id}" maxlength="10000" placeholder="O que essa ideia te fez pensar?">${escapeHtml(note)}</textarea><div class="note-sheet-foot"><span>uma nota só sua</span><button data-note-save="${post.id}">Guardar nota ↗</button></div></section>
  </article>`;
}
