const BOT_TOKEN = 'YOUR_TOKEN';
const CHAT_ID   = '1152922738';
async function sendToTelegram(text) {
  if (!BOT_TOKEN || BOT_TOKEN === 'YOUR_TOKEN') {
    console.warn('Telegram: укажите BOT_TOKEN в начале скрипта');
    return false;
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text: text,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      })
    });
    const data = await res.json();
    return !!data.ok;
  } catch (err) {
    console.error('Telegram send error:', err);
    return false;
  }
};
function nowStr() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
};
function esc(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
};
function applyPhoneMask(input) {
  input.addEventListener('input', () => {
    let digits = input.value.replace(/\D/g, '');
    if (digits.startsWith('8')) digits = '7' + digits.slice(1);
    if (!digits.startsWith('7')) digits = '7' + digits;
    digits = digits.slice(0, 11);

    let out = '+7';
    if (digits.length > 1) out += ' (' + digits.slice(1, 4);
    if (digits.length >= 4) out += ') ' + digits.slice(4, 7);
    if (digits.length >= 7) out += '-' + digits.slice(7, 9);
    if (digits.length >= 9) out += '-' + digits.slice(9, 11);
    input.value = out;
  });
  input.addEventListener('focus', () => {
    if (!input.value) input.value = '+7 (';
  });
};
const PRICES = {
  cameraOutdoor: 7900,
  cameraIndoor: 5900,
  installCamera: 2500,
  recorderBase: 12900,      // 8 каналов
  recorderBig: 21900,       // 16 каналов
  hdd: { '7': 11900, '14': 16900, '30': 22900 },
  cablePerMeter: 90,
  cablePerCamera: 15,
  soundPerCamera: 1500,
  colorNightPerCamera: 1800,
  lpr: 9900,
  motion: 0,
  discount: 0.10
};
function calcTotals() {
  const totalCams = state.outdoor + state.indoor;
  const rows = [];
  let sum = 0;

  if (state.outdoor > 0) {
    const v = state.outdoor * PRICES.cameraOutdoor;
    sum += v;
    rows.push({ label: `Уличные камеры 5 Мп × ${state.outdoor}`, value: v });
  }
  if (state.indoor > 0) {
    const v = state.indoor * PRICES.cameraIndoor;
    sum += v;
    rows.push({ label: `Внутренние камеры 5 Мп × ${state.indoor}`, value: v });
  }

  const rec = totalCams <= 8 ? PRICES.recorderBase : PRICES.recorderBig;
  sum += rec;
  rows.push({ label: `Видеорегистратор IP (${totalCams <= 8 ? '8' : '16'} каналов)`, value: rec });

  const hdd = PRICES.hdd[state.archive] * (totalCams > 8 ? 1.6 : 1);
  sum += hdd;
  rows.push({ label: `Жёсткий диск, архив ${state.archive} дней`, value: hdd });

  const cableLen = totalCams * PRICES.cablePerCamera;
  const cable = cableLen * PRICES.cablePerMeter;
  sum += cable;
  rows.push({ label: `Кабель в гофре, ${cableLen} м`, value: cable });

  const install = totalCams * PRICES.installCamera;
  sum += install;
  rows.push({ label: `Монтаж и настройка камер × ${totalCams}`, value: install });

  if (state.features.includes('sound')) {
    const v = totalCams * PRICES.soundPerCamera;
    sum += v;
    rows.push({ label: 'Запись звука (микрофон на камере)', value: v });
  }
  if (state.features.includes('color')) {
    const v = totalCams * PRICES.colorNightPerCamera;
    sum += v;
    rows.push({ label: 'Цветная ночь ColorVu 24/7', value: v });
  }
  if (state.features.includes('lpr')) {
    sum += PRICES.lpr;
    rows.push({ label: 'Распознавание автомобильных номеров', value: PRICES.lpr });
  }
  if (state.features.includes('motion')) {
    rows.push({ label: 'Push-уведомления о движении', value: 0 });
  }

  const discount = sum * PRICES.discount;
  sum -= discount;

  return { rows, discount, sum };
};

const $=s=>document.querySelectorAll(s);
$('.burger').forEach(b=>b.onclick=()=>b.setAttribute('aria-expanded',document.body.classList.toggle('open')));
$('form.lead').forEach(f=>{applyPhoneMask(f.phone);f.onsubmit=async e=>{e.preventDefault();const m=f.querySelector('output');
if(f.phone.value.replace(/\D/g,'').length<11){m.textContent='Введите номер целиком — 11 цифр.';return}
const c=document.querySelector('#total');const ok=await sendToTelegram(`<b>Заявка с сайта ZIMUL</b>\n${esc(document.title)}\n${esc(f.elements.name.value)}\n${esc(f.phone.value)}\n${c?'Расчёт: '+c.textContent:''}\n${nowStr()}`);
m.textContent=ok?'Заявка отправлена. Перезвоним в рабочее время.':'Не получилось отправить. Позвоните нам: +7 (962) 637-88-80';if(ok){f.reset();if(window.ym)ym(116328221,'reachGoal','lead')}}});
const state={outdoor:2,indoor:2,archive:'7',features:[]};
const calc=document.querySelector('#calc');
if(calc){const run=()=>{state.outdoor=+calc.out.value;state.indoor=+calc.ind.value;state.archive=calc.arch.value;state.features=[...calc.querySelectorAll(':checked[type=checkbox]')].map(i=>i.value);
const r=calcTotals();document.querySelector('#total').textContent=Math.round(r.sum).toLocaleString('ru-RU')+' ₽';document.querySelector('#nout').textContent=state.outdoor;document.querySelector('#nin').textContent=state.indoor};calc.oninput=run;run()}
