// Emit ASCII PDF content so xref offsets are byte offsets.
export function invoicePDF(invoice, time) {
  const escape = value => String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
    .replace(/[^ -~]/g,'?').replace(/[()\\]/g,'\\$&');
  const line = (x,y,size,value,color='.15 .14 .22') =>
    `BT /F1 ${size} Tf ${color} rg ${x} ${y} Td (${escape(value)}) Tj ET\n`;
  const purple = '.45 .4 .94';
  const date = time == null ? '-' : new Date(time).toLocaleDateString('id-ID',{timeZone:'Asia/Jakarta'});
  const body = [
    purple+' rg 0 718 595 124 re f\n', line(44,780,24,'PTC Engage','1 1 1'),
    line(44,748,12,'INVOICE    /    SIMULASI','1 1 1'),
    line(44,664,18,invoice.code),line(440,664,12,date),
    line(44,600,11,'DITAGIHKAN KEPADA',purple),line(44,572,15,invoice.name.slice(0,55)),
    line(44,509,11,'EVENT',purple),line(44,481,13,invoice.event.slice(0,65)),
    line(44,429,11,'PAKET  /  1 TIKET',purple),line(44,401,13,invoice.pack.slice(0,65)),
    '.95 .94 1 rg 36 279 523 72 re f\n',line(50,309,14,'TOTAL DIBAYAR'),
    line(310,306,20,'Rp '+Number(invoice.amount).toLocaleString('id-ID'),purple),
    line(44,80,11,'Dokumen demo. Tidak berlaku sebagai bukti pembayaran resmi.')
  ].join('');
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${body.length} >>\nstream\n${body}endstream`];
  let pdf = '%PDF-1.4\n', xref = 'xref\n0 6\n0000000000 65535 f \n';
  objects.forEach((obj,i) => {
    xref += String(pdf.length).padStart(10,'0')+' 00000 n \n';
    pdf += `${i+1} 0 obj\n${obj}\nendobj\n`;
  });
  return new Blob([pdf,xref,'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF\n'],{type:'application/pdf'});
}

export function downloadInvoice(invoice,time) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(invoicePDF(invoice,time));
  a.download = invoice.code+'.pdf';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
