import { Trophy } from 'lucide-react';
import React from 'react';

export const CompletionCertificate = ({ employee, cycleName, avgScore, goals }) => {
  const handlePrint = () => {
    const year = cycleName || new Date().getFullYear();
    const win = window.open('', '_blank');
    const html = `<!doctype html>
    <html>
    <head>
      <meta charset="utf-8" />
      <title>Certificate — ${employee?.name}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700&display=swap');
        * { box-sizing: border-box; }
        body { font-family: 'Plus Jakarta Sans', sans-serif; background: #fff; padding: 40px; }
        .cert { width: 760px; margin: 0 auto; padding: 40px; border: 8px solid #4F46E5; border-radius: 18px; text-align: center; }
        .logo { color: #4F46E5; font-weight: 700; font-size: 28px; }
        .title { font-size: 22px; color: #6B7280; margin-top: 8px; }
        .recipient { font-size: 32px; font-weight: 700; color: #111827; margin: 18px 0; }
        .meta { color: #6B7280; margin-bottom: 18px; }
        .footer { margin-top: 28px; display:flex; justify-content:space-between; align-items:center; }
        .seal { background:#4F46E5;color:white;padding:12px 18px;border-radius:8px;font-weight:700 }
      </style>
    </head>
    <body>
      <div class="cert">
        <div class="logo">GoalFlow</div>
        <div class="title">Certificate of Achievement</div>
        <div class="recipient">${employee?.name}</div>
        <div class="meta">For outstanding performance in ${year}<br/>Average Q4 Score: ${avgScore}%</div>
        <div style="text-align:left;margin-top:20px">
          <strong>Goals:</strong>
          <ul>
            ${goals.map(g => `<li>${g.title} — ${g.achievements?.find(a=>a.quarter==='Q4')?.progressScore ?? 'N/A'}%</li>`).join('')}
          </ul>
        </div>
        <div class="footer">
          <div class="seal">GoalFlow</div>
          <div style="text-align:right;color:#9CA3AF;font-size:12px">Verified · ${new Date().toLocaleDateString()}</div>
        </div>
      </div>
      <script>window.onload = function(){ window.print(); setTimeout(()=>window.close(),500); };</script>
    </body>
    </html>`;

    win.document.write(html);
    win.document.close();
  };

  return (
    <button onClick={handlePrint} className="text-sm px-3 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 inline-flex items-center gap-1.5">
      <Trophy size={14} /> Download Certificate
    </button>
  );
};

export default CompletionCertificate;
