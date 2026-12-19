{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY = 'abpfiff-arnstein-v1';
let S = {};
try { S = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { S = {}; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

async function sha(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
async function decrypt(pass, b64) {
  const raw = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  const salt = raw.slice(0, 16), iv = raw.slice(16, 28), ct = raw.slice(28);
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({name:'PBKDF2', salt, iterations:150000, hash:'SHA-256'}, base, {name:'AES-GCM', length:256}, false, ['decrypt']);
  return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM', iv}, key, ct));
}
const norm = c => c.toUpperCase().replace(/[\s–—]/g, '').replace(/[^A-Z0-9-]/g, '');

/* ---------- app install ---------- */
if ('serviceWorker' in navigator && location.protocol === 'https:' && !location.hostname.endsWith('claude.ai')) { navigator.serviceWorker.register('sw.js').catch(() => {}); }

/* ---------- gate ---------- */
async function unlock(code) {
  if (await sha(norm(code)) !== GATE) return false;
  S.code = norm(code); save(); $('#gate').hidden = true; $('#home').hidden = false; return true;
}
$('#gf').onsubmit = async e => { e.preventDefault(); $('#ge').textContent = ''; if (!(await unlock($('#gc').value))) $('#ge').textContent = 'Dieses Aktenzeichen ist nicht bekannt.'; };
if (S.code) unlock(S.code);

/* ---------- windows ---------- */
const win = $('#win'), wbody = $('#wbody'), wtabs = $('#wtabs'), wtitle = $('#wtitle'), sub = $('#sub');
let subFn = null;
function open(t) { wtitle.textContent = t; wtabs.innerHTML = ''; wbody.innerHTML = ''; sub.hidden = true; subFn = null; win.classList.add('on'); document.body.style.overflow = 'hidden'; }
$('#close').onclick = () => { win.classList.remove('on'); document.body.style.overflow = ''; document.querySelectorAll('audio').forEach(a => a.pause()); };
sub.onclick = () => subFn && subFn();
addEventListener('keydown', e => { if (e.key === 'Escape' && win.classList.contains('on')) $('#close').click(); });

/* ---------- Audio ---------- */
const AUDIO = [
 {f:'audio/mailbox_selina_0219.mp3', t:'Mailbox-Nachricht an Selina Schäffer', m:'Asservat A2/A11 · empfangen 25.10.2026, 02:19 Uhr · Dauer 0:51 (Anrufliste) · von Selina Schäffer übergeben',
  tr:'[Ansage] Sie haben eine neue Nachricht. Empfangen am fünfundzwanzigsten Oktober, um zwei Uhr neunzehn. [Piep]\n\nFlorian: Hey Seli. Ich bin\'s. … Ich weiß, es ist mitten in der Nacht. Und ich weiß, dass du grad nichts von mir hören willst. Wegen vorhin. Sorry.\nIch sitz noch im Vereinsheim, über der Kasse. Tobi ist schon hoch.\nIch wollt dir eigentlich nur sagen, worum\'s mir vorhin ging. Es geht nicht um uns. Ich hab bei der Arbeit was gefunden. Und ich glaub, ich weiß jetzt, wer –\n[Klopfen]\nMoment. Da klopft\'s hinten. … Wer kommt denn jetzt noch?\n[Tür]\n… Oh. … Mit dir hab ich jetzt nicht gerechnet.\n[leiser, abgewandt] Komm rein. Aber ich sag\'s dir gleich: Ich hab\'s schon ausgedruckt.\n[gedämpfte Frauenstimme, im Hintergrund] Leg auf.\n[Ende der Aufnahme]'},
 {f:'audio/sprachmemo_florian_2310.mp3', t:'Sprachmemo von Florian Brandt', m:'Asservat A2 · Diktier-App auf dem Handy des Opfers · aufgenommen 23.10.2026, 07:41 Uhr',
  tr:'Notiz für mich. Dreiundzwanzigster Oktober.\nVereinskonto SV Wern. Drei beleghafte Überweisungen. Zwölfter August, dritter September, dreiundzwanzigster September. Zusammen sechsunddreißigtausendfünfhundert Euro.\nEmpfänger: Sportbau Wernfeld. Kenn ich nicht. Die Ausschreibung für den Kunstrasen läuft doch noch bis November.\nUnterschrift soll Ludwig sein. Aber das L sieht komisch aus.\nZweitfreigabe: jedes Mal dasselbe Kürzel. Das kann eigentlich nicht sein.\nIch schreib ihr heute noch. Wenn sie\'s nicht erklären kann, geht\'s Montag an die Revision.'},
 {f:'audio/notruf_0753.mp3', t:'Notruf 110', m:'Mitschnitt Leitstelle · 25.10.2026, 07:53 Uhr · Anrufer: Tobias Wendel',
  tr:'Leitstelle: Polizei Notruf. Wo genau ist der Notfallort?\nWendel: Arnstein. Vereinsheim vom SV Wern, am Sportplatz. Der Florian, unser Kassier, der liegt hier im Büro. Der rührt sich nicht mehr.\nLeitstelle: Atmet er? Können Sie das prüfen?\nWendel: Nein. Nein, der ist ganz kalt. Da ist überall Blut. Oh Gott.\nLeitstelle: Bleiben Sie ruhig. Wie ist Ihr Name?\nWendel: Wendel. Tobias Wendel. Ich bin der Wirt, ich wohn oben drüber.\nLeitstelle: Herr Wendel, haben Sie heute Nacht etwas bemerkt?\nWendel: Heut Nacht hat\'s unten gepoltert. Ich hab auf meinen Funkwecker geschaut, das war zwei Uhr siebenundzwanzig. Ich hab gedacht, der Florian hat was umgeschmissen. Und jetzt, die Kasse ist weg. Die ganze Festkasse.\nLeitstelle: Fassen Sie nichts an und gehen Sie bitte vor die Tür. Eine Streife ist unterwegs.'}
];
function audio() {
  open('Tonaufnahmen');
  wbody.innerHTML = '<div class="wrap">' + AUDIO.map(a => `<div class="card"><h3>${esc(a.t)}</h3><p class="meta">${esc(a.m)}</p><audio controls preload="none" src="${a.f}"></audio><details><summary>Transkript anzeigen</summary><div class="tr">${esc(a.tr)}</div></details></div>`).join('') + '</div>';
  wbody.querySelectorAll('audio').forEach(a => a.addEventListener('play', () => wbody.querySelectorAll('audio').forEach(b => b !== a && b.pause())));
}

/* ---------- Tipps ---------- */
const HINTS = [
 ['Ich weiß nicht, wo ich anfangen soll', ['Lies die Vernehmungen: Wer hat ein Alibi, und womit wird es jeweils belegt?', 'Jedes Alibi steht und fällt mit einer Uhrzeit. Prüfe, von welchem Gerät oder Dokument die jeweilige Uhrzeit stammt.', 'Baue eine Zeitleiste mit allen Uhrzeiten aus allen Quellen: Belege, Alarmprotokoll, Chats, Anrufliste, Pixly, Tonaufnahmen.']],
 ['Wer hatte ein Motiv?', ['Florian war nicht nur Kassenwart. Was hat er bei der Bank entdeckt?', 'Das Freigabeprotokoll und das Telefonverzeichnis der Bank gehören zusammen.', 'Wem gehört die Sportbau Wernfeld GmbH? Suche im Firmenbuch und vergleiche den Namen mit der Festschrift.']],
 ['Die Uhrzeiten passen nicht zusammen', ['Vergleiche das Alarmprotokoll mit dem Einsatzbericht. Wann kam die Streife, und was zeigt die Anlage?', 'Was ist in dieser Nacht mit allen Uhren passiert? Wirf einen Blick auf den Tischkalender und den Gruppenchat.', 'In der Nacht zum 25.10. wurden die Uhren von 3 Uhr auf 2 Uhr zurückgestellt. Jede Uhrzeit zwischen 2:00 und 2:59 gab es zweimal.']],
 ['Das bestätigte Alibi', ['Zwei Belege stammen vom selben Geldautomaten. Was steht darauf außer der Uhrzeit?', 'Belegnummern werden pro Gerät fortlaufend vergeben.', 'Der Beleg mit der niedrigeren Nummer zeigt die spätere Uhrzeit. Aus welcher der beiden 2-Uhr-Stunden muss er also stammen?']],
 ['Wer stand an der Hintertür?', ['Hör dir die Mailbox-Nachricht genau an. Mit wem hat Florian „nicht gerechnet“, und was hatte er „ausgedruckt“?', 'Wer hat Florian an diesem Abend schon einmal unter vier Augen sprechen wollen?', 'Obduktion und Personenkarten: Wie groß war die Person, die zugeschlagen hat?']]
];
function hints() {
  open('Tipps');
  S.hints = S.hints || {};
  const used = Object.values(S.hints).reduce((a, b) => a + b, 0);
  wbody.innerHTML = `<div class="wrap"><div class="card"><p style="margin:0">Tipps sind freiwillig. Jede Stufe verrät mehr als die vorige. Bisher genutzt: <b id="hc">${used}</b></p></div>` +
    HINTS.map((h, i) => `<div class="card"><h3>${esc(h[0])}</h3><div class="hint"><div class="lv">${h[1].map((_, k) => `<button data-h="${i}" data-k="${k}" class="${(S.hints[i] || 0) > k ? 'on' : ''}">Stufe ${k + 1}</button>`).join('')}</div><div id="ht${i}"></div></div></div>`).join('') + '</div>';
  const draw = i => { const n = S.hints[i] || 0; $('#ht' + i).innerHTML = HINTS[i][1].slice(0, n).map((t, k) => `<div class="txt"><b>Stufe ${k + 1}:</b> ${esc(t)}</div>`).join(''); };
  HINTS.forEach((_, i) => draw(i));
  wbody.querySelectorAll('[data-h]').forEach(b => b.onclick = () => {
    const i = +b.dataset.h, k = +b.dataset.k;
    if ((S.hints[i] || 0) > k) return;
    if ((S.hints[i] || 0) < k) { b.textContent = 'Erst Stufe ' + k; setTimeout(() => b.textContent = 'Stufe ' + (k + 1), 1400); return; }
    S.hints[i] = k + 1; save(); b.classList.add('on'); draw(i);
    $('#hc').textContent = Object.values(S.hints).reduce((a, c) => a + c, 0);
  });
}

/* ---------- Notizen ---------- */
function notes() {
  open('Notizen');
  wbody.innerHTML = '<div class="wrap"><textarea class="notes" id="nt" aria-label="Notizen" placeholder="Zeitleiste, Verdächtige, offene Fragen …"></textarea></div>';
  const t = $('#nt'); t.value = S.notes || ''; t.oninput = () => { S.notes = t.value; save(); };
}

/* ---------- Lösung ---------- */
const Q = [
 ['taeter', 'Wer hat Florian Brandt getötet?', [['reuss', 'Katharina Reuß'], ['pinneker', 'Marcel Pinneker'], ['schaeffer', 'Selina Schäffer'], ['jugu', 'Andreas Jugu'], ['stephan', 'Ludwig Stephan'], ['wendel', 'Tobias Wendel'], ['okafor', 'Mira Okafor'], ['unbekannt', 'Ein unbekannter Räuber']]],
 ['motiv', 'Was war das Motiv?', [['veruntreuung', 'Eine Veruntreuung von Vereinsgeld vertuschen'], ['eifersucht', 'Eifersucht'], ['schulden', 'Schulden bei der Vereinskasse'], ['raub', 'Die Festkasse rauben'], ['vorsitz', 'Streit um den Vereinsvorsitz']]],
 ['zeit', 'Wann wurde Florian getötet?', [['0140', 'Gegen 01:40 Uhr'], ['sommer', 'Gegen 02:27 Uhr Sommerzeit, also vor der Zeitumstellung'], ['winter', 'Gegen 02:27 Uhr Winterzeit, also nach der Zeitumstellung'], ['0319', 'Gegen 03:19 Uhr']]],
 ['alibi', 'Warum hält das bestätigte Alibi der Täterin oder des Täters nicht?', [['keins', 'Es gab gar kein bestätigtes Alibi'], ['fremd', 'Jemand anderes hat mit der Karte Geld abgehoben'], ['faelschung', 'Der Beleg ist gefälscht'], ['zeitumstellung', 'Der Automatenbeleg stammt aus der ersten 2-Uhr-Stunde vor der Zeitumstellung'], ['strecke', 'Die Strecke ist schneller zu schaffen als angenommen']]],
 ['waffe', 'Womit wurde Florian erschlagen?', [['pokal', 'Mit dem Pokal „Kreismeister 1976“'], ['kassette', 'Mit der Geldkassette'], ['flasche', 'Mit einer Sektflasche'], ['werkzeug', 'Mit einem Werkzeug aus der Werkstatt']]]
];
function solve() {
  open('Lösung abgeben');
  if (S.solved) return showSol(S.solved);
  const used = Object.values(S.hints || {}).reduce((a, b) => a + b, 0);
  wbody.innerHTML = `<div class="wrap sol"><div class="card"><p style="margin-top:0">Sie erfahren nur, ob Ihre Lösung als Ganzes stimmt. Versuche bisher: <b id="att">${S.attempts || 0}</b> · genutzte Tipps: ${used}</p><form id="sf">` +
    Q.map(q => `<label for="q_${q[0]}">${esc(q[1])}</label><select id="q_${q[0]}"><option value="">Bitte wählen</option>${q[2].map(o => `<option value="${o[0]}">${esc(o[1])}</option>`).join('')}</select>`).join('') +
    `<button class="btn" style="width:100%;margin-top:18px">Lösung einreichen</button><div class="err" id="se"></div></form></div></div>`;
  $('#sf').onsubmit = async e => {
    e.preventDefault();
    const v = Q.map(q => $('#q_' + q[0]).value);
    if (v.includes('')) { $('#se').textContent = 'Bitte alle fünf Fragen beantworten.'; return; }
    $('#se').textContent = 'Die Staatsanwaltschaft prüft …';
    S.attempts = (S.attempts || 0) + 1; save(); $('#att').textContent = S.attempts;
    try { await decrypt(v.join('|'), ENC.loesung); S.solved = v.join('|'); save(); showSol(S.solved); }
    catch (err) { $('#se').textContent = 'Damit kommen Sie vor Gericht nicht durch. Mindestens eine Antwort stimmt nicht.'; }
  };
}
async function showSol(k) {
  const html = await decrypt(k, ENC.loesung);
  const used = Object.values(S.hints || {}).reduce((a, b) => a + b, 0);
  wbody.innerHTML = `<div class="wrap"><div class="card" id="solout">${html}<p class="meta">Gelöst nach ${S.attempts || 1} Versuch(en) mit ${used} Tipp(s).</p><button class="btn" id="rs">Fall zurücksetzen</button></div></div>`;
  $('#rs').onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { S = {}; save(); location.reload(); } else { b.dataset.sure = 1; b.textContent = 'Wirklich alles löschen? Nochmal tippen'; } };
}

/* ---------- Browser ---------- */
let hist = [];
const nurl = u => u.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/+$/, '');
function browser() {
  open('Browser');
  wtabs.innerHTML = `<div class="addr"><button class="ib" id="bb" aria-label="Zurück">←</button><form id="af"><input id="url" inputmode="url" autocapitalize="off" autocomplete="off" spellcheck="false" aria-label="Adresse" placeholder="Adresse eingeben"></form><button class="ib" id="bh" aria-label="Startseite">⌂</button></div>`;
  wbody.innerHTML = '<div id="page"></div>';
  $('#af').onsubmit = e => { e.preventDefault(); go($('#url').value); };
  $('#bb').onclick = () => { if (hist.length > 1) { hist.pop(); render(hist[hist.length - 1]); } };
  $('#bh').onclick = () => go('');
  if (!hist.length) hist.push('');
  render(hist[hist.length - 1]);
}
function go(u) { u = nurl(u); hist.push(u); render(u); wbody.scrollTop = 0; }
function render(u) {
  $('#url').value = u;
  const [path, query] = u.split('?'); const q = new URLSearchParams(query || '');
  let fn = SITES[path];
  if (!fn && path.startsWith('pixly.de/')) fn = pixly;
  if (!fn && path.startsWith('firmenbuch-franken.de')) fn = firmenbuch;
  $('#page').innerHTML = u === '' ? startPage() : fn ? fn(path, q) : `<div class="nf"><h3>Diese Website ist nicht erreichbar</h3><p>Die Adresse <b>${esc(u)}</b> konnte nicht gefunden werden.</p><p style="font-size:13px">DNS_PROBE_FINISHED_NXDOMAIN</p></div>`;
  $('#page').querySelectorAll('[data-go]').forEach(a => a.onclick = e => { e.preventDefault(); go(a.dataset.go); });
  const f = $('#fbf'); if (f) f.onsubmit = e => { e.preventDefault(); go('firmenbuch-franken.de/suche?q=' + encodeURIComponent($('#fbq').value)); };
}
function startPage() {
  return `<div class="start"><h3 style="font-size:20px;color:#333">Neuer Tab</h3><p style="color:#777">Geben Sie oben eine Adresse ein.</p></div>`;
}
const svNav = `<div class="flor">Wir trauern um unseren Kassenwart Florian Brandt (1994–2026).</div><nav><b>SV Wern 1926</b><a href="#" data-go="svwern1926.de">Start</a><a href="#" data-go="svwern1926.de/verein">Verein</a><a href="#" data-go="svwern1926.de/kunstrasen">Kunstrasen</a><a href="#" data-go="svwern1926.de/wernstueble">Wernstüble</a></nav>`;
const blNav = `<nav><b>Ballettschule Spitzenschuh</b><a href="#" data-go="ballettschule-spitzenschuh.de">Start</a><a href="#" data-go="ballettschule-spitzenschuh.de/team">Team</a><a href="#" data-go="ballettschule-spitzenschuh.de/news">News</a></nav>`;
const wbNav = `<nav><b>Werntal-Bank eG</b><a href="#" data-go="werntal-bank.de">Start</a><a href="#" data-go="werntal-bank.de/arnstein">Filiale Arnstein</a><a href="#" data-go="werntal-bank.de/service">Service</a></nav>`;
function pic(c1, c2, n, seed) {
  let s = ''; for (let i = 0; i < n; i++) { const x = 40 + i * (220 / Math.max(n, 1)) + (seed * 11 % 18); const h = 80 + ((i * 7 + seed) % 4) * 9;
    s += `<g fill="rgba(15,12,20,.78)"><circle cx="${x}" cy="${130 - h - 15}" r="14"/><path d="M${x - 24} 130 Q${x - 22} ${130 - h} ${x} ${130 - h} Q${x + 22} ${130 - h} ${x + 24} 130Z"/></g>`; }
  return `<div class="pimg" style="background:linear-gradient(160deg,${c1},${c2})"><svg viewBox="0 0 300 130" preserveAspectRatio="none" style="position:absolute;bottom:0;width:100%;height:160px">${s}</svg></div>`;
}
const SITES = {
 'svwern1926.de': () => `<div class="sv">${svNav}<div class="in"><h1 style="font:800 40px/1.05 'Barlow Condensed';margin:0 0 8px">100 Jahre SV Wern</h1><p>Fußball an der Wern seit 1926: drei Herren-, eine Damen- und sieben Jugendmannschaften.</p><h3>Aktuelles</h3><p><b>26.10.2026</b>: Der Verein ist fassungslos über den Tod unseres Kassenwarts Florian Brandt. Alle Spiele am Wochenende sind abgesagt. Die Jahreshauptversammlung wird verschoben.</p><p><b>25.10.2026</b>: Danke an über 600 Gäste beim Festabend! Ein besonderer Moment war die Ehrung unserer Damen-Kreismeisterinnen von 1999.</p><p><b>15.07.2026</b>: Kunstrasen: Der Landkreis gibt 38.000 € Zuschuss. <a href="#" data-go="svwern1926.de/kunstrasen">Mehr</a></p></div></div>`,
 'svwern1926.de/verein': () => `<div class="sv">${svNav}<div class="in"><h2>Vorstand</h2><p>1. Vorsitzender: Ludwig Stephan<br>2. Vorsitzende: Sandra Hofmann<br>Kassenwart: Florian Brandt †<br>Schriftführer: Jonas Fella<br>Spielertrainer 1. Mannschaft: Andreas Jugu</p><h2>Unsere Partner</h2><p>Werntal-Bank eG (Hauptsponsor) · Getränke Wendel · Schreinerei Stephan · <a href=\"#\" data-go=\"ballettschule-spitzenschuh.de\">Ballettschule Spitzenschuh</a></p><p>Pixly: <a href="#" data-go="pixly.de/svwern1926">pixly.de/svwern1926</a></p></div></div>`,
 'svwern1926.de/kunstrasen': () => `<div class="sv">${svNav}<div class="in"><h2>Projekt Kunstrasen</h2><p>Unser alter Hartplatz hinter dem Vereinsheim wird ein Kunstrasenplatz.</p><p><b>Stand Oktober 2026:</b> Der Zuschuss des Landkreises (38.000 €) ist seit Juli auf dem Vereinskonto. Die öffentliche Ausschreibung läuft vom 15.09. bis 15.11.2026. Die Vergabe beschließt der Vorstand Ende November. <b>Bis zur Vergabe wurden keine Aufträge erteilt.</b></p><p>Bewerbungen bisher: 4 Fachfirmen aus Würzburg, Schweinfurt und Bamberg.</p></div></div>`,
 'svwern1926.de/wernstueble': () => `<div class="sv">${svNav}<div class="in"><h2>Vereinsheim „Wernstüble“</h2><p>Unser Vereinsheim am Sportgelände wurde 2014 neu gebaut. Wirt ist seit 2016 Tobias Wendel, der über dem Gastraum wohnt.</p><p>Öffnungszeiten: Fr ab 17 Uhr, Sa/So ab 11 Uhr und bei allen Heimspielen. Der hintere Parkplatz ist nachts unbeleuchtet. Bitte nehmt Rücksicht auf die Anwohner!</p></div></div>`,
 'ballettschule-spitzenschuh.de': () => `<div class="bl">${blNav}<div class="in"><h1 style="font-weight:400;font-style:italic">Tanzen lernen in Arnstein</h1><p>Klassisches Ballett für Kinder ab 4 Jahren, Jugendliche und Erwachsene.</p><p>Pixly: <a href="#" data-go="pixly.de/ballett.spitzenschuh">pixly.de/ballett.spitzenschuh</a></p></div></div>`,
 'ballettschule-spitzenschuh.de/team': () => `<div class="bl">${blNav}<div class="in"><h2>Unser Team</h2><p><b>Selina Schäffer</b>: Kindergruppen. Lehramtsstudentin Sport, tanzt seit ihrem 5. Lebensjahr. <a href="#" data-go="pixly.de/selina.schaeffer">@selina.schaeffer</a></p><p><b>Mira Okafor</b>: Assistenz und Kostüme. Pharmaziestudentin. <a href="#" data-go="pixly.de/mira.okafor">@mira.okafor</a></p></div></div>`,
 'ballettschule-spitzenschuh.de/news': () => `<div class="bl">${blNav}<div class="in"><h2>News</h2><p><b>25.10.2026</b>: Unsere zwölf Kleinen haben beim 100. Geburtstag des SV Wern „Der Ball tanzt“ getanzt: Ballerinas mit Fußball! Danke an Lea, Emma, Mia, Sophie, Hanna, Lina, Ella, Marie, Clara, Leni, Paula und Ida. Und danke an den SV Wern für 300 € für neue Spitzenschuhe.</p></div></div>`,
 'werntal-bank.de': () => `<div class="wb">${wbNav}<div class="in"><h1 style="font:800 38px/1.05 'Barlow Condensed'">Ihre Bank im Werntal</h1><p>Genossenschaftlich, regional, persönlich. Filialen in Arnstein, Werneck und Gemünden.</p><p style="background:#f1f1f1;padding:10px;border-radius:8px">Wir trauern um unseren Kollegen Florian Brandt.</p></div></div>`,
 'werntal-bank.de/arnstein': () => `<div class="wb">${wbNav}<div class="in"><h2>Filiale Arnstein, Marktplatz</h2><p>Mo–Fr 8:30–12:30, Di/Do 14:00–17:30<br>Geldautomat 0312 im Foyer: täglich 0–24 Uhr. Er ist der einzige Geldautomat der Werntal-Bank in der Innenstadt.</p><h3>Ihr Team</h3><p>Katharina Reuß, Filialleitung<br>Birgit Schneider und Tamara Kolb, Service<br>Jens Hümmer, Baufinanzierung (dienstags)</p></div></div>`,
 'werntal-bank.de/service': () => `<div class="wb">${wbNav}<div class="in"><h2>Häufige Fragen</h2><p><b>Welche Uhrzeit steht auf meinem Automatenbeleg?</b><br>Unsere Geldautomaten drucken immer die aktuell gültige Ortszeit. Die Umstellung zwischen Sommer- und Winterzeit erfolgt automatisch.</p><p><b>Was bedeutet die Beleg-Nummer?</b><br>Jeder Geldautomat vergibt fortlaufende Belegnummern. Mit Nummer, Gerät und Datum können wir jede Transaktion eindeutig zuordnen.</p><p><b>Wie lange werden Automatenjournale aufbewahrt?</b><br>Zehn Jahre, revisionssicher in der Zentrale.</p></div></div>`,
 'sportbau-wernfeld.de': null,
 'nova-direktbank.de': () => `<div class="gen"><h1>Nova Direktbank</h1><p>Ihr Konto in 5 Minuten, 100 % online.</p><p style="color:#777">Auskünfte zu Kontoinhabern erteilen wir ausschließlich auf richterlichen Beschluss.</p></div>`,
 'pixly.de': () => `<div class="px"><div class="top">pixly</div><div style="padding:16px">Profile erreichen Sie direkt über pixly.de/benutzername.</div></div>`
};
delete SITES['sportbau-wernfeld.de'];
const PX = {
 'mira.okafor': {n:'Mira Okafor', b:'Pharmazie 💊 · Ballett 🩰 · Arnstein/Würzburg', av:'#e07a3a,#5a1f10', p:[
   ['25.10.2026 · 02:24', 'Heute gibt\'s 2 Uhr zweimal 🙃 also Film Nr. 2 mit <a href="#" data-go="pixly.de/selina.schaeffer">@selina.schaeffer</a> 🍿', '#3a2a5a', '#120a1f', 2],
   ['25.10.2026 · 01:22', 'Gute Nacht, Nepomuk 🌙 #wernbrücke #heimweg', '#1d2f4a', '#05080f', 2],
   ['24.10.2026 · 19:31', 'Unsere Mini-Ballerinas beim 100. vom SV Wern 🩰⚽ So stolz!', '#e9b44c', '#7a3b12', 6]]},
 'selina.schaeffer': {n:'Selina Schäffer', b:'Lehramt Sport 🏃‍♀️ · Ballettlehrerin · Arnstein', av:'#c2577a,#4a1426', p:[
   ['24.10.2026 · 23:47', 'Manche Menschen lernen\'s nie.', '#555', '#111', 1],
   ['24.10.2026 · 19:40', '„Der Ball tanzt“, ihr wart großartig ❤️', '#e9b44c', '#7a3b12', 5]]},
 'ballett.spitzenschuh': {n:'Ballettschule Spitzenschuh', b:'Klassisches Ballett in Arnstein', av:'#f4d6e0,#c2577a', p:[
   ['24.10.2026 · 20:05', 'Ballett trifft Fußball! Danke SV Wern für die tolle Bühne 🩰⚽', '#2f7a4a', '#0e2a1a', 6]]},
 'svwern1926': {n:'SV Wern 1926 Arnstein', b:'⚽ Seit 1926 an der Wern', av:'#0e4d2c,#f2c14e', p:[
   ['24.10.2026 · 20:24', 'Die Meisterinnen von 1999 sind wieder vereint! 🏆 Danke für alles, Mädels.', '#0e4d2c', '#06180e', 8],
   ['24.10.2026 · 19:20', 'Ballett auf dem Rasen: Spitzenschuh rockt den Festabend!', '#2f7a4a', '#0e2a1a', 5]]},
 'kati.reuss': {priv:1, n:'Kati Reuß'},
 'marcel.pinneker': {n:'Marcel Pinneker', b:'⚽ #9 SV Wern · WInf @ THWS', av:'#1f3b5c,#5b8fc7', p:[
   ['25.10.2026 · 02:20', 'Ab nach Würzburg 🚕 Was ein Abend. 100 Jahre!', '#222', '#000', 1]]},
};
function pixly(path) {
  const id = path.split('/')[1], u = PX[id];
  if (!u) return `<div class="px"><div class="top">pixly</div><div style="padding:30px 16px;text-align:center">Dieses Profil existiert nicht.</div></div>`;
  if (u.priv) return `<div class="px"><div class="top">pixly</div><div class="prof"><div class="av" style="background:#ccc"></div><div><b>${u.n}</b><br><small>@${id}</small></div></div><div style="padding:30px 16px;text-align:center">🔒 Dieses Profil ist privat.</div></div>`;
  return `<div class="px"><div class="top">pixly</div><div class="prof"><div class="av" style="background:linear-gradient(135deg,${u.av})"></div><div><b>${u.n}</b><br><small>@${id}</small><br>${u.b}</div></div>${u.p.map((p, i) => `<div class="post">${pic(p[2], p[3], p[4], i + 3)}<div class="meta2">${p[1]}<br><small>${p[0]}</small></div></div>`).join('')}</div>`;
}
const FIRMS = [
 {k:['sportbau wernfeld', 'sportbau', 'wernfeld', 'albers'], h:`<b>Sportbau Wernfeld GmbH</b><dl><dt>Register</dt><dd>Amtsgericht Würzburg, HRB 17 392 (fiktiv)</dd><dt>Sitz</dt><dd>Gemünden a. Main, OT Wernfeld</dd><dt>Eingetragen</dt><dd>18.05.2026</dd><dt>Gegenstand</dt><dd>Planung und Errichtung von Sportanlagen, insbesondere Kunstrasenplätzen</dd><dt>Stammkapital</dt><dd>25.000,00 €</dd><dt>Geschäftsführerin</dt><dd>Katharina Albers, geb. 1982, Arnstein</dd><dt>Mitarbeiter</dt><dd>keine Angabe</dd><dt>Website</dt><dd>keine</dd></dl>`},
 {k:['werntal', 'werntal-bank', 'werntal bank'], h:`<b>Werntal-Bank eG</b><dl><dt>Register</dt><dd>Genossenschaftsregister Würzburg (fiktiv)</dd><dt>Sitz</dt><dd>Werneck</dd><dt>Vorstand</dt><dd>Dr. Bernd Ziegler, Silke Fuchs</dd></dl>`},
 {k:['stephan', 'schreinerei'], h:`<b>Schreinerei Stephan e.K.</b><dl><dt>Sitz</dt><dd>Arnstein</dd><dt>Inhaber</dt><dd>Ludwig Stephan, Schreinermeister</dd><dt>Eingetragen</dt><dd>1991</dd></dl>`},
 {k:['jugu', 'werkstatt', 'kfz'], h:`<b>Kfz-Service Jugu</b><dl><dt>Sitz</dt><dd>Arnstein</dd><dt>Inhaber</dt><dd>Andreas Jugu</dd><dt>Hinweis</dt><dd>Einzelunternehmen, nicht im Handelsregister eingetragen (Gewerbeanmeldung 2023)</dd></dl>`},
 {k:['wendel', 'getränke'], h:`<b>Getränke Wendel e.K.</b><dl><dt>Sitz</dt><dd>Arnstein</dd><dt>Inhaber</dt><dd>Tobias Wendel</dd></dl>`},
 {k:['main-terra', 'nova'], h:`Keine Treffer im Bezirk.`},
];
function firmenbuch(path, q) {
  const term = (q.get('q') || '').toLowerCase().trim();
  let res = '';
  if (path.endsWith('/suche')) {
    const hits = term.length < 3 ? [] : FIRMS.filter(f => f.k.some(k => term.includes(k) || k.includes(term)));
    res = term.includes('sv wern') || term.includes('verein') ? '<div class="res">Vereine sind im Vereinsregister eingetragen und hier nicht durchsuchbar.</div>' :
      hits.length ? hits.map(h => `<div class="res">${h.h}</div>`).join('') : `<div class="res">Keine Treffer für „${esc(q.get('q') || '')}“.</div>`;
  }
  return `<div class="fb"><nav>Firmenbuch Franken · Handelsregister-Auskunft (fiktiv)</nav><div class="in"><p>Suche nach Firmenname, Ort oder vertretungsberechtigten Personen.</p><form id="fbf"><input id="fbq" value="${esc(q.get('q') || '')}" placeholder="Suchbegriff" aria-label="Suchbegriff"></form>${res}</div></div>`;
}

/* ---------- home ---------- */
const ICON = {
 audio:'<svg viewBox="0 0 24 24"><path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/></svg>',
 web:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
 hint:'<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/></svg>',
 note:'<svg viewBox="0 0 24 24"><path d="M5 3h10l4 4v14H5z"/><path d="M8 11h8M8 15h8"/></svg>',
 sol:'<svg viewBox="0 0 24 24"><path d="M12 3 4 7v5c0 5 3.5 8 8 9 4.5-1 8-4 8-9V7z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>'
};
const APPS = [['audio', 'Tonaufnahmen', '3 gesicherte Aufnahmen', audio], ['web', 'Browser', 'Gesicherte Webseiten', browser], ['note', 'Notizen', 'Ihr Notizblock', notes], ['hint', 'Tipps', 'Freiwillig, in 3 Stufen', hints], ['sol', 'Lösung', 'Fall abschließen', solve]];
$('#apps').innerHTML = APPS.map((a, i) => `<button class="app" data-a="${i}">${ICON[a[0]]}<b>${a[1]}</b><span>${a[2]}</span></button>`).join('');
document.querySelectorAll('[data-a]').forEach(b => b.onclick = () => APPS[+b.dataset.a][3]());
}
