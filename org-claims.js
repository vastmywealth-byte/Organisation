/* ============================================================
   org-claims.js  —  add-on for the organisation app (index.html), loaded AFTER org-extra.js

   HOW TO INSTALL: save next to index.html and add ONE line just before </body>, after org-extra.js:
       <script src="org-claims.js"></script>
   Then replace sw.js with the new one (org-v11) so phones pick up the update.

   What it adds (Leads tab, on YOUR OWN customers' leads that were sent to a DSA / lender):
     * "Customer got the loan" button: amount, date, optional reference. This is a CLAIM, not business yet.
     * The lead then shows "Reported - waiting for confirmation". Edit or withdraw it until it is confirmed.
     * Confirmed automatically when the lender reports the same amount, or by Vast My Wealth. A different lender amount
       shows as "being checked".
   ============================================================ */
(function () {
  if (typeof leadBody !== 'function' || typeof renderLeads !== 'function') return;

  var CL = { by: {}, loaded: false, loading: false };

  function load(force) {
    if (CL.loading || (CL.loaded && !force)) return;
    CL.loading = true;
    api('orgClaimList').then(function (r) {
      CL.loading = false;
      if (!r || !r.success) return;
      CL.by = {}; (r.claims || []).forEach(function (c) {
        var p = CL.by[c.leadId];       // keep the open one, else the newest
        if (!p || c.status === 'Awaiting' || c.status === 'Mismatch' || (p.status !== 'Awaiting' && p.status !== 'Mismatch' && (c.claimedAt || 0) > (p.claimedAt || 0))) CL.by[c.leadId] = c;
      });
      CL.loaded = true;
      if (document.getElementById('llist')) renderLeads();
    }).catch(function () { CL.loading = false; });
  }

  function eligible(l) {
    if (!l.mine) return false;
    if (l.dsaCategory === 'Disbursed' || l.dsaCategory === 'Rejected') return false;
    return l.state === 'Sent to DSA' || l.dsaCategory === 'Processing' || l.dsaCategory === 'Follow-up';
  }

  var _body = leadBody;
  leadBody = function (l) {
    var h = _body(l);
    if (!eligible(l) && !CL.by[l.leadId]) return h;
    var c = CL.by[l.leadId], x = '<div class="pitch" style="margin-top:8px">';
    if (c && c.status === 'Awaiting') {
      x += '<b>You reported ' + inr(c.amount) + ' disbursed' + (c.date ? ' on ' + esc(c.date) : '') + '.</b> Waiting for confirmation from the lender / Vast My Wealth. Business is counted only after that.' +
        '<div class="acts" style="margin-top:8px"><button class="btn btn-line btn-sm" data-claim="' + escA(l.leadId) + '">Edit</button><button class="btn btn-line btn-sm" data-claimx="' + escA(l.leadId) + '">Withdraw</button></div>';
    } else if (c && c.status === 'Mismatch') {
      x += '<b>You reported ' + inr(c.amount) + '.</b> The lender has reported a different amount; Vast My Wealth is checking and will confirm.' +
        '<div class="acts" style="margin-top:8px"><button class="btn btn-line btn-sm" data-claim="' + escA(l.leadId) + '">Edit amount</button></div>';
    } else if (c && c.status === 'Confirmed') {
      x += '<b>✓ Disbursal confirmed</b> — ' + inr(c.amount) + '.';
    } else if (eligible(l)) {
      if (c && c.status === 'Rejected') x += '<div class="sub" style="margin-bottom:6px">Your earlier report was not accepted' + (c.note ? ': ' + esc(c.note) : '') + '.</div>';
      x += 'Customer got the loan? Tell us the amount so it is confirmed quickly.' +
        '<div class="acts" style="margin-top:8px"><button class="btn btn-gold btn-sm" data-claim="' + escA(l.leadId) + '">Customer got the loan</button></div>';
    } else return h;
    x += '</div>';
    var k = h.lastIndexOf('</div>');           // put it inside the lead-body, before its closing tag
    return k < 0 ? h + x : h.slice(0, k) + x + h.slice(k);
  };

  var _render = renderLeads;
  renderLeads = function () { _render(); if (!CL.loaded) load(); };

  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  function openClaim(l) {
    var c = CL.by[l.leadId], edit = c && (c.status === 'Awaiting' || c.status === 'Mismatch');
    openSheet('<h3>Customer got the loan — ' + esc(l.name) + '</h3>' +
      '<div class="sub" style="margin-bottom:10px">' + esc(l.product) + ' · applied for ' + fmtAmt(l.loanAmount) + '. Enter what was actually disbursed.</div>' +
      '<div class="field"><label>Disbursed amount (₹)</label><input id="clAmt" type="number" inputmode="numeric" value="' + (edit ? c.amount : '') + '" placeholder="e.g. 1500000"></div>' +
      '<div class="field"><label>Disbursal date</label><input id="clDt" type="date" max="' + today() + '" value="' + (edit && c.date ? c.date : today()) + '"></div>' +
      '<div class="field"><label>Reference (optional)</label><input id="clRef" maxlength="300" value="' + escA(edit ? c.reference || '' : '') + '" placeholder="Loan account no., bank SMS, sanction letter details…"></div>' +
      '<div class="sub" style="margin-bottom:10px">This is a report, not business yet. It is confirmed when the lender reports the same amount, or by Vast My Wealth. A wrong report can be rejected.</div>' +
      '<button class="btn btn-gold btn-block" id="clGo">' + (edit ? 'Update report' : 'Send report') + '</button>');
    $('clGo').onclick = function () {
      var a = $('clAmt').value, d = $('clDt').value;
      if (!a || Number(a) < 1000) return toast('Enter the disbursed amount', true);
      if (!d) return toast('Pick the disbursal date', true);
      busy($('clGo'), 'Sending…', function () {
        return api('orgClaimSubmit', { leadId: l.leadId, amount: a, date: d, reference: $('clRef').value.trim() }).then(function (r) {
          if (!r.success) return toast(r.error || 'Failed', true);
          toast('Reported. We will confirm it shortly.'); closeSheet();
          CL.loaded = false; load(true); refreshNow().then(function () { renderLeads(); });
        });
      }).catch(function (e) { toast(e.message, true); });
    };
  }

  $('main').addEventListener('click', function (e) {
    var b = e.target.closest('[data-claim]');
    if (b) { var l = leadById(b.getAttribute('data-claim')); if (l) openClaim(l); return; }
    b = e.target.closest('[data-claimx]');
    if (b) {
      var id = b.getAttribute('data-claimx');
      if (!confirm('Withdraw this report?')) return;
      busy(b, 'Withdrawing…', function () {
        return api('orgClaimWithdraw', { leadId: id }).then(function (r) {
          if (!r.success) return toast(r.error || 'Failed', true);
          toast('Withdrawn'); CL.loaded = false; load(true);
        });
      }).catch(function (er) { toast(er.message, true); });
    }
  });
})();
