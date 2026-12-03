export const FEED_CUBE_LIMIT = 4;

export function arrangeDeck(deck, index, direction = 1) {
  const cards = [...deck.querySelector('.deck-stack').children];
  cards.forEach((card, i) => {
    const depth = ((i - index) * direction + cards.length) % cards.length;
    card.style.setProperty('--depth', depth);
    card.style.zIndex = 2 * (cards.length - depth);
    card.inert = depth !== 0;
  });
  deck.querySelectorAll('.story-bars [data-page]').forEach((button,page) => {
    button.setAttribute('aria-current',String(page === index));
    button.firstElementChild.style.setProperty('--fill',page < index ? 1 : 0);
  });

}
