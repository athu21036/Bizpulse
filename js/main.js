// Mỗi cặp [tiếng Việt, tiếng Anh]. Giá và tính năng lấy từ proposal v2, mục 4.1 và 4.2.
{
const $ = id => document.getElementById(id);
let lang = 'vi', plan = 'pro', tab = 0, sim = 0, picked = false; // picked: khách đã tự bấm chọn gói chưa
try { if (localStorage.getItem('bizpulse-lang') === 'en') lang = 'en'; } catch {}
const t = p => Array.isArray(p) ? p[lang === 'en' ? 1 : 0] : p;
const n = x => x.toLocaleString(lang === 'en' ? 'en-US' : 'vi-VN');
const mil = x => n(x) + t([' triệu', ' million đ']);

const PLANS = {
  free: { name: 'Free', price: 0, cal: 'm',
    who: ['Doanh thu dưới 1 tỷ/năm, hoặc muốn dùng thử', 'Sales under 1 billion đ a year, or just trying it'],
    beat: ['Báo cáo mỗi tháng', 'A report every month'],
    list: [['Kết nối 1 nguồn: phần mềm bán hàng hoặc file Excel', 'Connect 1 source: sales software or an Excel file'],
      ['Nhắc hạn thuế', 'Tax deadline reminders'], ['Hỗ trợ qua cộng đồng', 'Community support']] },
  pro: { name: 'Pro', price: 99000, cal: 'w',
    who: ['1 cửa hàng, doanh thu 1–3 tỷ/năm', '1 shop, sales of 1–3 billion đ a year'],
    beat: ['Báo cáo mỗi tuần, có BizPulse Score', 'A report every week, with BizPulse Score'],
    list: [['Kết nối phần mềm bán hàng và ngân hàng', 'Connect sales software and bank'],
      ['Dự báo tiền mặt 30 ngày', '30-day cash forecast'], ['3 việc nên làm mỗi tuần', '3 things to do each week'],
      ['Mô phỏng quyết định 3 lần/tháng', '3 decision simulations a month'], ['Ước thuế phải nộp', 'Estimate of tax due'],
      ['Chat hỗ trợ trong giờ hành chính', 'Chat support in office hours']] },
  business: { name: 'Business', price: 299000, cal: 'd',
    who: ['Nhiều chi nhánh, doanh thu từ 3 tỷ/năm', 'Several branches, sales from 3 billion đ a year'],
    beat: ['Báo cáo mỗi ngày, so sánh chi nhánh', 'A report every day, comparing branches'],
    list: [['Kết nối nhiều phần mềm, nhiều chi nhánh', 'Connect several systems and branches'],
      ['Dự báo tiền mặt 90 ngày*', '90-day cash forecast*'], ['3 việc nên làm mỗi tuần, theo từng chi nhánh', '3 things to do each week, plus per branch'],
      ['Mô phỏng quyết định không giới hạn', 'Unlimited decision simulations'], ['Ước thuế và hồ sơ cho kế toán', 'Tax estimate and file for your accountant'],
      ['Hồ sơ vay vốn*', 'Loan application file*'], ['Chat ưu tiên và 1 buổi tư vấn mỗi quý', 'Priority chat and 1 advice session a quarter']] },
};
const NO = ['Không có', 'Not included'];
const TABLE = [
  [['Kết nối dữ liệu', 'Data sources'], ['1 nguồn (POS hoặc Excel)', '1 source (POS or Excel)'], ['POS và ngân hàng', 'POS and bank'], ['Nhiều POS, nhiều chi nhánh', 'Several POS and branches']],
  [['Báo cáo sức khỏe', 'Health report'], ['Mỗi tháng', 'Monthly'], ['Mỗi tuần, có BizPulse Score', 'Weekly, with BizPulse Score'], ['Mỗi ngày, so sánh chi nhánh', 'Daily, comparing branches']],
  [['Dự báo tiền mặt', 'Cash forecast'], NO, ['30 ngày', '30 days'], ['90 ngày*', '90 days*']],
  [['Việc nên làm', 'Suggested actions'], NO, ['3 việc/tuần', '3 a week'], ['3 việc/tuần, thêm theo chi nhánh', '3 a week, plus per branch']],
  [['Mô phỏng “nếu… thì…”', '“What if” simulation'], NO, ['3 lần/tháng', '3 a month'], ['Không giới hạn', 'Unlimited']],
  [['Thuế', 'Tax'], ['Nhắc hạn', 'Reminders'], ['Ước thuế phải nộp', 'Estimate of tax due'], ['Ước thuế, hồ sơ cho kế toán', 'Estimate, accountant file']],
  [['Hồ sơ vay vốn', 'Loan file'], NO, NO, ['Có*', 'Included*']],
  [['Hỗ trợ', 'Support'], ['Cộng đồng', 'Community'], ['Chat giờ hành chính', 'Chat, office hours'], ['Chat ưu tiên, 1 buổi tư vấn/quý', 'Priority chat, 1 advice session a quarter']],
];
const QUIZ = [
  { id: 'dt', q: ['Doanh thu của shop mỗi năm?', 'What are your shop’s yearly sales?'], o: [['Dưới 1 tỷ', 'Under 1 billion đ'], ['1 đến dưới 3 tỷ', '1 to under 3 billion đ'], ['Từ 3 tỷ', '3 billion đ or more']], v: 1 },
  { id: 'cn', q: ['Bạn có mấy cửa hàng?', 'How many shops do you have?'], o: [['1 cửa hàng', '1 shop'], ['2 cửa hàng trở lên', '2 or more']], v: 0 },
  { id: 'nc', q: ['Bạn cần gì nhất?', 'What do you need most?'], o: [['Xem báo cáo tháng, nhắc hạn thuế', 'Monthly report and tax reminders'], ['Biết tiền đủ bao lâu, nên làm gì', 'Know how long cash lasts and what to do'], ['Chuẩn bị hồ sơ vay vốn', 'Prepare a loan application']], v: 1 },
];
const FEATS = [
  [['BizPulse Score', 'BizPulse Score'], ['Một điểm từ 0 đến 100 cho sức khỏe tiền bạc của shop.', 'One score from 0 to 100 for your shop’s money health.']],
  [['Dự báo tiền', 'Cash forecast'], ['Biết trước ngày nào tiền xuống thấp.', 'See in advance which day cash runs low.']],
  [['3 việc nên làm', '3 things to do'], ['Việc cụ thể, làm được ngay trong tuần.', 'Clear actions you can finish this week.']],
  [['Mô phỏng quyết định', 'Decision simulator'], ['Thử trước khi thuê người, nhập hàng hoặc vay.', 'Test it before you hire, restock or borrow.']],
  [['Thuế', 'Tax'], ['Nhắc hạn và ước thuế theo doanh thu thực tế.', 'Reminders and an estimate from your real sales.']],
];
const ICONS = [ // cùng thứ tự với FEATS
  'M4 17a9 9 0 1 1 18 0M13 17l4-6M4 21h18',
  'M3 21h20M4 16l6-6 4 4 8-9M22 10V5h-5',
  'M4 6l2 2 3-4M4 13l2 2 3-4M4 20l2 2 3-4M13 6h9M13 13h9M13 20h9',
  'M6 4v18M6 9h10l-3-3M6 17h15l-3-3M16 9l-3 3M21 17l-3 3',
  'M6 3h14v20l-3-2-4 2-4-2-3 2zM10 9h6M10 14h6',
];
const FAQ = [
  [['Tôi dùng BizPulse được chưa?', 'Can I use BizPulse now?'], ['Chưa. BizPulse đang ở giai đoạn đề tài và chưa ra mắt. Trang này cho bạn xem trước các gói và cách hoạt động.', 'Not yet. BizPulse is still a project and has not launched. This page previews the plans and how it works.']],
  [['BizPulse khác gì phần mềm bán hàng?', 'How is BizPulse different from sales software?'], ['Phần mềm bán hàng ghi lại giao dịch. BizPulse dùng số liệu đó để dự báo tiền và gợi ý việc nên làm. Bạn vẫn giữ phần mềm đang dùng.', 'Sales software records transactions. BizPulse uses that data to forecast cash and suggest actions. You keep the software you use today.']],
  [['Tôi chỉ có file Excel thì sao?', 'What if I only have an Excel file?'], ['Bạn có thể tải file Excel lên. Gói Free nhận 1 nguồn dữ liệu, là phần mềm bán hàng hoặc file Excel. Dữ liệu ngân hàng giai đoạn đầu cũng nhập bằng file.', 'You can upload it. The Free plan takes 1 source: sales software or an Excel file. In the first stage, bank data is also imported from a file.']],
  [['Bắt đầu mất bao lâu?', 'How long does it take to start?'], ['Mục tiêu của BizPulse là kết nối trong 10 phút và có báo cáo đầu tiên trong 24 giờ. Bạn được hướng dẫn 1–1 trong 7 ngày đầu.', 'Our target is 10 minutes to connect and a first report within 24 hours. You get one-to-one guidance in the first 7 days.']],
  [['Dự báo tiền có chính xác không?', 'How accurate is the cash forecast?'], ['Mục tiêu là sai số không quá 15% cho dự báo 30 ngày. Đây là mục tiêu thiết kế, chưa phải kết quả đo thực tế. Hãy dùng dự báo để tham khảo.', 'The target is an error of 15% or less for the 30-day forecast. This is a design target, not a measured result. Use the forecast as a reference.']],
  [['Dữ liệu của shop có an toàn không?', 'Is my shop’s data safe?'], ['BizPulse được thiết kế để mã hóa dữ liệu khi truyền và khi lưu, chỉ lấy dữ liệu cần thiết khi bạn đồng ý, và không bán dữ liệu khách hàng.', 'BizPulse is designed to encrypt data in transit and in storage, to collect only what it needs with your consent, and never to sell customer data.']],
  [['BizPulse có cho vay tiền không?', 'Does BizPulse lend money?'], ['Không. Gói Business giúp bạn chuẩn bị hồ sơ vay. Ngân hàng là bên quyết định cho vay.', 'No. The Business plan helps you prepare a loan file. The bank makes the lending decision.']],
];

const money = p => n(p.price) + 'đ';
const priceHtml = p => `<p class="price">${money(p)}<small>${t(['/tháng', '/month'])}</small></p>`;
const leaves = k => {
  const [count, on, label] = { m: [30, 30, i => i], w: [7, 7, i => lang === 'en' ? 'MTWTFSS'[i - 1] : ['T2','T3','T4','T5','T6','T7','CN'][i - 1]], d: [3, 0, i => i] }[k];
  return `<div class="leaves ${k}" aria-hidden="true">${Array.from({ length: count }, (_, i) => `<i class="${k === 'd' || i + 1 === on ? 'on' : ''}">${label(i + 1)}</i>`).join('')}</div>`;
};
const chooseText = k => picked && k === plan ? t(['Đã chọn, tới đăng ký', 'Selected, go to sign-up']) : t(['Chọn gói ', 'Choose ']) + PLANS[k].name;

function drawPlans() {
  $('plans').innerHTML = Object.entries(PLANS).map(([k, p]) => `<article class="plan ${k}">${leaves(p.cal)}
    <h3>${p.name}</h3>${priceHtml(p)}<p class="soft">${t(p.who)}</p>
    <ul><li><strong>${t(p.beat)}</strong></li>${p.list.map(x => `<li>${t(x)}</li>`).join('')}</ul>
    <button type="button" class="btn" data-choose="${k}"></button></article>`).join('');
}
function syncPlan() {
  document.querySelectorAll('[data-choose]').forEach(b => { const k = b.dataset.choose; b.textContent = chooseText(k); b.classList.toggle('sel', picked && k === plan); });
  document.querySelectorAll('#pick input').forEach(r => r.checked = r.value === plan);
  const p = PLANS[plan];
  $('bill').innerHTML = `<p class="soft">${t(['Gói bạn chọn', 'Your plan'])}</p><h3>${p.name}</h3>${priceHtml(p)}<p>${t(p.who)}</p>
    <ul class="rows">${[p.beat, ...p.list].map(x => `<li>${t(x)}</li>`).join('')}</ul>${plan === 'business' ? `<p class="soft">${t(['* Có theo lộ trình năm 2–3 sau khi ra mắt.', '* Planned for years 2–3 after launch.'])}</p>` : ''}`;
}
function choose(k, go) {
  plan = k; picked = true; showForm(); syncPlan();
  if (go) $('dang-ky').scrollIntoView();
}

function drawQuiz() {
  $('quiz').innerHTML = QUIZ.map(q => `<fieldset><legend>${t(q.q)}</legend><div class="opts">${q.o.map((o, i) =>
    `<label><input type="radio" name="${q.id}" id="${q.id}${i}" value="${i}" ${q.v === i ? 'checked' : ''}>${t(o)}</label>`).join('')}</div></fieldset>`).join('');
}
function suggest() {
  const [dt, cn, nc] = QUIZ.map(q => q.v);
  if (cn === 1) return ['business', ['Bạn có từ 2 cửa hàng. Chỉ gói Business kết nối nhiều chi nhánh và so sánh các chi nhánh với nhau.', 'You have 2 or more shops. Only Business connects several branches and compares them.']];
  if (nc === 2) return ['business', ['Bạn cần hồ sơ vay vốn. Chỉ gói Business có phần này, theo lộ trình năm 2–3 sau khi ra mắt.', 'You need a loan file. Only Business has it, planned for years 2–3 after launch.']];
  if (dt === 2) return ['business', ['Doanh thu từ 3 tỷ/năm hợp với báo cáo mỗi ngày và hồ sơ cho kế toán.', 'Sales of 3 billion đ or more suit a daily report and an accountant file.']];
  if (nc === 1) return ['pro', ['Gói Pro dự báo tiền 30 ngày và gợi ý 3 việc nên làm mỗi tuần. Gói Free không có 2 phần này.', 'Pro forecasts cash for 30 days and suggests 3 actions a week. Free does not include these.']];
  if (dt === 1) return ['pro', ['Doanh thu 1–3 tỷ/năm hợp với gói Pro, vì có thêm ước thuế phải nộp. Bạn cũng có thể bắt đầu bằng gói Free.', 'Sales of 1–3 billion đ suit Pro, which adds a tax estimate. You can also start with Free.']];
  return ['free', ['Bạn chỉ cần báo cáo tháng và nhắc hạn thuế. Gói Free đã đủ, không cần trả tiền.', 'You only need a monthly report and tax reminders. Free covers both at no cost.']];
}
function drawAnswer() {
  const [k, why] = suggest(), p = PLANS[k];
  $('answer').innerHTML = `<p class="soft" style="margin:0">${t(['Gói hợp với bạn', 'The plan that fits you'])}</p><p class="big">${p.name}</p>
    <p><strong>${money(p)}${t(['/tháng', '/month'])}</strong></p><p>${t(why)}</p><button type="button" class="btn" data-choose="${k}"></button>`;
  syncPlan();
}

// Số liệu mẫu: 54 triệu tiền mặt, chi 3 triệu/ngày
const CASH = 54, SPEND = 3;
const SIMS = [
  [['Thuê 1 nhân viên', 'Hire 1 person'], ['Lương 6 triệu/tháng, tức 0,2 triệu/ngày', 'Pay of 6 million đ a month, or 0.2 million a day'], CASH / (SPEND + .2)],
  [['Nhập thêm hàng', 'Buy more stock'], ['Trả ngay 15 triệu tiền hàng', 'Pay 15 million đ now for stock'], (CASH - 15) / SPEND],
  [['Vay vốn', 'Take a loan'], ['Vay 30 triệu, trả 2,7 triệu/tháng', 'Borrow 30 million đ, repay 2.7 million a month'], (CASH + 30) / (SPEND + .09)],
];
function chart() {
  const out = { 5: 12, 12: 30, 20: 14 }, v = [CASH];
  for (let d = 1; d <= 30; d++) v.push(v[d - 1] + .9 - (out[d] || 0));
  const x = d => 34 + d * 13.6, y = m => 214 - m * 3.2;
  const line = v.map((m, d) => `${x(d)},${y(m).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 460 250" role="img" aria-label="${t(['Biểu đồ số dư 30 ngày, thấp nhất 16 triệu vào ngày thứ 20', '30-day balance chart, lowest 16 million đ on day 20'])}">
    ${[0, 20, 40, 60].map(m => `<path d="M34 ${y(m)}H442" stroke="var(--line)"/><text x="26" y="${y(m) + 5}" text-anchor="end">${m}</text>`).join('')}
    <polygon points="34,214 ${line} 442,214" fill="var(--blue)" opacity=".25"/><polyline points="${line}" fill="none" stroke="var(--navy)" stroke-width="3"/>
    <circle cx="${x(20)}" cy="${y(v[20])}" r="7" fill="var(--amber)" stroke="var(--navy)" stroke-width="2.5"/>
    <text x="${x(20)}" y="${y(v[20]) - 52}" text-anchor="middle" style="font-weight:700">${t(['Ngày 20: còn ', 'Day 20: '])}${mil(Math.round(v[20]))}</text>
    <path d="M${x(20)} ${y(v[20]) - 45}V${y(v[20]) - 10}" stroke="var(--navy)" stroke-width="1.5"/>
    ${[1, 10, 20, 30].map(d => `<text x="${x(d)}" y="238" text-anchor="middle">${d}</text>`).join('')}</svg>`;
}
const row = (a, b) => `<li><span>${t(a)}</span><b>${t(b)}</b></li>`;
const SCREENS = [
  () => `<h3>BizPulse Score</h3><p class="soft">${t(['Tuần này, dữ liệu mẫu', 'This week, sample data'])}</p><div class="score"><b>68</b><span>${t(['trên 100 điểm', 'out of 100'])}</span></div><div class="meter"><i style="width:68%"></i></div>
    <ul class="rows">${row(['Số ngày tiền mặt', 'Days of cash'], ['18 ngày', '18 days'])}${row(['Biên lợi nhuận gộp', 'Gross margin'], '22%')}${row(['Vòng quay tồn kho', 'Stock turnover'], ['6 vòng/năm', '6 times a year'])}${row(['Tăng trưởng doanh thu', 'Sales growth'], '+4%')}${row(['Tỷ lệ nợ phải trả', 'Debt ratio'], '35%')}</ul>`,
  () => `<h3>${t(['Số dư 30 ngày tới', 'Balance for the next 30 days'])}</h3><p class="soft">${t(['Triệu đồng, dữ liệu mẫu', 'Million đ, sample data'])}</p>${chart()}<p>${t(['Tiền thuê nhà ngày 5, nhập hàng ngày 12 và lương ngày 20 kéo số dư xuống.', 'Rent on day 5, stock on day 12 and wages on day 20 pull the balance down.'])}</p>`,
  () => `<h3>${t(['3 việc nên làm tuần này', '3 things to do this week'])}</h3><p class="soft">${t(['Dữ liệu mẫu', 'Sample data'])}</p><ol class="todo">
    ${[[['Giảm giá 10% mặt hàng X', 'Cut the price of item X by 10%'], ['Hàng này tồn 60 ngày. Bán hết thu về 12 triệu.', 'It has been in stock for 60 days. Selling it brings in 12 million đ.']],
       [['Dời đơn nhập hàng Y sang sau ngày 20', 'Move the order of item Y to after day 20'], ['Ngày 20 là lúc tiền xuống thấp nhất.', 'Day 20 is when your cash is lowest.']],
       [['Nhắc 2 khách còn nợ', 'Remind 2 customers who owe you'], ['Tổng tiền chưa thu là 4 triệu.', 'They owe 4 million đ in total.']]].map(([a, b]) => `<li><b>${t(a)}</b>${t(b)}</li>`).join('')}</ol>`,
  () => { const s = SIMS[sim], d = Math.floor(s[2]); return `<div class="sim"><h3>${t(['Nếu tôi…', 'What if I…'])}</h3><p class="soft">${t(['Bấm để thử, dữ liệu mẫu', 'Choose one to try, sample data'])}</p>
    <div class="opts">${SIMS.map((o, i) => `<label><input type="radio" name="sim" id="sim${i}" value="${i}" ${i === sim ? 'checked' : ''}>${t(o[0])}</label>`).join('')}</div><p>${t(s[1])}</p>
    <div class="bar"><p><span>${t(['Hiện tại', 'Now'])}</span><b>18 ${t(['ngày tiền', 'days'])}</b></p><i style="width:${18 / 30 * 100}%"></i></div>
    <div class="bar new"><p><span>${t(['Sau quyết định', 'After'])}</span><b>${d} ${t(['ngày tiền', 'days'])}</b></p><i style="width:${d / 30 * 100}%"></i></div></div>`; },
  () => `<h3>${t(['Thuế quý này', 'Tax this quarter'])}</h3><p class="soft">${t(['Dữ liệu mẫu', 'Sample data'])}</p><div class="score"><b>12</b><span>${t(['ngày nữa đến hạn kê khai', 'days until the filing deadline'])}</span></div>
    <ul class="rows">${row(['Doanh thu đã ghi nhận', 'Sales recorded'], ['390 triệu', '390 million đ'])}${row(['Ước thuế phải nộp', 'Estimate of tax due'], ['Tính từ doanh thu này', 'Based on these sales'])}${row(['Hồ sơ cho kế toán', 'File for accountant'], ['Gói Business', 'Business plan'])}</ul>`,
];
function drawTabs() {
  $('tabs').innerHTML = FEATS.map((f, i) => `<button type="button" role="tab" id="tab${i}" aria-controls="stage" aria-selected="${i === tab}" tabindex="${i === tab ? 0 : -1}"><svg viewBox="0 0 26 26" aria-hidden="true"><path d="${ICONS[i]}"/></svg><b>${t(f[0])}</b><span>${t(f[1])}</span></button>`).join('');
  drawStage();
}
function drawStage() { $('stage').setAttribute('aria-labelledby', 'tab' + tab); $('stage').innerHTML = `<div class="screen">${SCREENS[tab]()}</div>`; }
function setTab(i, focus) {
  tab = i;
  [...$('tabs').children].forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; });
  if (focus) $('tab' + i).focus();
  drawStage();
}

function drawTable() {
  $('cmp').innerHTML = `<thead role="rowgroup"><tr role="row"><th role="columnheader"></th>${Object.values(PLANS).map(p => `<th role="columnheader" scope="col">${p.name}<small>${money(p)}<wbr>${t(['/tháng', '/month'])}</small></th>`).join('')}</tr></thead>
    <tbody role="rowgroup">${TABLE.map(r => `<tr role="row"><th role="rowheader" scope="row">${t(r[0])}</th>${r.slice(1).map(c => `<td role="cell"${c === NO ? ' class="soft"' : ''}>${t(c)}</td>`).join('')}</tr>`).join('')}</tbody>`;
}
function drawFaq() {
  const open = [...document.querySelectorAll('#faq details')].map(d => d.open);
  $('faq').innerHTML = FAQ.map(([q, a], i) => `<details ${(open.length ? open[i] : i === 0) ? 'open' : ''}><summary>${t(q)}</summary><p>${t(a)}</p></details>`).join('');
}

let last = 18;
function calc() {
  const c = +$('cash').value, s = +$('spend').value, d = Math.floor(c / s);
  $('cashV').textContent = mil(c); $('spendV').textContent = mil(s);
  $('days').textContent = d; $('days').classList.toggle('long', d > 99);
  return d;
}
function tear() {
  const d = calc();
  if (d !== last && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const old = $('leaf').cloneNode(true);
    old.removeAttribute('id'); old.setAttribute('aria-hidden', 'true'); old.classList.add('fall');
    const o = old.querySelector('output'); o.removeAttribute('id'); o.textContent = last; o.classList.toggle('long', last > 99);
    old.style.top = $('leaf').offsetTop + 'px';
    $('cal').append(old); old.addEventListener('animationend', () => old.remove());
  }
  last = d;
}

function errors(show) {
  const digits = $('sdt').value.replace(/[\s.-]/g, '');
  const e = { ten: $('ten').value.trim() ? '' : t(['Nhập tên của bạn.', 'Enter your name.']),
    sdt: /^(0\d{9}|\+84\d{9})$/.test(digits) ? '' : t(['Nhập số có 10 chữ số, bắt đầu bằng 0.', 'Enter a 10-digit number that starts with 0.']) };
  for (const k in e) if (show || $('e-' + k).textContent) { $('e-' + k).textContent = e[k]; $(k).setAttribute('aria-invalid', !!e[k]); }
  return Object.keys(e).find(k => e[k]);
}
function drawDone() {
  $('done').innerHTML = `<h2>${t(['Bạn đã xem hết các bước', 'You have reached the last step'])}</h2><p>${t(['Bạn chọn gói ', 'You chose '])}<strong>${PLANS[plan].name}, ${money(PLANS[plan])}${t(['/tháng', '/month'])}</strong>. ${t(['Đây là bản mẫu nên chưa có tài khoản nào được tạo. Thông tin bạn nhập đã được xóa khỏi trang.', 'This is a demo, so no account was created. What you typed has been cleared from the page.'])}</p><button type="button" class="btn" id="again">${t(['Chọn lại gói', 'Choose again'])}</button>`;
}
function showForm() { $('done').hidden = true; $('formBox').hidden = false; }

function setLang(l) {
  lang = l;
  try { localStorage.setItem('bizpulse-lang', l); } catch {}
  document.documentElement.lang = l;
  document.title = t(['BizPulse chọn gói', 'BizPulse plans']);
  document.querySelectorAll('[data-en]').forEach(e => { e.dataset.vi ??= e.textContent; e.textContent = e.dataset[l]; });
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
  $('tabs').setAttribute('aria-label', t(['Tính năng', 'Features'])); $('try').setAttribute('aria-label', t(['Thử tính', 'Try it']));
  drawPlans(); drawQuiz(); drawTabs(); drawTable(); drawFaq(); drawDone(); calc(); drawAnswer(); errors(false);
}

$('pick').innerHTML = Object.entries(PLANS).map(([k, p]) => `<label><input type="radio" name="plan" id="pick-${k}" value="${k}">${p.name}</label>`).join('');
document.addEventListener('click', e => {
  const c = e.target.closest('[data-choose]'); if (c) choose(c.dataset.choose, true);
  const l = e.target.closest('[data-lang]'); if (l) setLang(l.dataset.lang);
  if (e.target.id === 'again') { showForm(); $('goi').scrollIntoView(); }
});
$('pick').addEventListener('change', e => choose(e.target.value));
$('quiz').addEventListener('change', e => { QUIZ.find(q => q.id === e.target.name).v = +e.target.value; drawAnswer(); });
$('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTab([...$('tabs').children].indexOf(b)); });
$('tabs').addEventListener('keydown', e => {
  const s = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
  if (s) { e.preventDefault(); setTab((tab + s + FEATS.length) % FEATS.length, true); }
});
$('stage').addEventListener('change', e => { sim = +e.target.value; drawStage(); $('sim' + sim).focus(); });
$('try').addEventListener('input', calc); $('try').addEventListener('change', tear);
$('try').addEventListener('submit', e => e.preventDefault());
$('form').addEventListener('input', () => errors(false));
$('form').addEventListener('submit', e => {
  e.preventDefault();
  const bad = errors(true);
  if (bad) return $(bad).focus();
  $('form').reset(); syncPlan(); drawDone();
  $('formBox').hidden = true; $('done').hidden = false; $('done').focus();
});
setLang(lang);
}
