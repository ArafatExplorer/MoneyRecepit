const ADMIN_PASS = "1234"; // Delete Password

function getDMY() {
    const now = new Date();
    const d = String(now.getDate()).padStart(2, '0');
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const y = now.getFullYear();
    const t = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    return { full: `${d}-${m}-${y} at ${t}`, short: `${d}-${m}-${y}` };
}

function toWords(num) {
    const a = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
    const b = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
    let n = ('000000000' + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
    if (!n) return ''; 
    let str = (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + ' Crore ' : '';
    str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + ' Lakh ' : '';
    str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + ' Thousand ' : '';
    str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + ' Hundred ' : '';
    str += (n[5] != 0) ? (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) + ' ' : '';
    return "Total Amount : " + str.trim() + " Taka Only";
}

function saveData() {
    const dt = getDMY();
    const orderNo = 'RTS' + Math.floor(10000000 + Math.random() * 90000000);
    const item = {
        id: Date.now(),
        orderNo: orderNo,
        name: document.getElementById('in_name').value || 'Walking Customer',
        mobile: document.getElementById('in_mobile').value || 'N/A',
        prod: document.getElementById('in_prod').value || 'N/A',
        qty: document.getElementById('in_qty').value || 1,
        amount: document.getElementById('in_amount').value || 0,
        mode: document.getElementById('in_mode').value,
        trxNote: document.getElementById('in_trx_note').value || 'N/A',
        fullDate: dt.full,
        shortDate: dt.short
    };

    let db = JSON.parse(localStorage.getItem('real_tech_final_logs') || '[]');
    db.unshift(item);
    localStorage.setItem('real_tech_final_logs', JSON.stringify(db));

    // Clear Form
    ['in_name','in_mobile','in_prod','in_amount','in_trx_note'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('in_qty').value = 1;

    renderTable();
}

function deleteLog(id) {
    const pass = prompt("Enter Admin Password to delete:");
    if(pass === ADMIN_PASS) {
        let db = JSON.parse(localStorage.getItem('real_tech_final_logs') || '[]');
        db = db.filter(item => item.id !== id);
        localStorage.setItem('real_tech_final_logs', JSON.stringify(db));
        renderTable();
    } else {
        alert("Incorrect Password!");
    }
}

function renderTable() {
    const db = JSON.parse(localStorage.getItem('real_tech_final_logs') || '[]');
    const tbody = document.getElementById('list-body');
    tbody.innerHTML = db.map(r => `
        <tr>
            <td>${r.shortDate}</td>
            <td><strong>${r.orderNo}</strong></td>
            <td>${r.name}</td>
            <td>Tk ${r.amount}</td>
            <td>
                <button class="btn-pdf" onclick="exportPDF(${r.id})">PDF</button>
                <button class="btn-del" onclick="deleteLog(${r.id})">DEL</button>
            </td>
        </tr>
    `).join('');
}

async function exportPDF(id) {
    const db = JSON.parse(localStorage.getItem('real_tech_final_logs') || '[]');
    const r = db.find(i => i.id === id);

    // Fill PDF template
    document.getElementById('pdf_bc').innerText = `*${r.orderNo}*`;
    document.getElementById('pdf_on_sub').innerText = r.orderNo;
    document.getElementById('pdf_on_val').innerText = r.orderNo;
    document.getElementById('pdf_name').innerText = r.name;
    document.getElementById('pdf_mob').innerText = r.mobile;
    document.getElementById('pdf_date').innerText = r.fullDate;
    document.getElementById('pdf_total_bold').innerText = `Tk ${r.amount}`;
    document.getElementById('pdf_p_desc').innerText = r.prod;
    document.getElementById('pdf_p_qty').innerText = r.qty;
    document.getElementById('pdf_pay_date').innerText = r.fullDate;
    document.getElementById('pdf_pay_mode').innerText = r.mode;
    document.getElementById('pdf_pay_amt').innerText = `Tk ${r.amount}`;
    document.getElementById('pdf_trx_note_val').innerText = r.trxNote;
    document.getElementById('pdf_words').innerText = toWords(r.amount);

    const { jsPDF } = window.jspdf;
    const element = document.getElementById('receipt-capture');
    
    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    pdf.addImage(imgData, 'PNG', 0, 0, 210, 297);
    pdf.save(`Receipt_${r.orderNo}.pdf`);
}

// Initial Render
renderTable();