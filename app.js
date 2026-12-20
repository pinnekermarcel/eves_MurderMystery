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
if ('serviceWorker' in navigator && location.protocol === 'https:' && !location.hostname.endsWith('claude.ai')) {
  navigator.serviceWorker.register('sw.js').then(r => r.update()).catch(() => {});
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded) { reloaded = true; location.reload(); } });
}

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
 {f:'audio/mailbox_selina_0219.mp3', t:'Mailbox-Nachricht an Selina Schäffer', m:'Fall Brandt · empfangen 25.10.2026, 02:19 Uhr · von Selina Schäffer übergeben',
  tr:'[Ansage] Sie haben eine neue Nachricht. Empfangen am fünfundzwanzigsten Oktober, um zwei Uhr neunzehn. [Piep]\n\nFlorian: Hey Seli. Ich bin\'s. … Ich hab deine Nachrichten erst jetzt gesehen. Sorry. Ich saß die ganze Zeit über der Kasse.\nWegen vorhin. Es geht nicht um uns. Ich hab bei der Arbeit was gefunden. Und ich glaub, ich weiß jetzt, wer –\n[Klopfen]\nMoment, da klopft\'s hinten. … Seli? Bist du das?\n[Tür]\n… Oh. … Mit dir hab ich jetzt nicht gerechnet.\n[leiser, abgewandt] Komm rein. Aber ich sag\'s dir gleich: Ich hab\'s schon ausgedruckt.\n[leise, im Hintergrund] Leg auf.\n[Ende der Aufnahme]'},
 {f:'audio/sprachmemo_florian_2310.mp3', t:'Sprachmemo von Florian Brandt', m:'Fall Brandt · Diktier-App · aufgenommen 23.10.2026, 07:41 Uhr',
  tr:'Notiz für mich. Dreiundzwanzigster Oktober.\nVereinskonto SV Wern. Drei beleghafte Überweisungen. Zwölfter August, dritter September, dreiundzwanzigster September. Zusammen sechsunddreißigtausendfünfhundert Euro.\nEmpfänger: Sportbau Wernfeld. Kenn ich nicht. Die Ausschreibung für den Kunstrasen läuft doch noch bis November.\nUnterschrift soll Ludwig sein. Aber das L sieht komisch aus.\nZweitfreigabe: jedes Mal dasselbe Kürzel. Das kann eigentlich nicht sein.\nIch schreib ihr heute noch. Wenn sie\'s nicht erklären kann, geht\'s Montag an die Revision.'},
 {f:'audio/notruf_0753.mp3', t:'Notruf 110', m:'Fall Brandt · Mitschnitt Leitstelle · 25.10.2026, 07:53 Uhr',
  tr:'Leitstelle: Polizei Notruf. Wo genau ist der Notfallort?\nWendel: Arnstein. Vereinsheim vom SV Wern, am Sportplatz. Der Florian, unser Kassier, der liegt hier im Büro. Der rührt sich nicht mehr.\nLeitstelle: Atmet er? Können Sie das prüfen?\nWendel: Nein. Nein, der ist ganz kalt. Da ist überall Blut. Oh Gott.\nLeitstelle: Bleiben Sie ruhig. Wie ist Ihr Name?\nWendel: Wendel. Tobias Wendel. Ich bin der Wirt, ich wohn oben drüber.\nLeitstelle: Herr Wendel, haben Sie heute Nacht etwas bemerkt?\nWendel: Heut Nacht hat\'s unten gepoltert. Ich hab auf meinen Funkwecker geschaut, das war zwei Uhr siebenundzwanzig. Ich hab gedacht, der Florian hat was umgeschmissen. Und jetzt, die Kasse ist weg. Die ganze Festkasse.\nLeitstelle: Fassen Sie nichts an und gehen Sie bitte vor die Tür. Eine Streife ist unterwegs.'},
 {f:'audio/mailbox_sandra_3110.mp3', t:'Mailbox-Nachricht an Sandra Hofmann', m:'Fall Stephan · Asservat B7 · empfangen 31.10.2026, 20:41 Uhr',
  tr:'[Ansage] Sie haben eine neue Nachricht. Empfangen am einunddreißigsten Oktober, um zwanzig Uhr einundvierzig. [Piep]\n\nLudwig: Sandra, Ludwig hier.\nIch hab heut Nachmittag rausgefunden, wer hinter dieser Sportbau-Firma steckt. Der Name kommt mir bekannt vor, ich komm bloß nicht drauf, woher.\nEr hat gesagt, er kommt heut Abend in die Werkstatt und erklärt mir alles. Ich bin gespannt.\nUnd morgen gehen wir zwei zur Polizei. Ruf mich an, wenn du das hörst.\n[Ende]'}
];
function audio() {
  open('Tonaufnahmen');
  wbody.innerHTML = '<div class="wrap">' + AUDIO.map(a => `<div class="card"><h3>${esc(a.t)}</h3><p class="meta">${esc(a.m)}</p><audio controls preload="none" src="${a.f}"></audio><details><summary>Transkript anzeigen</summary><div class="tr">${esc(a.tr)}</div></details></div>`).join('') + '</div>';
  wbody.querySelectorAll('audio').forEach(a => a.addEventListener('play', () => wbody.querySelectorAll('audio').forEach(b => b !== a && b.pause())));
}

/* ---------- Tipps ---------- */
const HINTS = [
 ['Wo fange ich an?', ['Es gibt zwei Todesfälle. Behandle sie zuerst getrennt, und prüfe danach, was sie verbindet.', 'Jedes Alibi hängt an einer Uhrzeit. Von welchem Gerät stammt sie, und wie zuverlässig ist es?', 'Baue für die Festnacht eine Zeitleiste mit allen Uhrzeiten aus Belegen, Alarmprotokoll, Chats, Anrufliste, Pixly und Tonaufnahmen.']],
 ['Die Uhrzeiten passen nicht', ['Vergleiche das Alarmprotokoll mit dem Einsatzbericht. Wann kam die Streife, und was zeigt die Anlage?', 'Was ist in dieser Nacht mit allen Uhren passiert? Schau auf den Tischkalender und in den Gruppenchat.', 'Um 3 Uhr wurden die Uhren auf 2 Uhr zurückgestellt. Jede Uhrzeit zwischen 2:00 und 2:59 gab es zweimal.']],
 ['Das bestätigte Alibi', ['Zwei Belege stammen vom selben Geldautomaten. Was steht darauf außer der Uhrzeit?', 'Belegnummern werden fortlaufend vergeben. Das steht auf der Website der Bank.', 'Der Beleg mit der niedrigeren Nummer zeigt die spätere Uhrzeit. Aus welcher 2-Uhr-Stunde muss er stammen?']],
 ['Die Frau am Zaun', ['Wer hat in dieser Nacht über den eigenen Verbleib nicht die Wahrheit gesagt? Vergleiche Aussagen und Chats.', 'Wann genau hat Tobias die Frau gesehen, und wann hat Florian an der Tür „nicht gerechnet“?', 'Miras Pixly-Beitrag verrät, wo Selina zur Tatzeit war.']],
 ['Die Tatwaffe', ['Lies die Obduktion von Florian sehr genau.', 'Ein rechter Winkel und ein sechseckiger Sockel passen nicht zusammen.', 'Was fehlte am Tatort, und wo tauchte es wieder auf?']],
 ['Ludwigs Geständnis', ['Steht im Geständnis etwas, das der wahre Täter von Fall 1 nie schreiben würde?', 'Woher kannte die Öffentlichkeit die angebliche Tatwaffe?', 'Ludwig sagt in der Mailbox „er“. Und wer verbirgt sich hinter „D.A.“?']],
 ['Wer ist Albers?', ['Den Namen Albers gibt es in den Unterlagen mehr als einmal.', 'Lies die Festschrift: Wer trug 1999 die Nummer 7, und was macht sie heute?', 'Ein Mädchenname verbindet zwei Personen, die nirgends als verwandt bezeichnet werden.']]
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
const PERS = [['reuss', 'Katharina Reuß'], ['albers', 'Dennis Albers'], ['hofmann', 'Sandra Hofmann'], ['pinneker', 'Marcel Pinneker'], ['schaeffer', 'Selina Schäffer'], ['jugu', 'Andreas Jugu'], ['stephan', 'Ludwig Stephan'], ['wendel', 'Tobias Wendel'], ['okafor', 'Mira Okafor'], ['brandt', 'Florian Brandt']];
const WAFFEN = [['pokal', 'Pokal „Kreismeister 1976“'], ['kassette', 'Geldkassette'], ['flasche', 'Sektflasche aus dem Festzelt'], ['brett', 'Regalbrett aus dem Büro']];
const Q = [
 ['q1', 'Wer hat Florian Brandt erschlagen?', PERS],
 ['q2', 'Wer war in der Festnacht an Florians Hintertür, verschweigt es aber?', PERS],
 ['q3', 'Wer hat die Überweisungen an die Sportbau Wernfeld freigegeben?', PERS],
 ['q4', 'Wer hat Ludwig Stephan getötet?', PERS],
 ['q5', 'Womit wurde Florian Brandt erschlagen?', WAFFEN],
 ['q6', 'Wie viele Minuten lagen tatsächlich zwischen der Abhebung auf Beleg A6 und dem Poltern, das Tobias Wendel hörte?', 'num']
];
function solve() {
  open('Lösung abgeben');
  if (S.solved) { showSol(S.solved); return; }
  const used = Object.values(S.hints || {}).reduce((a, b) => a + b, 0);
  wbody.innerHTML = `<div class="wrap sol"><div class="card"><p style="margin-top:0">Sie erfahren nur, ob Ihre Lösung als Ganzes stimmt. Versuche bisher: <b id="att">${S.attempts || 0}</b> · genutzte Tipps: ${used}</p><form id="sf">` +
    Q.map(q => `<label for="q_${q[0]}">${esc(q[1])}</label>` + (q[2] === 'num' ? `<input id="q_${q[0]}" class="numin" inputmode="numeric" autocomplete="off" placeholder="Minuten">` : `<select id="q_${q[0]}"><option value="">Bitte wählen</option>${q[2].map(o => `<option value="${o[0]}">${esc(o[1])}</option>`).join('')}</select>`)).join('') +
    `<button class="btn" style="width:100%;margin-top:18px">Lösung einreichen</button><div class="err" id="se"></div></form></div></div>`;
  $('#sf').onsubmit = async e => {
    e.preventDefault();
    const v = Q.map(q => q[2] === 'num' ? (($('#q_' + q[0]).value.match(/\d+/) || [''])[0].replace(/^0+(?=\d)/, '')) : $('#q_' + q[0]).value);
    if (v.includes('')) { $('#se').textContent = 'Bitte alle Fragen beantworten.'; return; }
    $('#se').textContent = 'Die Staatsanwaltschaft prüft …';
    S.attempts = (S.attempts || 0) + 1; save(); $('#att').textContent = S.attempts;
    try { await decrypt(v.join('|'), ENC.loesung); S.solved = v.join('|'); save(); showSol(S.solved); }
    catch (err) { $('#se').textContent = 'Damit kommen Sie vor Gericht nicht durch. Mindestens eine Antwort stimmt nicht.'; }
  };
}
async function showSol(k) {
  let html;
  try { html = await decrypt(k, ENC.loesung); }
  catch (e) { delete S.solved; save(); return solve(); }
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
  if (!fn && path.startsWith('werntal-bote.de/artikel/') && ART[path.split('/').pop()]) fn = article;
  $('#page').innerHTML = u === '' ? startPage() : fn ? fn(path, q) : `<div class="nf"><h3>Diese Website ist nicht erreichbar</h3><p>Die Adresse <b>${esc(u)}</b> konnte nicht gefunden werden.</p><p style="font-size:13px">DNS_PROBE_FINISHED_NXDOMAIN</p></div>`;
  $('#page').querySelectorAll('[data-go]').forEach(a => a.onclick = e => { e.preventDefault(); go(a.dataset.go); });
  const f = $('#fbf'); if (f) f.onsubmit = e => { e.preventDefault(); go('firmenbuch-franken.de/suche?q=' + encodeURIComponent($('#fbq').value)); };
}
function startPage() {
  return `<div class="start"><h3 style="font-size:20px;color:#333">Neuer Tab</h3><p style="color:#777">Geben Sie oben eine Adresse ein.</p></div>`;
}
const IM = (n, alt, cls = 'hero') => `<img class="${cls}" src="img/${n}.svg" alt="${esc(alt)}">`;
const av = (n, name, sub) => `<div class="pp">${IM('p_' + n, name, 'face')}<div><b>${name}</b><br><small>${sub}</small></div></div>`;
const svNav = `<div class="flor">Wir trauern um Florian Brandt (1994–2026) und Ludwig Stephan (1965–2026).</div><nav><b data-go="svwern1926.de">SV Wern 1926</b><a href="#" data-go="svwern1926.de/mannschaften">Mannschaften</a><a href="#" data-go="svwern1926.de/spielplan">Spielplan</a><a href="#" data-go="svwern1926.de/verein">Verein</a><a href="#" data-go="svwern1926.de/galerie">Galerie</a><a href="#" data-go="svwern1926.de/kunstrasen">Kunstrasen</a><a href="#" data-go="svwern1926.de/wernstueble">Wernstüble</a></nav>`;
const svFoot = `<footer class="ft">SV Wern 1926 Arnstein e.V. · Sportgelände an der Wern · <a href="#" data-go="pixly.de/svwern1926">Pixly</a> · Hauptsponsor <a href="#" data-go="werntal-bank.de">Werntal-Bank</a></footer>`;
const blNav = `<nav><b data-go="ballettschule-spitzenschuh.de">Spitzenschuh</b><a href="#" data-go="ballettschule-spitzenschuh.de/kurse">Kurse</a><a href="#" data-go="ballettschule-spitzenschuh.de/team">Team</a><a href="#" data-go="ballettschule-spitzenschuh.de/news">News</a></nav>`;
const wbNav = `<nav><b data-go="werntal-bank.de">Werntal-Bank eG</b><a href="#" data-go="werntal-bank.de/privatkunden">Privatkunden</a><a href="#" data-go="werntal-bank.de/arnstein">Filiale Arnstein</a><a href="#" data-go="werntal-bank.de/service">Service</a><a href="#" data-go="werntal-bank.de/karriere">Karriere</a><a href="#" data-go="werntal-bank.de/presse">Presse</a></nav>`;
const wbFoot = `<footer class="ft">Werntal-Bank eG · Sitz Werneck · Filialen Arnstein, Werneck, Gemünden (fiktiv)</footer>`;
const nbNav = `<nav><b data-go="werntal-bote.de">Werntal-Bote</b><a href="#" data-go="werntal-bote.de">Lokales</a><a href="#" data-go="werntal-bote.de/sport">Sport</a><a href="#" data-go="werntal-bote.de/polizei">Polizei</a></nav>`;
const ART = {
 'vorsitzender-tot': ['02.11.2026', 'Polizei', 'Vorsitzender des SV Wern tot aufgefunden', 's_werkstatt', 'Eine Woche nach dem Tod des Kassenwarts ist Ludwig Stephan (61) tot in seiner Schreinerei gefunden worden. Die Polizei geht nicht von Fremdverschulden aus. Neben ihm lag ein Schreiben, in dem er die Tat an Florian Brandt gestanden haben soll.'],
 'toter-im-vereinsheim': ['26.10.2026', 'Polizei', 'Toter im Vereinsheim: Kripo ermittelt', 's_sv_day', 'Am Sonntagmorgen ist im Vereinsheim des SV Wern der 32-jährige Kassenwart tot aufgefunden worden. Die Kasse des Festabends fehlt. Nach Informationen des Werntal-Boten soll ein Pokal aus der Vereinsvitrine als Tatwaffe gedient haben.'],
 'einbruchserie': ['02.10.2026', 'Polizei', 'Festkassen im Visier: Einbrüche in Sportheime', 's_parkplatz', 'Seit August sind im Landkreis drei Vereinsheime heimgesucht worden, zuletzt in Thüngen. Die Täter kamen nachts nach Festen und hatten es auf Bargeld abgesehen. Die Polizei rät, Einnahmen nicht über Nacht im Vereinsheim zu lassen.'],
 'festabend': ['25.10.2026', 'Sport', '100 Jahre SV Wern: 600 Gäste feiern', 's_sv_fest', 'Mit Ballett, Live-Musik und Ehrungen hat der SV Wern seinen 100. Geburtstag gefeiert. Höhepunkt war die Ehrung der Damen-Kreismeisterinnen von 1999. Die Party ging bis tief in die Nacht, die ja eine Stunde länger dauerte.'],
 'kunstrasen': ['17.07.2026', 'Sport', '38.000 € für den Kunstrasen', 's_kunstrasen', 'Der Landkreis fördert den neuen Kunstrasenplatz des SV Wern. Vorsitzender Ludwig Stephan dankte auch der Werntal-Bank, die das Projekt begleitet.'],
 'wernradweg': ['20.10.2026', 'Lokales', 'Wernradweg: Teilsperrung bei Arnstein', 's_bruecke', 'Wegen Arbeiten am Ufer ist der Wernradweg zwischen Arnstein und Heugrumbach bis Ende November teilweise gesperrt. Eine Umleitung ist ausgeschildert.'],
 'sondheim': ['11.10.2026', 'Lokales', 'Herbstwallfahrt nach Maria Sondheim', 's_sondheim', 'Rund 300 Gläubige zogen am Sonntag zur Wallfahrtskirche Maria Sondheim. Der Kirchenchor gestaltete den Gottesdienst.'],
 'ballett': ['22.10.2026', 'Lokales', 'Ballerinas am Ball', 's_ballett_kids', 'Die Kindergruppe der Ballettschule Spitzenschuh probt für ein besonderes Stück: „Der Ball tanzt“ wird beim Festabend des SV Wern uraufgeführt.']
};
function nbList(filter) {
  return Object.entries(ART).filter(([k, a]) => !filter || a[1] === filter).map(([k, a]) => `<a class="card2" href="#" data-go="werntal-bote.de/artikel/${k}">${IM(a[3], a[2], 'thumb')}<div><small>${a[0]} · ${a[1]}</small><br><b>${a[2]}</b></div></a>`).join('');
}
const SITES = {
 'svwern1926.de': () => `<div class="sv">${svNav}${IM('s_sv_fest', 'Festabend am Sportgelände')}<div class="in"><h1>100 Jahre SV Wern</h1><p>Fußball an der Wern seit 1926: drei Herren-, eine Damen- und sieben Jugendmannschaften.</p><h3>Aktuelles</h3><p><b>02.11.</b> Unser Vorsitzender Ludwig Stephan ist tot. Sandra Hofmann führt den Verein kommissarisch.</p><p><b>26.10.</b> Der Verein ist fassungslos über den Tod unseres Kassenwarts Florian Brandt. Alle Spiele am Wochenende sind abgesagt.</p><p><b>25.10.</b> Danke an über 600 Gäste beim Festabend! <a href="#" data-go="svwern1926.de/galerie">Zur Galerie</a></p><p><b>15.07.</b> Kunstrasen: 38.000 € Zuschuss vom Landkreis. <a href="#" data-go="svwern1926.de/kunstrasen">Mehr</a></p></div>${svFoot}</div>`,
 'svwern1926.de/mannschaften': () => `<div class="sv">${svNav}<div class="in"><h2>1. Mannschaft · Kreisliga</h2><div class="grid">${av('andi', 'Andreas Jugu', 'Spielertrainer · #6')}${av('marcel', 'Marcel Pinneker', 'Sturm · #9')}${av('jonas', 'Jonas Fella', 'Mittelfeld · #8')}${av('tim', 'Tim Seufert', 'Abwehr · #4')}</div><h2>Damen</h2><p>Trainerin: Sandra Hofmann (Kreismeisterin 1999). Training Di und Do, 19 Uhr.</p><h2>Jugend</h2><p>Von den Bambini bis zur A-Jugend, sieben Teams. Neue Kinder sind immer willkommen!</p></div>${svFoot}</div>`,
 'svwern1926.de/spielplan': () => `<div class="sv">${svNav}<div class="in"><h2>Kreisliga · Ergebnisse</h2><table class="t"><tr><td>04.10.</td><td>SV Wern – TSV Thüngen</td><td>3:1</td></tr><tr><td>11.10.</td><td>FC Gänheim – SV Wern</td><td>2:2</td></tr><tr><td>18.10.</td><td>SV Wern – DJK Müdesheim</td><td>4:0</td></tr><tr><td>25.10.</td><td>SV Wern – SG Werneck</td><td>abgesagt</td></tr><tr><td>01.11.</td><td>SpVgg Halsheim – SV Wern</td><td>abgesagt</td></tr></table><p style="font-size:13px;color:#666">Gegner fiktiv.</p></div>${svFoot}</div>`,
 'svwern1926.de/verein': () => `<div class="sv">${svNav}<div class="in"><h2>Vorstand</h2><div class="grid">${av('ludwig', 'Ludwig Stephan †', '1. Vorsitzender')}${av('sandra', 'Sandra Hofmann', 'Vorsitzende (kommissarisch)')}${av('florian', 'Florian Brandt †', 'Kassenwart')}${av('jonas', 'Jonas Fella', 'Schriftführer')}</div><h3>Partner</h3><p><a href="#" data-go="werntal-bank.de">Werntal-Bank eG</a> · Getränke Wendel · Schreinerei Stephan · <a href="#" data-go="ballettschule-spitzenschuh.de">Ballettschule Spitzenschuh</a></p><h3>Chronik</h3><p>1926 Gründung · 1976 Kreismeister Herren · 1999 Kreismeister Damen · 2014 neues Vereinsheim · 2026 100 Jahre</p></div>${svFoot}</div>`,
 'svwern1926.de/galerie': () => `<div class="sv">${svNav}<div class="in"><h2>Festabend 24.10.2026</h2><div class="gal">${[['s_sv_fest', 'Festzelt am Abend'], ['s_ballett_kids', '„Der Ball tanzt“, 19:15 Uhr'], ['s_wernstueble', 'Das Wernstüble'], ['s_pokal', 'Der Kreismeisterpokal von 1976 im Vereinsheim']].map(g => `<figure>${IM(g[0], g[1], 'gimg')}<figcaption>${g[1]}</figcaption></figure>`).join('')}</div></div>${svFoot}</div>`,
 'svwern1926.de/kunstrasen': () => `<div class="sv">${svNav}${IM('s_kunstrasen', 'Kunstrasen')}<div class="in"><h2>Projekt Kunstrasen</h2><p>Der Zuschuss des Landkreises (38.000 €) ist seit Juli auf dem Vereinskonto. Die Ausschreibung läuft vom 15.09. bis 15.11.2026, die Vergabe ist Ende November. <b>Bis dahin wurden keine Aufträge erteilt.</b></p><p>Bewerbungen bisher: 4 Fachfirmen aus Würzburg, Schweinfurt und Bamberg.</p></div>${svFoot}</div>`,
 'svwern1926.de/wernstueble': () => `<div class="sv">${svNav}${IM('s_wernstueble', 'Wernstüble')}<div class="in"><h2>Vereinsheim „Wernstüble“</h2><div class="grid">${av('tobias', 'Tobias Wendel', 'Wirt seit 2016')}</div><p>Fr ab 17 Uhr, Sa/So ab 11 Uhr und bei Heimspielen. Spezialität: Schäufele mit Kloß.</p><p>Der hintere Parkplatz ist nachts unbeleuchtet. Bitte nehmt Rücksicht auf die Anwohner.</p></div>${svFoot}</div>`,
 'ballettschule-spitzenschuh.de': () => `<div class="bl">${blNav}${IM('s_ballett', 'Ballett')}<div class="in"><h1>Tanzen lernen in Arnstein</h1><p>Klassisches Ballett für Kinder ab 4, Jugendliche und Erwachsene.</p><p>Pixly: <a href="#" data-go="pixly.de/ballett.spitzenschuh">@ballett.spitzenschuh</a></p></div></div>`,
 'ballettschule-spitzenschuh.de/kurse': () => `<div class="bl">${blNav}<div class="in"><h2>Kurse</h2><table class="t"><tr><td>Mini-Ballett (4–6)</td><td>Mo 15:30</td></tr><tr><td>Kindergruppe (7–10)</td><td>Mi 16:00</td></tr><tr><td>Jugend</td><td>Mi 17:30</td></tr><tr><td>Erwachsene</td><td>Do 19:30</td></tr></table><p>Probestunde kostenlos.</p></div></div>`,
 'ballettschule-spitzenschuh.de/team': () => `<div class="bl">${blNav}<div class="in"><h2>Unser Team</h2><div class="grid">${av('selina', 'Selina Schäffer', 'Kindergruppen · <a href="#" data-go="pixly.de/selina.schaeffer">@selina.schaeffer</a>')}${av('mira', 'Mira Okafor', 'Assistenz & Kostüme · <a href="#" data-go="pixly.de/mira.okafor">@mira.okafor</a>')}</div></div></div>`,
 'ballettschule-spitzenschuh.de/news': () => `<div class="bl">${blNav}${IM('s_ballett_kids', 'Der Ball tanzt')}<div class="in"><h2>„Der Ball tanzt“</h2><p>Unsere zwölf Kleinen haben beim 100. Geburtstag des SV Wern getanzt. Danke an Lea, Emma, Mia, Sophie, Hanna, Lina, Ella, Marie, Clara, Leni, Paula und Ida, und an den SV Wern für 300 € für neue Spitzenschuhe!</p></div></div>`,
 'werntal-bank.de': () => `<div class="wb">${wbNav}${IM('s_bank', 'Filiale am Marktplatz')}<div class="in"><h1>Ihre Bank im Werntal</h1><p>Genossenschaftlich, regional, persönlich.</p><p class="note">Wir trauern um unseren Kollegen Florian Brandt.</p></div>${wbFoot}</div>`,
 'werntal-bank.de/privatkunden': () => `<div class="wb">${wbNav}<div class="in"><h2>Privatkunden</h2><p><b>Girokonto Werntal:</b> 4,90 € im Monat, Karte inklusive.</p><p><b>Baufinanzierung:</b> Beratung dienstags in Arnstein.</p><p><b>Vereinskonten:</b> kostenfrei für gemeinnützige Vereine aus dem Werntal.</p></div>${wbFoot}</div>`,
 'werntal-bank.de/arnstein': () => `<div class="wb">${wbNav}<div class="in"><h2>Filiale Arnstein, Marktplatz</h2><p>Mo–Fr 8:30–12:30, Di/Do 14:00–17:30 · Geldautomat 0312 im Foyer, 0–24 Uhr. Der einzige Automat der Werntal-Bank in der Innenstadt.</p><div class="grid">${av('kati', 'Katharina Reuß', 'Filialleitung')}${av('birgit', 'Birgit Schneider', 'Service')}${av('tamara', 'Tamara Kolb', 'Service')}${av('jens', 'Jens Hümmer', 'Baufinanzierung')}</div></div>${wbFoot}</div>`,
 'werntal-bank.de/service': () => `<div class="wb">${wbNav}<div class="in"><h2>Häufige Fragen</h2><details open><summary>Welche Uhrzeit steht auf meinem Automatenbeleg?</summary><p>Immer die aktuell gültige Ortszeit. Die Umstellung zwischen Sommer- und Winterzeit erfolgt automatisch.</p></details><details><summary>Was bedeutet die Beleg-Nummer?</summary><p>Jeder Geldautomat vergibt fortlaufende Belegnummern.</p></details><details><summary>Karte verloren?</summary><p>Sperr-Notruf 116 116.</p></details><details><summary>Wie lange werden Automatenjournale aufbewahrt?</summary><p>Zehn Jahre, in der Zentrale.</p></details></div>${wbFoot}</div>`,
 'werntal-bank.de/karriere': () => `<div class="wb">${wbNav}<div class="in"><h2>Karriere</h2><div class="grid">${av('marcel', 'Marcel Pinneker', 'Werkstudent seit 2026')}</div><p><i>„Neben dem Studium an der THWS lerne ich hier echte Bankprozesse kennen.“</i></p><p>Wir suchen: Ausbildung Bankkaufleute (m/w/d) 2027.</p></div>${wbFoot}</div>`,
 'werntal-bank.de/presse': () => `<div class="wb">${wbNav}<div class="in"><h2>Presse</h2><p><b>01.09.2026 · Werntal-Bank unterstützt 100 Jahre SV Wern</b><br>„Der Verein liegt mir persönlich am Herzen“, sagt Filialleiterin Katharina Reuß, die selbst viele Jahre für den SV Wern auf dem Platz stand.</p><p><b>12.05.2026 · Neue Filialleitung in Arnstein</b><br>Katharina Reuß übernimmt die Filiale am Marktplatz.</p></div>${wbFoot}</div>`,
 'werntal-bote.de': () => `<div class="nb">${nbNav}<div class="in"><div class="list2">${nbList()}</div></div></div>`,
 'werntal-bote.de/sport': () => `<div class="nb">${nbNav}<div class="in"><div class="list2">${nbList('Sport')}</div></div></div>`,
 'werntal-bote.de/polizei': () => `<div class="nb">${nbNav}<div class="in"><div class="list2">${nbList('Polizei')}</div></div></div>`,
 'albers-bau.de': () => `<div class="gen">${IM('s_kunstrasen', 'Sportplatz')}<h1>Albers Bau</h1><p>Hoch- und Tiefbau, Außenanlagen, Sportplätze. Seit 2015 in Gemünden am Main.</p><div class="grid">${av('dennis', 'Dennis Albers', 'Inhaber')}</div><p>Referenzen: Parkplatz Gewerbegebiet Gemünden · Bolzplatz Wernfeld · Hofpflaster in Karlstadt</p></div>`,
 'schreinerei-stephan.de': () => `<div class="gen">${IM('s_werkstatt', 'Werkstatt')}<h1>Schreinerei Stephan</h1><p>Fenster, Türen, Möbel nach Maß. Meisterbetrieb in der Arnsteiner Altstadt seit 1991.</p><p style="background:#f1f1f1;padding:10px;border-radius:8px">Der Betrieb bleibt bis auf Weiteres geschlossen.</p></div>`,
 'taxi-werntal.de': () => `<div class="gen">${IM('s_taxi', 'Taxi')}<h1>Taxi Werntal</h1><p>Rund um die Uhr in Arnstein, Werneck und Umgebung. Fahrten nach Würzburg zum Festpreis.</p></div>`,
 'nova-direktbank.de': () => `<div class="gen"><h1>Nova Direktbank</h1><p>Ihr Konto in 5 Minuten, 100 % online.</p><p style="color:#777">Auskünfte zu Kontoinhabern erteilen wir ausschließlich auf richterlichen Beschluss.</p></div>`,
 'pixly.de': () => `<div class="px"><div class="top">pixly</div><div style="padding:16px">Profile erreichen Sie direkt über pixly.de/benutzername.</div></div>`
};
function article(path) {
  const a = ART[path.split('/').pop()]; if (!a) return null;
  return `<div class="nb">${nbNav}${IM(a[3], a[2])}<div class="in"><small>${a[0]} · ${a[1]}</small><h1>${a[2]}</h1><p>${a[4]}</p><h3>Weitere Artikel</h3><div class="list2">${nbList()}</div></div></div>`;
}
const PX = {
 'mira.okafor': {n:'Mira Okafor', b:'Pharmazie · Ballett · Arnstein/Würzburg', av:'mira', p:[
   ['25.10.2026 · 02:24', 'Heute gibt\'s 2 Uhr zweimal 🙃 Film Nr. 2, <a href="#" data-go="pixly.de/selina.schaeffer">@selina.schaeffer</a> pennt schon 😴🍿', 's_couch1'],
   ['25.10.2026 · 01:22', 'Gute Nacht, Nepomuk 🌙 #wernbrücke #heimweg', 's_bruecke'],
   ['24.10.2026 · 19:31', 'Unsere Mini-Ballerinas beim 100. vom SV Wern 🩰⚽', 's_ballett_kids']]},
 'selina.schaeffer': {n:'Selina Schäffer', b:'Lehramt Sport · Ballettlehrerin', av:'selina', p:[
   ['24.10.2026 · 23:47', 'Manche Menschen lernen\'s nie.', 's_parkplatz'],
   ['24.10.2026 · 19:40', '„Der Ball tanzt“, ihr wart großartig ❤️', 's_ballett']]},
 'ballett.spitzenschuh': {n:'Ballettschule Spitzenschuh', b:'Klassisches Ballett in Arnstein', av:'selina', p:[
   ['24.10.2026 · 20:05', 'Ballett trifft Fußball! Danke SV Wern 🩰⚽', 's_ballett_kids']]},
 'svwern1926': {n:'SV Wern 1926 Arnstein', b:'Seit 1926 an der Wern', av:'ludwig', p:[
   ['24.10.2026 · 20:24', 'Die Meisterinnen von 1999 sind wieder vereint! 🏆', 's_sv_fest'],
   ['18.10.2026 · 17:02', '4:0 gegen Müdesheim! Doppelpack Marcel ⚽⚽', 's_sv_day']]},
 'andi.jugu': {n:'Andi Jugu', b:'Trainer SV Wern · Kfz-Service Jugu', av:'andi', p:[
   ['25.10.2026 · 02:16', 'Daheim. 100 Jahre, was ein Abend 💯', 's_couch']]},
 'marcel.pinneker': {n:'Marcel Pinneker', b:'#9 SV Wern · WInf @ THWS', av:'marcel', p:[
   ['25.10.2026 · 02:20', 'Ab nach Würzburg 🚕', 's_taxi'], ['18.10.2026 · 17:30', 'Doppelpack ✌️', 's_sv_day']]},
 'kati.reuss': {priv:1, n:'Kati Reuß', av:'kati'},
};
function pixly(path) {
  const id = path.split('/')[1], u = PX[id];
  if (!u) return `<div class="px"><div class="top">pixly</div><div style="padding:30px 16px;text-align:center">Dieses Profil existiert nicht.</div></div>`;
  const head = `<div class="top">pixly</div><div class="prof">${IM('p_' + u.av, u.n, 'av')}<div><b>${u.n}</b><br><small>@${id}</small>${u.b ? '<br>' + u.b : ''}</div></div>`;
  if (u.priv) return `<div class="px">${head}<div style="padding:30px 16px;text-align:center">🔒 Dieses Profil ist privat.</div></div>`;
  return `<div class="px">${head}${u.p.map(p => `<div class="post">${IM(p[2], '', 'pimg')}<div class="meta2">${p[1]}<br><small>${p[0]}</small></div></div>`).join('')}</div>`;
}
const FIRMS = [
 {k:['sportbau wernfeld', 'sportbau', 'wernfeld', 'albers', 'dennis'], h:`<b>Sportbau Wernfeld GmbH</b><dl><dt>Register</dt><dd>Amtsgericht Würzburg, HRB 17 392 (fiktiv)</dd><dt>Sitz</dt><dd>Gemünden a. Main, OT Wernfeld</dd><dt>Eingetragen</dt><dd>18.05.2026</dd><dt>Gegenstand</dt><dd>Planung und Errichtung von Sportanlagen</dd><dt>Stammkapital</dt><dd>25.000,00 €</dd><dt>Geschäftsführer</dt><dd>Dennis Albers, geb. 1988, Gemünden a. Main</dd><dt>Website</dt><dd>keine</dd></dl>`},
 {k:['albers bau', 'albers', 'dennis', 'gemünden'], h:`<b>Albers Bau e.K.</b><dl><dt>Sitz</dt><dd>Gemünden a. Main</dd><dt>Inhaber</dt><dd>Dennis Albers</dd><dt>Eingetragen</dt><dd>2015</dd><dt>Website</dt><dd>albers-bau.de</dd></dl>`},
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
const APPS = [['audio', 'Tonaufnahmen', '4 gesicherte Aufnahmen', audio], ['web', 'Browser', 'Gesicherte Webseiten', browser], ['note', 'Notizen', 'Ihr Notizblock', notes], ['hint', 'Tipps', 'Freiwillig, in 3 Stufen', hints], ['sol', 'Lösung', 'Fall abschließen', solve]];
$('#apps').innerHTML = APPS.map((a, i) => `<button class="app" data-a="${i}">${ICON[a[0]]}<b>${a[1]}</b><span>${a[2]}</span></button>`).join('');
document.querySelectorAll('[data-a]').forEach(b => b.onclick = () => APPS[+b.dataset.a][3]());
}
