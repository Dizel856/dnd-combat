/* Original, consistent one-colour line icons for all effects. */
const Icons=(()=>{
const paths={
blinded:'<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z"/><path d="M3 3l18 18"/><path d="M9.8 9.8a3 3 0 0 0 4.4 4.4"/>',
charmed:'<path d="M12 20S3 14 3 8.5C3 3.2 9.5 2 12 7c2.5-5 9-3.8 9 1.5C21 14 12 20 12 20Z"/>',
deafened:'<path d="M9 17c-1-3 2-4 2-7a4 4 0 1 1 8 0c0 4-3 4-3 8a3 3 0 0 1-6 0"/><path d="M3 3l18 18M5 8a6 6 0 0 1 5-5"/>',
frightened:'<path d="M12 2 2 21h20L12 2Z"/><path d="M12 8v5m0 4h.01"/>',
grappled:'<path d="M7 12l3-3a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6-6l1-1m10 0-3 3a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 6l-1 1"/>',
incapacitated:'<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>',
invisible:'<path d="M3 8h12a3 3 0 1 0-3-3M2 12h17a3 3 0 1 1-3 3M5 16h6a3 3 0 1 1-3 3"/>',
paralyzed:'<path d="M5 3v18M19 3v18M5 7h14M5 17h14M12 8v8M9 12h6"/>',
petrified:'<path d="M3 18 6 7 12 3l7 4 2 11-8 3-10-3Zm3-11 6 5 7-5M12 12l1 9"/>',
poisoned:'<path d="M7 3h10M9 3v7l-6 9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2l-6-9V3M7 15h10"/><circle cx="11" cy="17" r=".7"/>',
prone:'<path d="M3 19h18M4 15l6-3 5 2 6 1M10 12l3-4"/><circle cx="16.5" cy="8" r="2.3"/>',
restrained:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4M12 14v3"/>',
stunned:'<path d="m12 2 2 6 6-2-4 5 5 4-7-1-2 7-2-7-7 1 5-4-4-5 6 2 2-6Z"/>',
unconscious:'<circle cx="12" cy="12" r="9"/><path d="M7 8l4 4m0-4-4 4m6-4 4 4m0-4-4 4M9 17h6"/>',
exhaustion:'<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10v4M6 10v4"/>',
burning:'<path d="M12 2c3 5 2 7 5 9l2-3c4 6 2 13-7 13C5 21 2 15 6 9l2 4c1-5 4-6 4-11Z"/><path d="M12 13c5 4 2 8 0 8-4 0-5-4 0-8Z"/>',
bleeding:'<path d="M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13Z"/><path d="M8 15c0 2 1 3 3 4"/>',
sleep:'<path d="M18 15A8 8 0 0 1 9 4a9 9 0 1 0 9 11Z"/><path d="M15 3h5l-5 5h5"/>',
illusion:'<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7Z"/>',
concentration:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/>',
frozen:'<path d="M12 2v20M3 7l18 10M3 17 21 7M9 5l3 3 3-3M9 19l3-3 3 3M3 10l4-1-1-4m15 9-4 1 1 4M3 14l4 1-1 4m15-9-4-1 1-4"/>',
custom:'<path d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="9"/>',
eye:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
eyeOff:'<path d="M3 3l18 18M2 12s4-6 10-6c2 0 4 .6 5.5 1.6M5 15.5A11 11 0 0 0 12 18c6 0 10-6 10-6a15 15 0 0 0-2-2.5"/><path d="M10 10a3 3 0 0 0 4 4"/>',
};
function get(key){return '<svg class="ui-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[key]||paths.custom)+'</svg>'}
return {get};
})();
