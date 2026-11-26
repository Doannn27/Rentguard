(function(root){'use strict';
const {quote} = typeof module !== 'undefined' && module.exports
  ? require('./kavanah/contract-excerpt.js') : root.KavanahContractExcerpt;
const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
const rules=[
['R01','Tiền đặt cọc','cao',/khong (duoc )?(hoan|tra) (lai )?(tien )?coc|mat (toan bo )?(tien )?coc|giu (toan bo )?(tien )?coc/,'Điều kiện mất cọc có phân biệt lý do và trách nhiệm của hai bên không?'],
['R02','Thay đổi giá thuê','cao',/tang gia.*(bat ky|khong can|don phuong)|thay doi gia.*(bat ky|khong can)/,'Giá thuê có cố định trong kỳ thuê và cần báo trước bao lâu khi thay đổi?'],
['R03','Chấm dứt hợp đồng','cao',/(duoi|buoc|yeu cau).*chuyen di|cham dut.*(bat ky|khong can bao)/,'Điều kiện chấm dứt và thời hạn báo trước của mỗi bên là gì?'],
['R04','Giấy tờ cá nhân','cao',/(giu|nop|giao).*?(cccd|can cuoc|chung minh|cmnd|ho chieu).*?(goc|ban chinh)|giu.*(cccd|can cuoc|cmnd)/,'Có thể chỉ xuất trình hoặc cung cấp bản sao thay vì giao giấy tờ gốc không?'],
['R05','Chi phí phát sinh','vua',/phu phi|phi phat sinh|cac khoan phi khac|theo thong bao/,'Danh sách phí, đơn giá và điều kiện thay đổi được xác định như thế nào?'],
['R06','Sửa chữa','vua',/(ben thue|nguoi thue).*?(moi|toan bo).*?(sua chua|hu hong)|tu chiu.*sua chua/,'Ai chịu chi phí sửa chữa do hao mòn tự nhiên hoặc lỗi có sẵn?'],
['R07','Bồi thường tài sản','vua',/boi thuong.*(toan bo|moi|gap)|phat.*(gap|moi)/,'Căn cứ định giá và chứng từ của khoản bồi thường là gì?'],
['R08','Quyền vào phòng','cao',/(chu tro|ben cho thue).*?(vao phong|kiem tra phong).*?(bat ky|khong can)/,'Chủ trọ có phải thông báo trước và được người thuê đồng ý khi vào phòng không?'],
['R09','Hạn chế khách','vua',/cam.*(khach|ban be)|khong duoc.*(khach|ban be)/,'Quy định khách đến thăm cụ thể và có ngoại lệ nào không?'],
['R10','Khoản phạt','vua',/phat tien|tien phat|phat vi pham/,'Mức phạt, trường hợp áp dụng và căn cứ tính được ghi rõ chưa?'],
['R11','Chưa tìm thấy thông tin tiền cọc','vua',/dat coc|tien coc|ky quy/,'Số tiền cọc, hạn hoàn trả và điều kiện khấu trừ là gì?',true],
['R12','Chưa tìm thấy thông tin giá thuê','vua',/gia thue|tien thue|tien phong/,'Giá thuê và kỳ thanh toán cụ thể là bao nhiêu?',true],
['R13','Chưa tìm thấy thông tin điện nước','vua',/tien dien|gia dien|tien nuoc|gia nuoc|dien nuoc/,'Đơn giá điện, nước, cách ghi chỉ số và cách chia phí là gì?',true],
['R14','Chưa tìm thấy thời hạn thuê','vua',/thoi han|ngay bat dau|tu ngay|den ngay|thang thue/,'Ngày bắt đầu, kết thúc và điều kiện gia hạn là gì?',true],
['R15','Chưa tìm thấy điều kiện báo trước','vua',/bao truoc|thong bao truoc/,'Mỗi bên phải báo trước bao lâu khi muốn kết thúc thuê?',true],
['R16','Chưa tìm thấy bàn giao','vua',/ban giao|hien trang|danh sach tai san/,'Có biên bản bàn giao, danh sách tài sản và chỉ số công tơ không?',true],
['R17','Chưa tìm thấy thông tin tranh chấp','vua',/tranh chap|thuong luong|hoa giai/,'Hai bên sẽ trao đổi và xử lý bất đồng bằng cách nào?',true],
['R18','Chưa tìm thấy thông tin sửa chữa','vua',/sua chua|bao tri|bao duong/,'Trách nhiệm bảo trì, sửa chữa và thời hạn xử lý thuộc về ai?',true],
['R19','Chưa tìm thấy điều kiện hoàn cọc','cao',/hoan (lai )?(tien )?coc|tra (lai )?(tien )?coc|hoan tra[^.!?;\n]*coc/,'Khi nào tiền cọc được hoàn lại và khoản nào có thể khấu trừ?',true],
['R20','Chưa tìm thấy thông tin thanh toán','vua',/thanh toan|chuyen khoan|tien mat/,'Phương thức thanh toán và cách xác nhận đã nhận tiền là gì?',true]
];
function analyze(text) {
  const source = String(text ?? '');
  if (!source.trim()) return [];
  const chunks = source.split(/\r?\n(?:[^\S\r\n]*\r?\n)+|(?<=[.!?;])\s+|\r?\n(?=[^\S\r\n]*(?:Điều\s+\d|\d+[.)]\s))/iu)
    .map(chunk => chunk.replace(/[^\S\r\n]*\r?\n[^\S\r\n]*/g, ' ').trim())
    .filter(Boolean);
  const normalized = normalize(chunks.join('\n'));
  const potentialRefund = normalized.replace(
    /\bkhong\s+(?:(?:duoc|the|phai)\s+)?(?:hoan(?:\s+tra)?|tra)(?:\s+lai)?\s+(?:tien\s+)?coc\b/g,
    ''
  );
  return rules.flatMap(([id, title, severity, pattern, question, missing]) => {
    const flag = {id, title, severity, question};
    if (missing) {
      const content = id === 'R19' ? potentialRefund : normalized;
      return pattern.test(content) ? [] : [{
        ...flag, quote: 'Chưa tìm thấy từ khóa tương ứng trong văn bản trích xuất.', missing: true
      }];
    }
    for (const chunk of chunks) {
      const block = chunk.normalize('NFC').trim();
      const clause = normalize(block);
      const candidate = id === 'R04' ? clause.replace(
        /\bkhong\s+(?:(?:duoc|can|phai)\s+)*(?:(?:yeu cau|bat buoc)\s+)?(?:giu|nop|giao)\b[^,;.!?]*/g,
        phrase => ' '.repeat(phrase.length)
      ) : clause;
      const focus = pattern.exec(candidate);
      if (focus) return [{...flag, quote: quote(block, focus), missing: false}];
    }
    return [];
  }).sort((a, b) => (a.severity === 'cao' ? 0 : 1) - (b.severity === 'cao' ? 0 : 1));
}
const n=v=>Math.max(0,Number.isFinite(Number(v))?Number(v):0);
const cost=r=>n(r.rent)+n(r.kwh)*n(r.elec)+n(r.water)+n(r.fee);
const deductions = details => n(details.unpaid) + n(details.repair) + n(details.other);
const deposit = details => n(details.amount) - deductions(details);
function refundGap(details) {
  if (details.actualRefund == null || String(details.actualRefund).trim() === '') return null;
  return n(details.actualRefund) - Math.max(0, deposit(details));
}
root.RG={rules,analyze,n,cost,deposit,deductions,refundGap,normalize};if(typeof module!=='undefined')module.exports=root.RG;
})(typeof globalThis!=='undefined'?globalThis:window);
