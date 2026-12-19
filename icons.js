const paths = {
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  explore:'<circle cx="12" cy="12" r="9.5"/><path d="m16.7 7.3-3 6.4-6.4 3 3-6.4z"/>',
  route:'<circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M8 6h9a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h9"/>',
  passport:'<rect x="4" y="2.5" width="16" height="19" rx="2"/><circle cx="12" cy="10" r="4"/><path d="M8 10h8M12 6a6 6 0 0 0 0 8 6 6 0 0 0 0-8M9 18h6"/>',
  globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M3 12h18"/>',
  arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
  filter:'<path d="M3 7h4m5 0h9M3 17h9m5 0h4"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/>',
  expand:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
  mute:'<path d="M3 9h5l5-4v14l-5-4H3zM17 10l5 5m0-5-5 5"/>',
  up:'<path d="m6 15 6-6 6 6"/>',
  sort:'<path d="M8 20V4L4 8m12-4v16l4-4"/>',
  cube:'<path d="m12 2 9 5-9 5-9-5zM3 7v10l9 5 9-5V7m-9 5v10"/>',
  rotateLeft:'<path d="M4 11a8 8 0 1 1 2 7M4 5v6h6"/>',
  rotateRight:'<path d="M20 11a8 8 0 1 0-2 7m2-13v6h-6"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  map:'<path d="m3 5 6-2 6 2 6-2v15l-6 3-6-3-6 2zM9 3v15m6-13v16"/>',
  bookmark:'<path d="M6 20V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v15l-6-4z"/>',
  play:'<path d="m7 4 13 8-13 8z" fill="currentColor" stroke="none"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  all:'<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
  landmarks:'<path d="M3 20h18M5 20V7h3v2h3V7h2v2h3V7h3v13M10 20v-4a2 2 0 0 1 4 0v4M5 12h14"/>',
  nature:'<path d="M5 21c.5-6 4-9.5 10-13M6 17C2 10 8 4 20 3c0 11-5 16-12 15"/>',
  food:'<path d="M4 3v5a3 3 0 0 0 6 0V3M7 3v18m12 0V3c-4 1-5 6-5 10h5"/>',
  stays:'<path d="M3 20V7m18 13V9M3 16h18M3 10h18v6M6 10V7h5v3m2 0V7h5v3"/>',
  businesses:'<path d="M4 10v10h16V10M3 7l2-4h14l2 4v3c-1 2-3 2-4.5 0-1 2-3.5 2-4.5 0-1 2-3.5 2-4.5 0-1.5 2-3.5 2-4.5 0zM8 20v-6h5v6"/>',
  pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  chevronDown:'<path d="m7 10 5 5 5-5"/>',chevronLeft:'<path d="m14 6-6 6 6 6"/>',chevronRight:'<path d="m9 6 6 6-6 6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
  fit:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/><circle cx="12" cy="12" r="2"/>',
  hand:'<path d="M7 11V7a1.5 1.5 0 0 1 3 0v3-5a1.5 1.5 0 0 1 3 0v5-4a1.5 1.5 0 0 1 3 0v5-2a1.5 1.5 0 0 1 3 0v6c0 4-2 6-6 6h-1c-2 0-4-1-5-3l-3-5c-.8-2 1-3 2-2l2 2"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.1"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',check:'<path d="m4 12 5 5L20 6"/>',
  direction:'<path d="m12 2 10 10-10 10L2 12z"/><path d="M8 15v-3a1 1 0 0 1 1-1h6m-2-3 3 3-3 3"/>',
  external:'<path d="M13 4h7v7m0-7L10 14M10 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5"/>',
  list:'<path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1"/>',
  location:'<path d="m4 10 16-6-6 16-2-8z"/>',
  sunset:'<path d="M3 18h18M6 14a6 6 0 0 1 12 0M12 3v3M4.2 7.2l1.6 1.6M19.8 7.2l-1.6 1.6M7 21h10"/>',
  moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>',
  sound:'<path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  share:'<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.5m-7.6 6.9 7.6 4.5"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="3"/>'
};
export function icon(name) {
  return '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + (paths[name] || '') + '</svg>';
}
export function fillIcons(root=document) {
  root.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML=icon(el.dataset.icon); });
}
