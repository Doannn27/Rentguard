'use strict';
const $=s=>document.querySelector(s), esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), money=v=>Number(v).toLocaleString('vi-VN')+' đ', today=()=>new Date().toLocaleDateString('en-CA'), uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const blank={rooms:[],expenses:[],evidence:[],reminders:[],contract:null,deposit:{amount:0,unpaid:0,repair:0,other:0}};let data;try{data={...blank,...JSON.parse(localStorage.getItem('rentguard-v1')||'{}')}}catch{data={...blank}}let draft='', result=null;
function save(){try{localStorage.setItem('rentguard-v1',JSON.stringify(data));return true}catch{toast('Không thể lưu: bộ nhớ trình duyệt đã đầy hoặc bị chặn.');return false}}
let timer;function toast(s){$('#toast').textContent=s;$('#toast').style.display='block';clearTimeout(timer);timer=setTimeout(()=>$('#toast').style.display='none',3500)}
const links=[['dashboard','▦ Tổng quan'],['check','▤ Rà soát hợp đồng'],['compare','⇄ So sánh phòng'],['expense','₫ Chi phí hàng tháng'],['deposit','◇ Trả phòng và tiền cọc'],['evidence','▧ Hồ sơ bàn giao'],['reminder','◷ Lịch nhắc nhở']];
const title=(h,p)=>`<div class="page-title"><div class="eyebrow">Không gian thuê trọ / RentGuard</div><h1>${h}</h1><p>${p}</p></div>`;
const layout=(key,body)=>`<div class="workspace"><aside class="side">${links.map(([k,t])=>`<a class="${k===key?'active':''}" href="#${k}">${t}</a>`).join('')}</aside><section>${body}</section></div>`;
const input=(name,label,value='',type='text',extra='')=>`<label for="${name}">${label}</label><input id="${name}" name="${name}" type="${type}" value="${esc(value)}" ${type==='number'?'min="0" step="any"':''} ${extra}>`;
const formData=f=>Object.fromEntries(new FormData(f));
const empty=s=>`<div class="empty">${s}</div>`;
const metric=(t,v)=>`<div class="card"><small>${t}</small><div class="metric">${v}</div></div>`;
const sample=`HỢP ĐỒNG THUÊ PHÒNG TRỌ — MẪU GIẢ LẬP\nĐiều 1. Giá thuê: 2.500.000 đồng/tháng. Thời hạn thuê 12 tháng. Thanh toán ngày 01 hàng tháng.\nĐiều 2. Tiền đặt cọc: 2.500.000 đồng. Không hoàn lại tiền cọc trong mọi trường hợp.\nĐiều 3. Chủ trọ có quyền tăng giá bất kỳ lúc nào.\nĐiều 4. Tiền điện 4.000 đồng/kWh, tiền nước 100.000 đồng/tháng. Các khoản phí khác theo thông báo.\nĐiều 5. Người thuê tự chịu mọi chi phí sửa chữa.\nĐiều 6. Chủ trọ được vào phòng bất kỳ lúc nào.`;
function home(){return `<div class="hero"><div><div class="eyebrow">✦ LegalTech × PropTech · Dành cho người thuê</div><h1>Thuê trọ thông minh.<br><span style="color:var(--green)">An tâm dài lâu.</span></h1><p>Đọc rõ hợp đồng, hiểu đúng chi phí và chủ động bảo vệ tiền cọc — từ ngày nhận phòng đến khi chuyển đi.</p><div class="actions"><a class="button" href="#check">Kiểm tra hợp đồng miễn phí →</a><a class="button secondary" href="#compare">Tính chi phí thuê</a></div><span class="pill">✓ Không cần đăng ký · Xử lý trên thiết bị</span></div><div class="hero-art"><div class="eyebrow">Hồ sơ thuê trọ / Minh họa</div><h2>Hiểu trước khi ký.</h2><div class="mock"><div class="row"><strong>Hợp đồng thuê phòng.pdf</strong><span class="tag">Mẫu</span></div><div class="mockline"></div><div class="mockline short"></div><div class="mockflag">⚑ Điều khoản tiền cọc cần làm rõ</div><div class="mockline"></div><div class="mockline short"></div></div><p>Trích đoạn rõ ràng · Câu hỏi cụ thể · Quyết định chủ động</p></div></div><div class="section-head"><h2>Một nơi, cả hành trình thuê trọ.</h2></div><div class="grid">${[['▤','Rà soát hợp đồng','Nhận diện điều khoản cần hỏi trước khi ký.','check'],['⇄','So sánh phòng','Tính tổng chi phí, không chỉ nhìn giá thuê.','compare'],['◇','Trả phòng và tiền cọc','Đối chiếu ảnh bàn giao và khoản khấu trừ.','deposit'],['₫','Theo dõi chi phí','Lưu chi phí theo từng tháng.','expense'],['▧','Hồ sơ bàn giao','Lưu ảnh hiện trạng và chứng từ.','evidence'],['◷','Lịch nhắc nhở','Ghi nhớ ngày đóng tiền và trả phòng.','reminder']].map(([i,h,p,k])=>`<a class="card" href="#${k}"><span class="icon">${i}</span><h3>${h}</h3><p>${p}</p><strong style="color:var(--green)">Khám phá →</strong></a>`).join('')}</div><section class="section"><div class="section-head"><h2>Đơn giản trong ba bước</h2></div><div class="grid">${['Trước khi thuê|Rà soát hợp đồng và so sánh tổng chi phí.','Trong khi thuê|Theo dõi chi phí, hồ sơ và các mốc thời gian.','Khi trả phòng|Đối chiếu hiện trạng và tiền cọc.'].map((s,i)=>`<div class="card"><div class="eyebrow">0${i+1}</div><h3>${s.split('|')[0]}</h3><p>${s.split('|')[1]}</p></div>`).join('')}</div></section><section class="section"><h2>Mô hình kinh doanh dự kiến</h2><div class="grid">${[['Free','0đ','Rà soát cơ bản, tính chi phí và cảnh báo.'],['Report','19.000đ','Báo cáo mở rộng mỗi lượt.'],['Plus','29.000đ','Quản lý hồ sơ nâng cao mỗi tháng.']].map(([h,v,p])=>`<div class="card"><h3>${h}</h3><div class="price">${v}</div><p>${p}</p><span class="tag">${h==='Free'?'MVP hiện tại':'Giả định thử nghiệm'}</span></div>`).join('')}</div><p class="notice">MVP không thu phí. Mức giá là giả thuyết kinh doanh, chưa kiểm chứng khả năng chi trả.</p></section>`}
function check(){return title('Rà soát hợp đồng','Tải tài liệu hoặc dán nội dung để tạo checklist câu hỏi.')+`<div class="card"><div class="upload"><strong>Chọn tài liệu PDF, DOCX hoặc TXT</strong><input id="file" type="file" accept=".pdf,.docx,.txt"><small id="file-status">Tối đa 10 MB. PDF/DOCX cần internet để tải thư viện đọc tệp.</small></div><label for="contract-text">Nội dung hợp đồng</label><textarea id="contract-text" placeholder="Dán nội dung hợp đồng ở đây...">${esc(draft)}</textarea><div class="actions"><button id="analyze">Rà soát hợp đồng →</button><button class="secondary" id="sample">Dùng hợp đồng mẫu</button><button class="secondary" id="clear">Xóa nội dung</button></div><div class="notice">20 quy tắc từ khóa thử nghiệm, chưa được chuyên gia pháp lý thẩm định. Không phát hiện cảnh báo không đồng nghĩa hợp đồng an toàn. Không hỗ trợ ảnh/PDF scan.</div></div><div id="results">${result?renderResults():''}</div>`}
function renderResults(){const high=result.filter(r=>r.severity==='cao').length;return `<section class="section"><div class="section-head"><h2>Kết quả rà soát sơ bộ</h2><span class="tag">20 quy tắc</span></div><div class="grid">${metric('Ưu tiên làm rõ cao',high)}${metric('Cần làm rõ',result.length-high)}${metric('Không kích hoạt',20-result.length)}</div><div class="actions"><button id="save-contract">Lưu kết quả vào hồ sơ</button><button class="secondary" id="print">In / lưu PDF</button></div><div class="notice">Mức ưu tiên là nhãn hỗ trợ đọc hiểu, không phải kết luận vi phạm. Các mục thiếu thông tin dựa trên từ khóa, cần tự kiểm tra lại.</div>${result.length?result.map(r=>`<div class="card flag ${r.severity==='cao'?'high':''}"><div class="row"><h3>${esc(r.id)} · ${esc(r.title)}</h3><span class="tag ${r.severity==='cao'?'high':'warn'}">${r.severity==='cao'?'Ưu tiên cao':'Cần làm rõ'}</span></div><div class="quote">${esc(r.quote)}</div><label>Câu hỏi nên trao đổi</label><p>${esc(r.question)}</p></div>`).join(''):empty('Không kích hoạt quy tắc nào. Hãy tự kiểm tra toàn bộ hợp đồng.')}</section>`}
async function readFile(file){if(file.size>10*1024*1024)throw Error('Tệp vượt quá 10 MB');const ext=file.name.split('.').pop().toLowerCase();if(ext==='txt')return file.text();if(ext==='pdf'){const pdfjs=await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs');pdfjs.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';const doc=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;let t='';for(let i=1;i<=doc.numPages;i++){const p=await doc.getPage(i);t+=KavanahPdfText.joinPdfTextItems((await p.getTextContent()).items)+'\n'}return t}if(ext==='docx'){if(!window.mammoth)await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js';s.onload=resolve;s.onerror=reject;document.head.append(s)});return (await mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()})).value}throw Error('Định dạng chưa hỗ trợ')}
function bindCheck(){const ta=$('#contract-text');ta.oninput=()=>{draft=ta.value;result=null;$('#results').innerHTML=''};$('#sample').onclick=()=>{draft=sample;result=null;render()};$('#clear').onclick=()=>{draft='';result=null;render()};$('#file').onchange=async e=>{const f=e.target.files[0];if(!f)return;const status=$('#file-status');status.textContent='Đang đọc tài liệu…';try{const t=await readFile(f);if(!t.trim())throw Error('Không tìm thấy văn bản. Hãy thử dán nội dung hoặc dùng tệp có lớp văn bản.');draft=t;result=null;if($('#contract-text'))render();toast('Đã đọc tài liệu')}catch(err){status.textContent='Không đọc được tệp: '+(err.message||'Kiểm tra kết nối mạng')}};$('#analyze').onclick=()=>{draft=ta.value;if(draft.trim().length<30)return toast('Vui lòng nhập ít nhất 30 ký tự.');result=RG.analyze(draft);$('#results').innerHTML=renderResults();bindResults();$('#results').scrollIntoView({behavior:'smooth'})};bindResults()}
function bindResults(){if($('#save-contract'))$('#save-contract').onclick=()=>{data.contract={date:new Date().toISOString(),count:result.length,high:result.filter(r=>r.severity==='cao').length,results:result};if(save())toast('Đã lưu kết quả (không lưu toàn văn)')};if($('#print'))$('#print').onclick=()=>window.print()}
function compare(){const sorted=[...data.rooms].sort((a,b)=>RG.cost(a)-RG.cost(b));return title('So sánh phòng trọ','Nhập chi phí dự kiến để tìm phương án phù hợp ngân sách.')+`<div class="card"><form id="room-form"><div class="grid two">${input('name','Tên phòng','','text','required')}${input('rent','Tiền thuê / tháng (đ)',2500000,'number','required')}${input('kwh','Điện tiêu thụ (kWh)',100,'number')}${input('elec','Giá điện (đ/kWh)',4000,'number')}${input('water','Tiền nước / tháng (đ)',100000,'number')}${input('fee','Phí khác / tháng (đ)',150000,'number')}${input('deposit','Tiền đặt cọc (đ)',2500000,'number')}</div><div class="actions"><button>Thêm phòng</button><button type="button" class="secondary" id="demo-rooms">Thêm 3 phòng mẫu</button></div></form></div><section class="section"><h2>Danh sách so sánh</h2>${sorted.length?`<div class="grid two">${sorted.map((r,i)=>`<div class="card"><div class="row"><h3>${esc(r.name)}</h3>${i===0?'<span class="tag">Chi phí thấp nhất</span>':''}</div><small>Tổng mỗi tháng</small><div class="metric">${money(RG.cost(r))}</div><p>Tiền thuê: ${money(r.rent)}<br>Điện: ${money(RG.n(r.kwh)*RG.n(r.elec))}<br>Nước + phí: ${money(RG.n(r.water)+RG.n(r.fee))}<br>Tháng đầu gồm cọc: ${money(RG.cost(r)+RG.n(r.deposit))}</p><button class="secondary small" data-remove="rooms" data-id="${r.id}">Xóa phòng</button></div>`).join('')}</div>`:empty('Chưa có phòng. Hãy thêm phòng để so sánh.')}</section>`}
function expense(){const month=new Date().toISOString().slice(0,7), total=data.expenses.filter(x=>x.date.startsWith(month)).reduce((a,x)=>a+RG.n(x.amount),0);return title('Chi phí hàng tháng','Theo dõi khoản đã chi và đối chiếu hóa đơn.')+`<div class="grid two">${metric('Tổng tháng hiện tại',money(total))}${metric('Số khoản đã lưu',data.expenses.length)}</div><div class="card section"><form id="expense-form"><div class="grid two"><div><label>Loại chi phí</label><select name="type">${['Tiền thuê','Tiền điện','Tiền nước','Internet','Gửi xe','Dịch vụ','Sửa chữa','Khác'].map(t=>`<option>${t}</option>`).join('')}</select></div>${input('amount','Số tiền (đ)','','number','required')}${input('date','Ngày thanh toán',today(),'date','required')}${input('note','Ghi chú')}</div><div class="actions"><button>Thêm khoản chi</button></div></form></div><div class="card section"><h3>Lịch sử chi phí</h3>${data.expenses.length?`<div class="table-wrap"><table><thead><tr><th>Ngày</th><th>Loại</th><th>Ghi chú</th><th>Số tiền</th><th></th></tr></thead><tbody>${[...data.expenses].sort((a,b)=>b.date.localeCompare(a.date)).map(x=>`<tr><td>${esc(x.date)}</td><td>${esc(x.type)}</td><td>${esc(x.note)}</td><td>${money(x.amount)}</td><td><button class="secondary small" data-remove="expenses" data-id="${x.id}">Xóa</button></td></tr>`).join('')}</tbody></table></div>`:empty('Chưa có khoản chi.')}</div>`}
function deposit() {
  const d = data.deposit;
  return title('Trả phòng và đối chiếu tiền cọc', 'Xem ảnh lúc nhận phòng và lúc trả phòng trước khi ghi các khoản khấu trừ.') +
    `<section class="section">
      <div class="section-head"><h2>Ảnh đối chiếu hiện trạng</h2><a class="button secondary small" href="#evidence">Thêm hoặc xem ảnh</a></div>
      <div class="grid two">
        ${handoverPhotos('Ảnh lúc nhận phòng', 'move-in')}
        ${handoverPhotos('Ảnh lúc trả phòng', 'move-out')}
      </div>
    </section>
    <div class="card section"><form id="deposit-form">
      <h2>Bảng đối chiếu tiền cọc</h2>
      <div class="grid two">
        ${input('amount', 'Tiền đặt cọc ban đầu (đ)', d.amount, 'number', 'required')}
        ${input('unpaid', 'Chi phí chưa thanh toán (đ)', d.unpaid, 'number')}
        ${input('repair', 'Chi phí sửa chữa (đ)', d.repair, 'number')}
        ${input('other', 'Khoản khấu trừ khác (đ)', d.other, 'number')}
        ${input('actualRefund', 'Tiền thực nhận (đ, nếu đã nhận)', d.actualRefund, 'number')}
        ${input('note', 'Ghi chú về khoản khấu trừ', d.note)}
      </div>
      <p class="notice">Số dư là phép tính từ số liệu đã nhập. Hai bên vẫn cần xác nhận các khoản khấu trừ.</p>
      <div class="grid two" aria-live="polite">
        ${metric('Tổng khấu trừ', '<span id="deduct">' + money(RG.deductions(d)) + '</span>')}
        ${metric('Tiền cọc dự kiến nhận lại', '<span id="balance">' + money(Math.max(0, RG.deposit(d))) + '</span>')}
        <div id="deposit-shortfall" class="deposit-feedback">${depositShortfall(d)}</div>
        <div id="refund-gap" class="deposit-feedback">${refundGap(d)}</div>
      </div>
      <div class="actions"><button>Lưu đối chiếu</button><button type="button" class="secondary" id="print-deposit">In / lưu PDF</button></div>
    </form></div>`;
}

function depositShortfall(details) {
  const balance = RG.deposit(details);
  return balance < 0 ? metric('Khoản khấu trừ vượt tiền cọc', money(-balance)) : '';
}

function refundGap(details) {
  const gap = RG.refundGap(details);
  if (gap === null) return '<p>Nhập số tiền thực nhận để xem chênh lệch.</p>';
  if (gap === 0) return metric('Chênh lệch', 'Khớp số dư dự kiến');
  return metric(gap < 0 ? 'Thực nhận thấp hơn dự kiến' : 'Thực nhận cao hơn dự kiến', money(Math.abs(gap)));
}

function handoverPhotos(heading, phase) {
  const photos = data.evidence.filter(item => item.phase === phase)
    .sort((a, b) => b.date.localeCompare(a.date));
  return `<section class="card handover-group"><h3>${heading}</h3>
    ${photos.length ? photos.map(photo => evidenceCard(photo, false)).join('') : empty('Chưa có ảnh cho giai đoạn này.')}
  </section>`;
}
const evidencePhases = { 'move-in': 'Nhận phòng', 'move-out': 'Trả phòng', other: 'Chứng từ / khác' };

function evidenceCard(item, canRemove) {
  const phase = evidencePhases[item.phase] || 'Chưa phân loại';
  return `<article class="card evidence-item">
    <img class="photo" src="${esc(item.photo)}" alt="${esc(item.name)}">
    <h3>${esc(item.name)}</h3><small>${esc(item.date)} · ${phase}</small>
    ${item.note ? '<p>' + esc(item.note) + '</p>' : ''}
    ${canRemove ? `<div class="actions">
      <label>Giai đoạn <select data-evidence-phase="${esc(item.id)}">
        ${item.phase ? '' : '<option value="" selected disabled>Chưa phân loại</option>'}
        ${Object.entries(evidencePhases).map(([key, label]) =>
          `<option value="${key}" ${item.phase === key ? 'selected' : ''}>${label}</option>`).join('')}
      </select></label>
      <button class="secondary small" data-remove="evidence" data-id="${esc(item.id)}">Xóa</button>
    </div>` : ''}
  </article>`;
}

function evidence() {
  return title('Hồ sơ bàn giao', 'Ghi tên cùng một hạng mục ở cả hai lần bàn giao để dễ tìm ảnh đối chiếu.') +
    `<div class="card"><form id="evidence-form">
      <div class="grid two">
        ${input('name', 'Hạng mục, ví dụ Tường cạnh cửa', '', 'text', 'required')}
        ${input('date', 'Ngày ghi nhận', today(), 'date', 'required')}
        <div><label for="phase">Giai đoạn</label><select id="phase" name="phase">
          ${Object.entries(evidencePhases).map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}
        </select></div>
        ${input('note', 'Mô tả hiện trạng')}
      </div>
      <label for="evidence-photo">Ảnh JPG / PNG / WebP (tối đa 700 KB)</label>
      <input id="evidence-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" required>
      <div class="actions"><button>Lưu ảnh</button><a class="button secondary" href="#deposit">Mở bảng đối chiếu</a></div>
      <p class="notice">Ảnh lưu trên trình duyệt. Hãy giữ ảnh gốc để đối chiếu khi cần.</p>
    </form></div>
    <section class="section"><h2>Hồ sơ đã lưu</h2><div class="grid two">
      ${data.evidence.map(item => evidenceCard(item, true)).join('') || empty('Chưa có ảnh bàn giao.')}
    </div></section>`;
}
function reminder(){return title('Lịch nhắc nhở','Theo dõi các mốc thuê trọ khi mở ứng dụng.')+`<div class="card"><form id="reminder-form"><div class="grid two">${input('name','Tên công việc','','text','required')}${input('date','Ngày đến hạn',today(),'date','required')}</div><div class="actions"><button>Thêm lịch</button></div></form><div class="notice">MVP chỉ hiển thị lịch trong ứng dụng, chưa gửi email hay thông báo nền.</div></div><section class="section card"><h3>Danh sách công việc</h3>${[...data.reminders].sort((a,b)=>a.date.localeCompare(b.date)).map(r=>`<div class="row"><label class="checkline"><input type="checkbox" data-toggle="${r.id}" ${r.done?'checked':''}> <span style="${r.done?'text-decoration:line-through':''}">${esc(r.name)} · ${esc(r.date)}</span></label><div><span class="tag ${!r.done&&r.date<today()?'high':''}">${r.done?'Đã xong':r.date<today()?'Quá hạn':'Chưa xong'}</span> <button class="secondary small" data-remove="reminders" data-id="${r.id}">Xóa</button></div></div>`).join('')||empty('Chưa có lịch nhắc.')}</section>`}
function dashboard(){const month=new Date().toISOString().slice(0,7), expenses=data.expenses.filter(x=>x.date.startsWith(month)), total=expenses.reduce((a,x)=>a+RG.n(x.amount),0), sums={};expenses.forEach(x=>sums[x.type]=(sums[x.type]||0)+RG.n(x.amount));return title('Tổng quan','Không gian quản lý thuê trọ cá nhân — dữ liệu trên trình duyệt này.')+`<div class="actions"><a class="button" href="#deposit">Mở bảng đối chiếu tiền cọc</a><a class="button secondary" href="#evidence">Ghi ảnh bàn giao</a></div>`+`<div class="grid two">${metric('Chi phí tháng này',money(total))}${metric('Tiền cọc đã ghi nhận',money(data.deposit.amount))}${metric('Phòng đang so sánh',data.rooms.length)}${metric('Việc chưa hoàn thành',data.reminders.filter(x=>!x.done).length)}</div><div class="grid two section"><div class="card"><h3>Cơ cấu chi phí tháng này</h3>${Object.entries(sums).map(([k,v])=>`<div class="row"><small>${esc(k)}</small><strong>${money(v)}</strong></div><div class="bar"><i style="width:${total?v/total*100:0}%"></i></div>`).join('')||empty('Chưa có dữ liệu chi phí.')}<a class="button secondary small" href="#expense">Quản lý chi phí</a></div><div class="card"><h3>Hợp đồng gần nhất</h3>${data.contract?`<div class="metric">${data.contract.count} mục</div><p>${data.contract.high} mục ưu tiên cao · ${esc(data.contract.date.slice(0,10))}</p><button class="secondary small" id="view-saved">Xem kết quả đã lưu</button>`:empty('Chưa lưu kết quả rà soát.')} <a class="button secondary small" href="#check">Rà soát mới</a></div></div><div class="card section"><h3>Lịch sắp tới</h3>${data.reminders.filter(x=>!x.done).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,5).map(x=>`<div class="row"><span>${esc(x.name)}</span><span class="tag">${esc(x.date)}</span></div>`).join('')||empty('Chưa có công việc.')}</div><div class="card section"><h3>Quản lý dữ liệu</h3><p>Dữ liệu MVP chỉ lưu trong trình duyệt. Có thể tải bản sao JSON hoặc xóa toàn bộ.</p><div class="actions"><button class="secondary" id="export">Tải bản sao dữ liệu</button><button class="danger" id="reset">Xóa toàn bộ dữ liệu</button></div></div>`}
function add(collection,values){const row={...values,id:uid()};data[collection].push(row);if(!save()){data[collection].pop();return}render();toast('Đã lưu thành công')}
function bindForm(id,fn){const f=$('#'+id);if(f)f.onsubmit=e=>{e.preventDefault();fn(formData(f),f)}}
function bindDeposit() {
  const form = $('#deposit-form');
  if (!form) return;
  bindForm('deposit-form', values => {
    const previous = data.deposit;
    data.deposit = values;
    if (save()) toast('Đã lưu đối chiếu');
    else data.deposit = previous;
  });
  form.oninput = () => {
    const values = formData(form);
    $('#deduct').textContent = money(RG.deductions(values));
    $('#balance').textContent = money(Math.max(0, RG.deposit(values)));
    $('#deposit-shortfall').innerHTML = depositShortfall(values);
    $('#refund-gap').innerHTML = refundGap(values);
  };
  $('#print-deposit').onclick = () => {
    if (form.reportValidity()) window.print();
  };
}

function bindEvidencePhases() {
  document.querySelectorAll('[data-evidence-phase]').forEach(select => {
    select.onchange = () => {
      const item = data.evidence.find(row => row.id === select.dataset.evidencePhase);
      const previous = item.phase;
      item.phase = select.value;
      if (save()) render();
      else {
        item.phase = previous;
        select.value = previous || '';
      }
    };
  });
}

function render(){const key=location.hash.slice(1)||'home';const pages={home,check,compare,expense,deposit,evidence,reminder,dashboard};const page=pages[key]||home;$('#app').innerHTML=key==='home'||!pages[key]?home():layout(key,page());if(key==='check')bindCheck();bindForm('room-form',v=>add('rooms',v));bindForm('expense-form',v=>add('expenses',v));bindForm('reminder-form',v=>add('reminders',{...v,done:false}));bindDeposit();bindForm('evidence-form',async(v)=>{const f=v.photo;if(!f||!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>700*1024)return toast('Chỉ nhận ảnh JPG/PNG/WebP tối đa 700 KB.');const photo=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)}).catch(()=>null);if(!photo)return toast('Không đọc được ảnh');add('evidence',{name:v.name,date:v.date,note:v.note,phase:v.phase,photo})});if($('#demo-rooms'))$('#demo-rooms').onclick=()=>{const old=[...data.rooms];data.rooms.push(...[[2200000,4500,120000,200000],[2500000,3000,80000,100000],[2800000,2500,100000,0]].map(([rent,elec,water,fee],i)=>({id:uid(),name:'Phòng mẫu '+String.fromCharCode(65+i),rent,elec,water,fee,kwh:100,deposit:rent})));if(save())render();else data.rooms=old};bindEvidencePhases();document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{const k=b.dataset.remove,old=data[k];data[k]=old.filter(x=>x.id!==b.dataset.id);if(save())render();else data[k]=old});document.querySelectorAll('[data-toggle]').forEach(b=>b.onchange=()=>{const r=data.reminders.find(x=>x.id===b.dataset.toggle);r.done=b.checked;if(save())render();else r.done=!b.checked});if($('#view-saved'))$('#view-saved').onclick=()=>{result=data.contract.results;draft='';location.hash='check'};if($('#reset'))$('#reset').onclick=()=>{if(confirm('Xóa toàn bộ dữ liệu RentGuard trên trình duyệt này?')){localStorage.removeItem('rentguard-v1');data=JSON.parse(JSON.stringify(blank));draft='';result=null;render();toast('Đã xóa dữ liệu')}};if($('#export'))$('#export').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='rentguard-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}}
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)});render();
