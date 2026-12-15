/* ============================================================
   org-mela.js  —  add-on for the organisation app (index.html), loaded AFTER org-creatives.js

   HOW TO INSTALL: save next to index.html and add ONE line just before </body>, after org-creatives.js:
       <script src="org-mela.js"></script>
   Then replace sw.js with the new one so phones pick up the update.

   What it adds: a "Loan Mela" tab for every partner login (Mela Mitra or regular partner; not for support logins).
     * the earning message (rates come from the server, so they always match the real payout rules) and a clearly labelled example
     * the person's own Loan Mela link with Copy, WhatsApp and Share buttons
     * how many people opened their link, applied on a lender page, were disbursed / activated, or rejected
     * earnings in three stages: waiting for the lender's payment, payable in the next payout, paid
     * a short "you can always grow" card that leads to the Team tab
   It re-uses the app's own helpers ($, esc, escA, toast, api, go, ME).
   ============================================================ */
(function () {
  if (typeof go !== 'function' || typeof buildShell !== 'function') return;

  function E(s) { return typeof esc === 'function' ? esc(s) : String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function A(s) { return typeof escA === 'function' ? escA(s) : E(s).replace(/'/g, '&#39;'); }
  function R(n) { return '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN'); }
  function D(ts) { return ts ? new Date(ts).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : ''; }
  function say(m, bad) { if (typeof toast === 'function') toast(m, !!bad); }
  function ok() { return !!(window.ME && ME.seat && ME.seat.role !== 'Support'); }

  var MT = { data: null };

  /* ---------- tab ---------- */
  function addTab() {
    var nav = $('nav');
    if (!nav || !ok() || nav.querySelector('[data-nav="mela"]')) return;
    var b = document.createElement('button'); b.setAttribute('data-nav', 'mela'); b.textContent = 'Loan Mela';
    nav.insertBefore(b, nav.querySelector('[data-nav="me"]') || null);
  }
  var _bs = buildShell;
  buildShell = function () { _bs(); addTab(); };
  var _go = go;
  go = function (tab, force, soft) {
    if (tab !== 'mela') return _go(tab, force, soft);
    if (soft) return;
    TAB = 'mela';
    document.querySelectorAll('#nav button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-nav') === 'mela'); });
    window.scrollTo(0, 0);
    $('main').innerHTML = '<div class="sub" style="padding:20px 0">Loading…</div>';
    view();
  };

  /* ---------- screen ---------- */
  function box(v, l) { return '<div class="stat"><b>' + v + '</b><span>' + l + '</span></div>'; }
  function copy(text) {
    try { navigator.clipboard.writeText(text).then(function () { say('Link copied'); }, function () { prompt('Copy this link', text); }); }
    catch (e) { prompt('Copy this link', text); }
  }
  function statusTag(s) {
    var good = /^(disbursed|activated)$/i.test(s), bad = /^rejected$/i.test(s);
    return '<span class="tag ' + (good ? 'ok' : bad ? 'bad' : 'warn') + '">' + E(s) + '</span>';
  }

  function render(r) {
    var shareText = 'Loans and credit cards from many lenders in one place. Check your eligibility here: ' + r.link;
    var h = '';
    h += '<div class="card" style="margin-top:12px;border:1.5px solid var(--gold)">' +
      '<div class="name" style="font-size:18px">🎉 Earn with Loan Mela</div>' +
      '<div class="sub" style="margin:6px 0 10px">Share your link with friends and family. When they take a loan or card through it, you earn.</div>' +
      '<div class="stats">' + box(r.ilPct + '%', 'on every instant loan disbursed') + box(R(r.ccFlat), 'on every credit card activated') + '</div>' +
      '<div class="sub" style="margin-top:8px"><b>Monthly earning opportunity:</b> ' + E(r.example) + ' ' +
      'Paid in the monthly payout by the 15th of the next month, after we receive the commission from the lender.</div></div>';

    h += '<div class="sec">Your Loan Mela link</div><div class="card">' +
      '<div style="word-break:break-all;font-weight:600;padding:10px;border:1px dashed var(--line);border-radius:10px;background:var(--panel-2)" id="mtLink">' + E(r.link) + '</div>' +
      '<div class="acts" style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">' +
      '<button class="btn btn-gold btn-sm" id="mtCopy">Copy link</button>' +
      '<a class="btn btn-line btn-sm" id="mtWa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(shareText) + '">WhatsApp</a>' +
      (navigator.share ? '<button class="btn btn-line btn-sm" id="mtShare">Share…</button>' : '') + '</div>' +
      '<div class="sub" style="margin-top:8px">Every enquiry through this link is recorded under your ID ' + E(r.code) + '.' +
      (document.querySelector('#nav [data-nav="biz"]') ? ' Ready-made pictures to post are under <b>Biz Tool</b> &gt; Creatives.' : '') + '</div></div>';

    if (r.waLink) {
      var waText = 'Loans and credit cards from many lenders in one place. Tap to chat with us on WhatsApp: ' + r.waLink;
      h += '<div class="sec">Your WhatsApp link</div><div class="card">' +
        '<div style="word-break:break-all;font-weight:600;padding:10px;border:1px dashed var(--line);border-radius:10px;background:var(--panel-2)" id="mtWaLink">' + E(r.waLink) + '</div>' +
        '<div class="acts" style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">' +
        '<button class="btn btn-gold btn-sm" id="mtWaCopy">Copy link</button>' +
        '<a class="btn btn-line btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(waText) + '">Share on WhatsApp</a></div>' +
        '<div class="sub" style="margin-top:8px">Friends who tap this open a WhatsApp chat with us and get the Loan Mela offers. We follow up with them on WhatsApp, and they are recorded under your ID ' + E(r.code) + '.</div></div>';
    }

    var c = r.counts || {};
    h += '<div class="sec">Your customers</div><div class="stats">' + box(c.leads || 0, 'Opened your link') + box(c.applied || 0, 'Went to a lender') + box(c.success || 0, 'Disbursed / activated') + '</div>';
    if (c.rejected) h += '<div class="sub" style="margin-top:6px">' + c.rejected + ' rejected by the lender.</div>';

    h += '<div class="sec">Your earnings</div><div class="stats">' + box(R(r.expected), 'Waiting for the lender to pay us') + box(R(r.payable), 'In your next payout') + box(R(r.paid), 'Paid') + '</div>' +
      '<div class="sub" style="margin-top:6px">Amounts are after TDS. Before your first payout we will ask for your PAN and bank details.</div>';

    if ((r.earnings || []).length) {
      h += '<div class="sec">Earnings so far</div><div class="card">' + r.earnings.map(function (x) {
        return '<div class="row"><span>' + E(x.product) + (x.lender ? ' · ' + E(x.lender) : '') + '<div class="sub">' + E(x.basis) + (x.stage ? ' · ' + E(x.stage) : '') + '</div></span><b>' + R(x.earning) + '</b></div>';
      }).join('') + '</div>';
    }

    h += '<div class="sec">Recent customers</div>';
    h += (r.leads || []).length ? '<div class="card">' + r.leads.map(function (l) {
      return '<div class="row"><span>' + E(l.name || 'Customer') + ' <span class="sub">' + E(l.mobile) + '</span><div class="sub">' + E(l.product) + (l.lender ? ' · ' + E(l.lender) : '') + (l.card ? ' · ' + E(l.card) : '') + (l.when ? ' · ' + D(l.when) : '') + '</div></span>' + statusTag(l.status) + '</div>';
    }).join('') + '</div>' : '<div class="card sub">No one has used your link yet. Share it on WhatsApp or post it to get started.</div>';

    h += '<div class="sec">You can always grow</div><div class="card"><div class="sub">' +
      (r.isMela ? 'As a Mela Mitra you already have the same app as our main partners. ' : '') +
      'When you add team members and your business grows, your position moves up step by step. The Team tab shows how, and this same app then shows your team, their business and your position.</div>' +
      '<div class="acts" style="margin-top:10px"><button class="btn btn-line btn-sm" id="mtTeam">Open Team tab</button></div></div>';

    h += '<details class="card" style="margin-top:12px"><summary style="cursor:pointer;font-weight:600">Rules</summary><ol style="padding-left:18px;margin:8px 0 0">' +
      (r.terms || []).map(function (t) { return '<li class="sub" style="margin:6px 0">' + E(t) + '</li>'; }).join('') + '</ol></details>';

    $('main').innerHTML = h;
    $('mtCopy').onclick = function () { copy(r.link); };
    if ($('mtWaCopy')) $('mtWaCopy').onclick = function () { copy(r.waLink); };
    if ($('mtShare')) $('mtShare').onclick = function () { navigator.share({ title: 'Loan Mela', text: shareText, url: r.link }).catch(function () {}); };
    $('mtTeam').onclick = function () { go('team'); };
  }

  function view() {
    api('orgMela').then(function (r) {
      if (!r || !r.success) { $('main').innerHTML = '<div class="err">' + E((r && r.error) || 'Could not load. Please try again.') + '</div>'; return; }
      MT.data = r; render(r);
    }).catch(function (e) { $('main').innerHTML = '<div class="err">' + E(e.message || e) + '</div>'; });
  }

  // if the shell was already built before this file loaded (rare), add the tab now
  if (typeof SHELL_BUILT !== 'undefined' && SHELL_BUILT) addTab();
})();
