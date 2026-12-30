const paths = {
  enlarge: '<circle cx="10" cy="10" r="6.7"/><path d="m15 15 6 6M7 10h6M10 7v6"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1"/>',
  bowl: '<path d="M2 12h20c-1 5-4.7 8-10 8S3 17 2 12Zm7 9h6M6 12V7L21 2M6 8l16-2M9 12V8m3 4V8"/>',
  train:
    '<rect x="5" y="3" width="14" height="15" rx="3"/><path d="M5 7h14M5 12h14M12 7v5M8 18l-3 3m11-3 3 3M8 15h1m6 0h1"/>',
  walk: '<circle cx="14" cy="4" r="1.5"/><path d="m5 12 3-4 4-1 3 5 4 1m-7-6-2 7 5 3 2 5m-7-8-2 5-4 2"/>',
  bed: '<path d="M3 5v15m0-4h18v4m0-4v-4q0-3-3-3h-6v7"/><circle cx="7.5" cy="11" r="2.4"/>',
  bookmark: '<path d="M6 21V5q0-2 2-2h8q2 0 2 2v16l-6-4z"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1116 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
  up: '<path d="M6 18 18 6M7 6h11v11"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  trash: '<path d="M3 6h18M9 6V4h6v2M5 6l1 14h12l1-14M10 10v6m4-6v6"/>',
  x: '<path d="M5 5l14 14M5 19 19 5"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5q0-2-2-2H5Q3 3 3 5v8q0 2 2 2"/>',
  plane:
    '<path d="M2 14l1-2 5 1 4-4-8-4 2-2 10 2 3-3q4-2 3 2l-4 4 2 10-2 2-4-8-4 4 1 5-2 1-3-5z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
  check: '<path d="m4 13 5 5 11-12"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1"/>',
};
function icon(key, size = 19) {
  return (
    '<svg aria-hidden="true" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none">' +
    paths[key] +
    "</svg>"
  );
}
// Small ink drawings for each stop on the date bar.
const drawings = [
  '<path d="M8 17q20 4 40 0l-4 6H12zM12 28h32M15 23l-2 20m28-20 2 20M25 23v5"/><path d="M6 13q22 4 44 0l-3 4q-19 4-38 0z" fill="currentColor"/><rect x="22" y="27" width="12" height="14" rx="5" fill="#dc583d" stroke="#b83926"/><path d="M26 30v8m4-8v8M6 44h44"/>',
  '<circle cx="40" cy="14" r="7" fill="#dc583d" stroke="none"/><path d="M2 39Q12 34 23 15h8q10 15 23 23M15 27l7-3 2 4 4-6 5 5 2-3 6 5M5 39h46M8 44h11m6 0h20M5 20h8m-5-4h9"/>',
  '<circle cx="25" cy="22" r="16"/><path d="M25 6v16M9 22h32M14 11l22 22m0-22L14 33m3 10 8-21 8 21M4 44h48"/><path d="M38 43V20q11 6 11 23z" fill="#f9f7f1"/><circle cx="25" cy="22" r="3.6" fill="#dc583d" stroke="none"/>',
  '<path d="M28 3v10M16 44q9-16 10-33h4q1 17 10 33M21 44q7-13 14 0M22 30h12M26 14l5 6-7 5 10 5-10 6M5 44h45M8 39v-9h7v9m26 0V26h5v13"/><path stroke="#dc583d" stroke-width="3" d="M23 25h10m-7-14h4"/>',
  '<path d="M14 29Q9 23 15 17l1-9 9 5h8l9-5v10q6 7-3 13l4 12H16l1-8Q4 36 5 22q0-6 6-4l2 4M21 21h1m12 0h1m-10 4q2 3 4 0 2 3 4 0M14 24h4m20 0h4"/><path stroke="#dc583d" stroke-width="3" d="M18 31q10 4 21 0"/><circle cx="29" cy="36" r="3" fill="#e1ad52"/>',
  '<path d="M5 44h46M5 23l8 2 11-6L9 11l4-2 20 6 10-5q10-4 8 3L16 33h-4zM3 36h9m8-1h9"/><circle cx="42" cy="31" r="6" fill="#dc583d" stroke="none"/>',
];
function sketch(n) {
  return (
    '<svg class="sketch" aria-hidden="true" viewBox="0 0 56 50" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' +
    drawings[n] +
    "</svg>"
  );
}
