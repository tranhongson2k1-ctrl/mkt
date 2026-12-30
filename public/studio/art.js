const paths={
home:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
road:'M12 6q-4-3-10-2v15q5-1 10 2 5-3 10-2V4q-6-1-10 2v15',
note:'M6 3h13a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 3v18m3-13h5m-5 4h4',
files:'M3 6q0-2 2-2h5l2 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V6zm0 4h18',
time:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M12 6v6l4 2',
lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM7 10V7a5 5 0 1 1 10 0v3m-5 5v2',
cal:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4',
check:'m4 12 5 5L20 6',play:'M7 4 20 12 7 20Z',save:'M6 3h12v18l-6-4-6 4z',target:'M22 12a10 10 0 1 1-10-10m6 10a6 6 0 1 1-6-6m0 6 9-9m-1 1v4m0-4h-4',find:'M17 10a7 7 0 1 0-14 0 7 7 0 1 0 14 0m-2 5 6 6',up:'m6 9 6 6 6-6'}
const icon=(k,d=19)=>`<svg width="${d}" height="${d}" viewBox="0 0 24 24" fill="${k=='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const art=[
`<g transform="rotate(-10 100 60)"><circle cx="96" cy="65" r="48" fill="#379c7c"/><circle cx="103" cy="65" r="47" fill="#fff8d9"/><circle cx="103" cy="65" r="36" fill="#59c39a"/><circle cx="103" cy="65" r="24" fill="#fff9e0"/><circle cx="103" cy="65" r="12" fill="#ff9662"/><path d="M103 65 156 26" stroke-width="5"/><path d="m132 43 3-16 22-13-2 14 15 3-22 13Z" fill="#fba555"/></g>`,
`<g transform="rotate(-9 90 63)"><rect x="43" y="18" width="81" height="92" rx="6" fill="#72a1eb"/><rect x="49" y="14" width="81" height="92" rx="6" fill="#fffef6"/><path d="M61 30h47M61 39h22M61 94h54"/><path d="M64 83V64h10v19zm18 0V53h10v30zm18 0V45h10v38z" fill="#8eb8ff"/></g><path d="M135 77l28 23q3 8-8 10l-25-26" fill="#ffa360"/><circle cx="119" cy="64" r="30" fill="#94baff"/><circle cx="119" cy="64" r="23" fill="#e2f6ff" fill-opacity=".8"/><path d="M105 60q3-10 14-11" stroke="white" stroke-width="5"/>`,
`<path d="M40 76q-7-31 13-49t45-10q25 6 28 34l10 16-11 6v15q0 8-12 8H97v15H52V89Z" fill="#ffba73"/><path d="M104 16q-17 4-19 26t15 27l2 16 17-11 25-2q24-6 19-35t-59-21Z" fill="#fffbeb"/><path d="M122 59Q93 43 106 32q10-8 16 3 10-13 19-2t-19 26Z" fill="#ff7157"/><path d="M72 31q-18 7-20 25" stroke="#fff4d3" stroke-width="5"/>`,
`<path d="M34 98l49-66 21 34 17-16 47 48Z" fill="#83c7ab"/><path d="M67 55l16-23 15 24-15-6Z" fill="white"/><path d="M83 32V6l34 8-34 9" fill="#ff8950"/>`,
`<path d="m55 58 89-39v66L55 72Z" fill="#fff8e6"/><rect x="43" y="52" width="26" height="28" rx="6" fill="#fba66a"/><path d="m70 76 9 32h16l-9-30Z" fill="#75b2e4"/><path d="m155 44 14-10m-13 26 16 4"/>`,
`<g transform="rotate(-9 100 60)"><rect x="45" y="24" width="114" height="82" rx="11" fill="#f88b62"/><rect x="40" y="19" width="114" height="82" rx="11" fill="#fff7df"/><path d="M85 40v40l33-20Z" fill="#ff9866"/><path d="M54 88h84"/></g>`,
`<path d="M41 101V60h24v41zm40 0V43h24v58zm40 0V20h24v81z" fill="#72b7ef"/><path d="m30 52 44-24 30 1 30-19" stroke-width="5"/><circle cx="68" cy="81" r="28" fill="#ffc66d"/><path d="M73 66q-23 3-5 14t-6 15m6-33v38"/>`,
`<path d="M92 14a48 48 0 1 0 50 50H92Z" fill="#ffe886"/><path d="M103 10v43h43q-3-39-43-43Z" fill="#5eb99a"/><path d="m114 84 22-9 27 26-48 6Z" fill="#fc8652"/>`,
`<rect x="33" y="21" width="130" height="86" rx="10" fill="#fffdfa"/><path d="M33 41h130M43 31h1m10 0h1m10 0h1" stroke-width="4"/><circle cx="92" cy="69" r="22" fill="#96c7ed"/><path d="M109 86l26 21" stroke-width="9"/>`,
`<path d="M26 104q0-44 35-44t37 44m8 0q0-44 35-44t36 44" fill="#ffac80"/><circle cx="62" cy="47" r="21" fill="#ffdb9c"/><circle cx="140" cy="47" r="21" fill="#ffdb9c"/><path d="M58 111q0-50 42-50t42 50" fill="#66c6a4"/><circle cx="100" cy="39" r="26" fill="#fff7d9"/>`,
`<path d="M99 15v17M36 63h130" stroke-width="11"/><circle cx="99" cy="15" r="8" fill="#ff8851"/><rect x="47" y="29" width="106" height="74" rx="23" fill="#fffced"/><rect x="58" y="43" width="84" height="38" rx="16" fill="#13493c"/><path d="M80 57v9m38-9v9m-26 7q7 4 13 0" stroke="#c2f294" stroke-width="5"/>`,
`<rect x="52" y="17" width="94" height="94" rx="9" fill="#fffef5"/><rect x="79" y="10" width="40" height="15" rx="7" fill="#faa45e"/><path d="m66 47 5 5 10-12m-15 31 5 5 10-12m-15 28 5 5 10-12M90 47h38M90 71h38M90 92h38" stroke-width="4"/>`,
`<path d="M68 29H38q0 40 38 39m56-39h30q0 40-38 39" fill="#fff8da"/><path d="M94 68v27l-23 5v10h58v-10l-23-5V68" fill="#eea340"/><path d="M59 19h82q0 61-41 61T59 19Z" fill="#ffc964"/><path d="M85 44l10 11 18-22" stroke-width="5"/>`]
function illustration(i){return `<svg class="art" viewBox="0 0 200 120" fill="none" stroke="#183c38" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.6" aria-hidden="true"><ellipse cx="101" cy="108" rx="74" ry="6" fill="#162c2b" opacity=".09" stroke="none"/>${art[i]}<path d="M22 65h9m-4-5v10m143 6h9m-5-5v10" stroke-width="2"/><circle cx="37" cy="34" r="3" fill="#fff8de"/><circle cx="155" cy="19" r="3" fill="#fff8de"/></svg>`}
