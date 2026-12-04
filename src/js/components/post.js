import {FEED_CUBE_LIMIT} from '../feed/deck-layout.js';

const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const duration = (seconds = 0) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export function renderPost(post, state) {
  if(post.localVideo){
    return `<article class="post-card local-video-post" data-id="${escapeHtml(post.id)}"><section class="deck">
      <div class="card-frame"><div class="deck-stack"><div class="post-visual local-video-visual">
        <div class="local-video-card"><div class="local-video-copy"><span class="demo-label">Vídeo · no seu aparelho</span><h2>${escapeHtml(post.title)}</h2>${post.caption?`<p>${escapeHtml(post.caption)}</p>`:''}</div>
        <video data-local-video playsinline controls preload="metadata" src="${escapeHtml(post.url)}" aria-label="${escapeHtml(post.title)}"></video></div>
      </div></div></div>
    </section></article>`;
  }

  const saved = state.saved.includes(post.id);
  const liked = state.liked.includes(post.id);
  const note = state.notes?.[post.id] ?? '';
  const source = post.sourceInfo;
  const hasText = value => typeof value === 'string' && value.trim().length > 0;
  const publicUrl = value => {
    if (!hasText(value)) return '';
    try {
      const url = new URL(value);
      return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
    } catch { return ''; }
  };
  const sourceUrl = publicUrl(source?.url);
  const mainSource = source && (sourceUrl || (hasText(source.work) && hasText(source.author)));
  const seen = new Set(sourceUrl ? [sourceUrl] : []);
  const related = [...(post.readings || []),
    {url:post.source,title:'Fonte original'},
    {url:post.magazine?.source,title:post.magazine?.outlet || 'Relato original'},
  ].flatMap(item => {
    const url = publicUrl(item?.url);
    if (!url || seen.has(url) || /^https?:\/\/(www\.)?openlibrary\.org\/search(?:[/?#]|$)/i.test(url)) return [];
    seen.add(url);
    return [{...item,url}];
  });
  const hasSources = Boolean(mainSource || related.length);
  const credit = source?.credit || (post.book || ['cobra','teseu','wald'].includes(post.visual) ? 'Ilustrações editoriais geradas por IA.' : '');
  const sourceTitle = post.turnLabel === 'o livro' ? 'Sobre o livro' : post.turnLabel === 'a pesquisa' ? 'Sobre a pesquisa' : 'Sobre a fonte';
  const sourceCover = mainSource && source.cover ? `<img loading="lazy" class="source-cover" src="${escapeHtml(source.cover)}" alt="">` : '';
  const backDetails = `
    ${mainSource ? `
    <div class="source-heading">
      ${sourceCover && sourceUrl ? `<a href="${escapeHtml(sourceUrl)}" target="_blank" rel="noreferrer" aria-label="Consultar ${escapeHtml(source.work || 'a fonte')}">${sourceCover}</a>` : sourceCover}
      <div${sourceCover?'':' style="grid-column:1/-1"'}><p>${escapeHtml(source.author)}</p><h3>${escapeHtml(source.work || 'Fonte original')}</h3></div>
    </div>
    ${source.excerpt ? `<h4>Trecho da fonte</h4><blockquote>${escapeHtml(source.excerpt)}${source.excerptCredit ? `<cite>${escapeHtml(source.excerptCredit)}</cite>` : ''}</blockquote>` : ''}
    ${source.about ? `<h4>${sourceTitle}</h4><p>${escapeHtml(source.about)}</p>` : ''}
    ${source.focus ? `<h4>Neste post</h4><p>${escapeHtml(source.focus)}</p>` : ''}
    ${sourceUrl ? `<a href="${escapeHtml(sourceUrl)}" target="_blank" rel="noreferrer">Consultar a fonte ↗</a>` : ''}
    ${source.videoUrl ? `<p><a href="${escapeHtml(source.videoUrl)}" target="_blank" rel="noreferrer">Ver a filmagem original ↗</a></p>` : ''}
    ${credit ? `<p class="source-credit">${escapeHtml(credit)}
    ${source.imageSource ? `<a href="${escapeHtml(source.imageSource)}" target="_blank" rel="noreferrer">Imagem original</a>` : ''}
    ${source.imageLicense ? ` · <a href="${escapeHtml(source.imageLicense)}" target="_blank" rel="noreferrer">Licença da imagem</a>` : ''}</p>` : ''}` : ''}
    ${related.length ? `<h4>${mainSource?'Outras referências':'Referências'}</h4>${related.map(item => `<p><a href="${escapeHtml(item.url)}" target="_blank" rel="noreferrer">${escapeHtml(item.title || 'Consultar referência')}</a>${item.note? `<br>${escapeHtml(item.note)}` : ''}</p>`).join('')}` : ''}
    ${post.audioUrl ? `<small>Trilha · ${escapeHtml(post.trackName)}${post.trackArtist ? ` · ${escapeHtml(post.trackArtist)}` : ''}${post.trackLicense ? ` · <a href="${escapeHtml(post.trackLicense.url)}" target="_blank" rel="noreferrer">${escapeHtml(post.trackLicense.label)}</a>` : ''}</small>` : ''}`;
  const themes = post.themes.map(theme => {
    const hue = [...theme].reduce((hash, char) => (hash * 31 + char.codePointAt(0)) % 360, 0);
    return `<span style="--tag-hue:${hue}">${escapeHtml(theme)}</span>`;
  }).join('');
  const reactionIcon = direction => direction === 1
    ? '<svg class="reaction-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg>'
    : '<svg class="reaction-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 21a4 4 0 0 1-.9-7.9 3.5 3.5 0 0 1 3-5.2h.9C8.5 5.5 11 4 11 2.5c3.4.7 5.5 3 4.8 5.4h.6a3.5 3.5 0 0 1 3 5.2 4 4 0 0 1-.9 7.9Z"/></svg>';
  const voteButton = (direction, label) => `<button type="button" data-post="${post.id}" data-vote="${direction}" aria-label="Dar ${label}">${reactionIcon(direction)}<span class="reaction-count" data-total></span></button>`;
  const share = `<button class="card-share" data-share="${post.id}" aria-label="Compartilhar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg></button>`;
  const comments = `<button class="card-comments" type="button" data-comments="${escapeHtml(post.id)}" aria-label="Comentários"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-3.7-.8L3 21l1.8-5.8a8.5 8.5 0 1 1 16.2-3.7Z"/></svg></button>`;
  const progress = post.slides.length > 1 ? `<div class="story-controls"><div class="story-bars" aria-label="Páginas">${post.slides.map((_, page) => `<button data-page="${page}"${page>=FEED_CUBE_LIMIT?' data-after-feed':''} aria-label="Página ${page+1} de ${post.slides.length}"><i style="--fill:0"></i></button>`).join('')}${post.slides.length>FEED_CUBE_LIMIT?`<button type="button" class="story-more" data-story-more aria-label="Continuar a leitura no card ${FEED_CUBE_LIMIT+1}">…</button>`:''}</div><button class="story-pause" data-story-pause aria-label="Pausar avanço automático">Ⅱ</button></div>` : '';
  const track = post.trackName || post.title;
  const trackLabel = post.trackArtist ? `${track}, de ${post.trackArtist}` : track;
  const playerControl = post.audioUrl ? `<div class="post-track">
    <button type="button" class="post-track-details" data-track-post="${escapeHtml(post.id)}" aria-haspopup="dialog" aria-label="Sobre a faixa ${escapeHtml(trackLabel)}">
      ${post.trackCover ? `<img class="post-track-cover" src="${escapeHtml(post.trackCover)}" alt="" loading="lazy" draggable="false">` : '<span class="post-track-cover" aria-hidden="true">♫</span>'}
      <span class="post-track-info" aria-hidden="true"><span class="post-track-name" title="${escapeHtml(track)}"><span>${escapeHtml(track)}</span></span><span class="post-track-artist" title="${escapeHtml(post.trackArtist || 'Áudio do post')}"><span>${escapeHtml(post.trackArtist || 'Áudio do post')}</span></span></span>
    </button>
    <button type="button" class="post-track-control" data-play="${escapeHtml(post.id)}" data-track-label="${escapeHtml(trackLabel)}" aria-label="Ouvir ${escapeHtml(trackLabel)}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="track-play" d="M8 5v14l11-7z"/><path class="track-pause" d="M8 6v12m8-12v12"/></svg><span class="sound-state" aria-hidden="true">Ouvir</span></button>
  </div>` : '';
  const sourceControl = hasSources ? `<button type="button" class="post-source" data-flip="${escapeHtml(post.id)}" aria-label="Fontes"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7m-7 4h7"/></svg><span>Fontes</span></button>` : '';
  function scene(slide){
    const label='Abrir post em tela cheia';
    if(slide.editorialPaper)return `<div class="scene-window editorial-paper-window" tabindex="0" role="button" aria-label="${label}"></div>`;
    if(!slide.image)return '<div class="visual-grain"></div><div class="orb-ring"></div><div class="orb-ring ring-two"></div><div class="visual-orb"></div>';
    const crop=slide.crop;
    const imageStyle=crop?` style="width:${100*crop.width/crop.w}%;height:auto;left:${-100*crop.x/crop.w}%;top:${-100*crop.y/crop.h}%;right:auto;bottom:auto;object-fit:fill"`:'';
    const image=`<img draggable="false" loading="lazy" decoding="async" class="scene-image" src="${escapeHtml(slide.image)}" alt="${escapeHtml(slide.alt)}"${imageStyle}>`;
    const media=crop?`<div class="scene-crop" style="--crop-fill:${100*crop.w/crop.h}cqh;aspect-ratio:${crop.w}/${crop.h}">${image}</div>`:image;
    return `<div class="scene-window${crop?' scene-window-cropped':''}" tabindex="0" role="button" aria-label="${label}">${media}</div>`;
  }
  const visual = (slide, i) => `<div class="post-visual ${post.visual}-visual${slide.editorialPaper?' editorial-paper-visual':''}" data-post-visual="${post.id}" data-index="${i}">
    <div class="flip-inner">
      <div class="flip-face flip-front">${scene(slide)}
        <div class="visual-caption${post.imageOnly?' post-tools-only':''}" data-slide-caption>${post.imageOnly ? '' : `<div class="slide-title">${escapeHtml(slide.title)}</div><div class="topic-chips" aria-label="Temas">${themes}</div>${slide.reconstructed ? '<span class="visual-reconstruction-credit">Imagem reconstituída com IA</span>' : ''}<small class="slide-subtitle" id="caption-${escapeHtml(post.id)}-${i}">${escapeHtml(slide.subtitle)}${slide.moreText ? `<span class="slide-more-text" hidden>\n\n${escapeHtml(slide.moreText)}</span>` : ''}</small><button type="button" class="caption-more" data-caption-more aria-expanded="false" aria-controls="caption-${escapeHtml(post.id)}-${i}">mais</button>`}
          ${playerControl||sourceControl ? `<div class="post-tools">${playerControl}${sourceControl}</div>` : ''}
        </div>
        <div class="reaction-strip card-social" aria-label="Reações e compartilhamento">${voteButton(1,'Flip')}${voteButton(-1,'Flop')}${comments}${share}</div>
        <span class="visual-count" data-slide-count>${i + 1} / ${post.slides.length}</span>
      </div>
      ${hasSources ? `<div class="flip-face flip-back">
        <button class="flip-trigger flip-return" data-flip="${post.id}" aria-label="Voltar para a frente do card">↻<span>voltar</span></button>
        <div class="flip-back-copy">${backDetails}${(post.book || post.format === 'noticia' || post.slides.length > 1) ? '' : `<button class="flop-button" data-flop="${post.id}">Anotar uma ideia</button>`}</div>
      </div>` : ''}
    </div>
  </div>`;
  const carousel = post.slides.length > 1;
  const stack = `<div class="deck-stack">${post.slides.map(visual).join('')}</div>`;
  const harbor = post.sound === 'harbor' ? '<button class="harbor-sound" data-harbor-sound aria-label="Som do cais" aria-pressed="false">♫ Som do cais</button>' : '';
  const frame = `<div class="card-frame">${stack}${progress}${harbor}<div class="vote-plume" aria-hidden="true"></div></div>`;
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
