// Bộ icon SVG nét đều 1.75px — tuyệt đối không dùng emoji thay icon

function svg(pathMarkup, sizeClass = 'icon') {
  return `<svg class="${sizeClass}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pathMarkup}</svg>`;
}

export const icons = {
  home: (cls) =>
    svg(
      '<path d="M3 10.5L12 3l9 7.5"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/><path d="M9.5 21v-6.5h5V21"/>',
      cls
    ),
  list: (cls) =>
    svg(
      '<path d="M8 6h12"/><path d="M8 12h12"/><path d="M8 18h12"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
      cls
    ),
  book: (cls) =>
    svg(
      '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/><path d="M8.5 7.5h7"/><path d="M8.5 11h5"/>',
      cls
    ),
  cards: (cls) =>
    svg(
      '<rect x="3" y="6" width="14" height="13" rx="2"/><path d="M7 6V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2"/>',
      cls
    ),
  pen: (cls) =>
    svg(
      '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
      cls
    ),
  chat: (cls) =>
    svg(
      '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.4 0-2.75-.34-3.95-.95L3 20.5l1.45-5.05A8.5 8.5 0 1 1 21 11.5z"/><path d="M8.5 10.5h7"/><path d="M8.5 14h4.5"/>',
      cls
    ),
  roleplay: (cls) =>
    svg(
      '<path d="M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1"/><circle cx="9.5" cy="7.5" r="3"/><path d="M21 19v-1a3.5 3.5 0 0 0-2.6-3.38"/><path d="M15.8 4.6a3 3 0 0 1 0 5.8"/>',
      cls
    ),
  arrowRight: (cls) =>
    svg('<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>', cls),
  arrowLeft: (cls) =>
    svg('<path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/>', cls),
  refresh: (cls) =>
    svg(
      '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
      cls
    ),
  table: (cls) =>
    svg(
      '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/><path d="M9 4v16"/>',
      cls
    ),
  check: (cls) =>
    svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', cls),
  flip: (cls) =>
    svg(
      '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
      cls
    ),
  volume: (cls) =>
    svg(
      '<path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',
      cls
    ),
  send: (cls) =>
    svg(
      '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
      cls
    ),
  alert: (cls) =>
    svg(
      '<circle cx="12" cy="12" r="9"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
      cls
    ),
};
