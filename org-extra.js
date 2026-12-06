/* ============================================================
   org-extra.js  —  add-on for the organisation app (index.html), loaded AFTER org-ranks.js

   HOW TO INSTALL: save next to index.html and add ONE line just before </body>, after org-ranks.js:
       <script src="org-extra.js"></script>
   Then replace sw.js with the new one (org-v9) so phones pick up the update.

   What it adds:
     * Team: an expandable tree of YOUR downline (any rank sees only their own people), with business, rank and months
       below target on every row, "+ Add below" on people who can recruit, and Move. Two Zonals under a Zonal simply show
       as a Zonal inside a Zonal's tree.
     * A shorter "Add team member" form (name, mobile, e-mail). Who they report to is filled in from the row you tapped.
     * A "Biz Tool" tab for Partners and Relationship Managers (and anyone who still holds an active plan):
       your plan, your exclusive leads with "release to pool", and subscribe / renew with Razorpay.
   It re-uses the app's own helpers ($, esc, escA, inr, fmtAmt, fmtDate, toast, busy, api, openSheet, closeSheet, seatOptions, refreshNow, go).
   ============================================================ */
(function () {
  if (typeof viewTeam !== 'function' || typeof go !== 'function' || typeof buildShell !== 'function') return;

  var EX = { open: {}, q: '', seeded: false, biz: null };

  /* ===================== TEAM TREE ===================== */
  function selfNode() {
    var s = ME.seat;
    return { code: s.code, name: s.name, role: s.role, rankKey: s.rankKey, status: 'Active', canRecruit: !!ME.recruitUnlocked, parent: '', self: true, territory: s.territory || '' };
  }
  function kidsMap(list) {
    var codes = {}; list.forEach(function (s) { codes[s.code] = 1; });
    var root = ME.seat.code, kids = {};
    list.forEach(function (s) {
      var p = (s.parent && codes[s.parent]) ? s.parent : root;      // anyone whose parent is outside the list hangs under you
      if (s.code === root) return;
      (kids[p] = kids[p] || []).push(s);
    });
    return kids;
  }
  function countBelow(kids, code) { var n = 0; (kids[code] || []).forEach(function (c) { n += 1 + countBelow(kids, c.code); }); return n; }
  function matches(s, q) { return (String(s.code) + ' ' + String(s.name || '') + ' ' + String(s.mobile || '') + ' ' + String(s.role || '')).toLowerCase().indexOf(q) !== -1; }

  function node(s, kids, shown, force) {
    var ch = (kids[s.code] || []).filter(function (c) { return !shown || shown[c.code]; });
    var hasKids = (kids[s.code] || []).length > 0;
    var open = force || !!EX.open[s.code];
    var support = s.isSupport || s.role === 'Support';
    var tag = s.self ? ' <span class="tag">You</span>' : s.status === 'Active' ? '' : s.status === 'Vacant' ? ' <span class="tag warn">Open</span>' : ' <span class="tag bad">' + esc(s.status) + '</span>';
    var n = countBelow(kids, s.code);
    var info = [];
    if (!s.self && s.mobile) info.push(esc(s.mobile) + (s.lastLogin ? ' · last login ' + fmtDate(s.lastLogin) : ' · never logged in'));
    if (!s.self && !support) info.push('Last month ' + fmtAmt(s.business || 0) + (s.monthsBelow ? ' · <b style="color:var(--warn)">' + s.monthsBelow + ' mo below target</b>' : ''));
    var canAdd = s.self ? (ME.canRecruit || []).length > 0 : s.canRecruit === true;
    var acts = '';
    if (canAdd) acts += '<button class="btn btn-gold btn-sm" data-xadd="' + escA(s.code) + '">+ Add below</button>';
    if (!s.self) acts += '<button class="btn btn-line btn-sm" data-mv="' + escA(s.code) + '">Move…</button>';
    return '<div class="card" style="margin:6px 0;padding:10px"><div style="display:flex;gap:8px;align-items:flex-start">' +
      '<button class="btn btn-line btn-sm" style="padding:4px 9px;visibility:' + (hasKids ? 'visible' : 'hidden') + '" data-xtog="' + escA(s.code) + '">' + (open ? '▾' : '▸') + '</button>' +
      '<div style="flex:1;min-width:0"><div class="name">' + esc(s.name || '(open position)') + tag + '</div>' +
      '<div class="sub">' + esc(s.role || '') + (s.territory ? ' · ' + esc(s.territory) : '') + ' · ' + esc(s.code) + (hasKids ? ' · ' + n + ' below' : '') + '</div>' +
      info.map(function (x) { return '<div class="sub">' + x + '</div>'; }).join('') +
      (acts ? '<div class="acts" style="margin-top:8px">' + acts + '</div>' : '') + '</div></div></div>' +
      (open && ch.length ? '<div style="margin-left:8px;padding-left:6px;border-left:2px solid var(--line)">' + ch.map(function (c) { return node(c, kids, shown, force); }).join('') + '</div>' : '');
  }

  function drawTree() {
    var box = $('xTree'); if (!box) return;
    var list = CACHE.team || [], kids = kidsMap(list), me = selfNode(), shown = null, force = false;
    if (EX.q) {
      shown = {}; force = true; shown[me.code] = 1;
      var by = {}; list.forEach(function (s) { by[s.code] = s; });
      list.forEach(function (s) {
        if (!matches(s, EX.q)) return;
        var c = s.code, g = 0;
        while (c && c !== me.code && !shown[c] && g++ < 50) { shown[c] = 1; c = by[c] ? by[c].parent : ''; }
      });
    }
    box.innerHTML = node(me, kids, shown, force) || '';
    if (!list.length) box.innerHTML += '<div class="sub" style="padding:14px 0">Your team is empty.' + (ME.canRecruit.length ? ' Use “+ Add below” to add your first team member.' : '') + '</div>';
    else if (EX.q && list.filter(function (s) { return matches(s, EX.q); }).length === 0) box.innerHTML += '<div class="sub" style="padding:10px 0">Nobody matches.</div>';
  }

  viewTeam = function () {
    dataFor('team').then(function (r) {
      if (!r.success) return fail(r.error || 'Could not load');
      CACHE.team = r.team || [];
      var support = ME.seat.role === 'Support';
      if (!EX.seeded) { EX.seeded = true; EX.open[ME.seat.code] = true; }
      var active = CACHE.team.filter(function (s) { return s.status === 'Active'; }).length;
      var h = '<div class="stats" style="margin-top:12px">' + box(CACHE.team.length, 'People in your team') + box(active, 'Active') +
        Object.keys(r.fill || {}).map(function (k) { return box(r.fill[k].active, k); }).join('') + '</div>';
      var nSup = CACHE.team.filter(function (s) { return s.isSupport || s.role === 'Support'; }).length;
      if (!support) h += '<div class="acts" style="margin-top:10px"><button class="btn btn-line btn-sm" id="xAddSup">+ Add support staff' + (nSup ? ' (' + nSup + ' now)' : '') + '</button></div>';
      if (!ME.recruitUnlocked && !support) h += '<div class="pitch">Adding partners and team members unlocks automatically when your monthly business reaches the first rank. You can add support staff now.</div>';
      if (r.pendingMoves) h += '<div class="sub">' + r.pendingMoves + ' move request(s) waiting for admin approval.</div>';
      if (CACHE.team.length > 6) h += '<div class="field" style="margin-top:10px"><input id="xq" placeholder="Search name, mobile or code" value="' + escA(EX.q) + '"></div>';
      h += '<div id="xTree"></div>';
      $('main').innerHTML = h;
      if ($('xAddSup')) $('xAddSup').onclick = function () { openAddSeat(ME.seat.code, 'Support'); };
      if ($('xq')) $('xq').addEventListener('input', function () { EX.q = this.value.trim().toLowerCase(); drawTree(); });
      drawTree();
    }).catch(fail);
  };

  // one delegated listener for the tree buttons (the app's own listener already handles data-mv)
  $('main').addEventListener('click', function (e) {
    var t = e.target.closest('[data-xtog]'), a = e.target.closest('[data-xadd]');
    if (t) { var c = t.getAttribute('data-xtog'); EX.open[c] = !EX.open[c]; drawTree(); return; }
    if (a) { EX.open[a.getAttribute('data-xadd')] = true; openAddSeat(a.getAttribute('data-xadd')); }
  });

  /* ===================== SHORT ADD FORM ===================== */
  openAddSeat = function (parent, role) {
    var wantSupport = role === 'Support';
    parent = (typeof parent === 'string' && parent) ? parent : ME.seat.code;
    var canPartner = ME.canRecruit.indexOf('Partner') !== -1;
    var p = parent === ME.seat.code ? selfNode() : ((CACHE.team || []).filter(function (s) { return s.code === parent; })[0] || { code: parent, name: parent, role: '' });
    var parentCanPartner = parent === ME.seat.code ? canPartner : (p.canRecruit === true);
    openSheet('<h3>' + (wantSupport ? 'Add support staff' : 'Add team member') + '</h3>' +
      '<div class="sub" style="margin-bottom:10px">Joins under <b>' + esc(parent === ME.seat.code ? 'you' : (p.name || p.code)) + '</b> (' + esc(p.code) + '). ' + (wantSupport ? 'Support staff check documents for your customers. They do not earn from the company, so they get only their login details by e-mail. Add as many as you need.' : 'Everyone starts as a Partner; rank is earned from business.') + '</div>' +
      '<div class="field"><label>Name</label><input id="asName"></div>' +
      '<div class="field"><label>Mobile (10 digits)</label><input id="asMobile" inputmode="numeric" maxlength="10"></div>' +
      '<div class="field"><label>E-mail (login PIN is sent here)</label><input id="asEmail" type="email"></div>' +
      '<details style="margin:6px 0 10px"><summary style="cursor:pointer;color:var(--gold);font-weight:700">Change role or who they report to</summary>' +
      '<div class="field" style="margin-top:8px"><label>Role</label><select id="asRole">' +
      (parentCanPartner && !wantSupport ? '<option value="Partner">Partner (brings customers, earns on own business)</option>' : '') +
      '<option value="Support">Support executive (helps with documents, no earnings)</option></select></div>' +
      '<div class="field"><label>Reports to</label><select id="asParent">' + seatOptions('') + '</select></div></details>' +
      '<div id="asErr"></div><button class="btn btn-gold btn-block" id="asSave">Create login</button>');
    $('asParent').value = parent;
    $('asSave').onclick = function () {
      busy($('asSave'), 'Creating…', function () {
        return api('orgAddSeat', { role: $('asRole').value, parent: $('asParent').value, name: $('asName').value.trim(), memberMobile: $('asMobile').value.trim(), email: $('asEmail').value.trim() }).then(function (r) {
          if (!r.success) { $('asErr').innerHTML = '<div class="err">' + esc(r.error || 'Failed') + '</div>'; return; }
          EX.open[$('asParent').value] = true;
          toast(r.message || 'Created'); closeSheet(); refreshNow().then(function () { go('team'); });
        });
      }).catch(function (e) { toast(e.message, true); });
    };
  };
  // the top "+ Add team member" button from older views, if any is still drawn
  document.addEventListener('click', function (e) { var b = e.target.closest('#addSeat'); if (b) { e.stopImmediatePropagation(); openAddSeat(ME.seat.code); } }, true);

  /* ===================== BIZ TOOL TAB ===================== */
  function bizOk() {
    if (!ME || !ME.seat || ME.seat.role === 'Support') return false;
    if (ME.bizTool === true) return true;
    if (ME.bizTool === undefined) { var k = ME.seat.rankKey; return k === 'Partner' || k === 'RM'; }   // older saved copy: fall back to rank
    return false;
  }
  var _bs = buildShell;
  buildShell = function () {
    _bs();
    if (!bizOk() || $('nav').querySelector('[data-nav="biz"]')) return;
    var b = document.createElement('button'); b.setAttribute('data-nav', 'biz'); b.textContent = 'Biz Tool';
    var me = $('nav').querySelector('[data-nav="me"]');
    $('nav').insertBefore(b, me || null);
  };
  var _go = go;
  go = function (tab, force, soft) {
    if (tab !== 'biz') return _go(tab, force, soft);
    if (soft) return;                                  // do not reload payment screens on a background refresh
    TAB = 'biz';
    document.querySelectorAll('#nav button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-nav') === 'biz'); });
    window.scrollTo(0, 0);
    $('main').innerHTML = '<div class="sub" style="padding:20px 0">Loading…</div>';
    viewBiz();
  };

  var BZ = { plan: '', states: [], list: { states: [], citiesByState: {} }, city: '' };

  function fmtLong(ts) { return ts ? new Date(ts).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : ''; }

  function viewBiz() {
    api('orgBizStatus').then(function (r) {
      if (!r.success) return fail(r.error || 'Could not load');
      BZ.status = r;
      var sub = r.subscription, plans = r.plans || {};
      var h = '<div class="sub" style="margin-top:12px">Exclusive leads from your link and your chosen states stay with you for ' + (r.exclusivityDays || 7) + ' days. After that, or if you release one early, they move to the shared pool.</div>';
      h += '<div class="sec">Your plan</div><div class="card">';
      if (sub) {
        h += '<div class="row"><div><div class="name">' + esc(sub.plan) + ' <span class="tag ok">Active</span></div><div class="sub">Valid until ' + fmtLong(sub.endDate) + '</div>' +
          '<div class="sub">States: ' + esc((sub.states || []).join(', ') || '—') + (sub.city ? ' · ' + esc(sub.city) : '') + '</div></div></div>';
      } else h += '<div class="sub">No active plan. Subscribe below to get exclusive leads.</div>';
      h += '</div>';
      if (sub) h += '<div class="sec">Your exclusive leads</div><div id="bzLeads"><div class="sub">Loading…</div></div>';
      h += '<div class="sec">' + (sub ? 'Renew or add states' : 'Subscribe') + '</div><div class="card">' +
        '<div class="field"><label>Plan</label><div class="acts" style="margin:0" id="bzPlans">' +
        Object.keys(plans).map(function (k) {
          var p = plans[k];
          return '<button class="btn btn-line" style="flex:1;text-align:left" data-bzplan="' + escA(k) + '"><b>' + esc(k) + '</b><br><span style="font-size:18px">' + inr(p.price) + '</span><br><span class="sub">' + p.days + ' days · expect ' + p.minLeads + '+ leads</span></button>';
        }).join('') + '</div></div>' +
        '<div class="field"><label>States</label><div id="bzChips" class="acts" style="margin:0 0 8px"></div><select id="bzState"><option value="">Loading states…</option></select></div>' +
        '<div class="field"><label>City (optional; type one or more separated by commas)</label><input id="bzCity" placeholder="e.g. Kochi, Thrissur"></div>' +
        '<div id="bzMsg"></div><button class="btn btn-gold btn-block" id="bzPay">Pay &amp; subscribe</button>' +
        '<div class="sub" style="margin-top:8px">Payment is handled securely by Razorpay. It usually activates within moments; in rare cases it can take up to 4 hours to show here.</div></div>';
      $('main').innerHTML = h;
      BZ.plan = ''; BZ.states = [];
      wireBiz();
      try { if (window.vmwBizExtra) window.vmwBizExtra(); } catch (e) { /* creatives are optional */ }
      if (sub) loadBizLeads();
      loadStates();
    }).catch(fail);
  }

  function loadStates() {
    api('orgBizStates').then(function (r) {
      if (r && r.success) BZ.list = { states: r.states || [], citiesByState: r.citiesByState || {} };
      drawStates();
    }).catch(function () { if ($('bzState')) $('bzState').innerHTML = '<option value="">Could not load states</option>'; });
  }
  function drawStates() {
    if (!$('bzState')) return;
    var avail = BZ.list.states.filter(function (s) { return BZ.states.indexOf(s) === -1; });
    $('bzState').innerHTML = '<option value="">+ Add a state</option>' + avail.map(function (s) { return '<option value="' + escA(s) + '">' + esc(s) + '</option>'; }).join('');
    $('bzChips').innerHTML = BZ.states.map(function (s) { return '<span class="tag ok" style="padding:5px 10px">' + esc(s) + ' <b data-bzrm="' + escA(s) + '" style="cursor:pointer;margin-left:4px">✕</b></span>'; }).join('');
  }

  function wireBiz() {
    $('bzPlans').addEventListener('click', function (e) {
      var b = e.target.closest('[data-bzplan]'); if (!b) return;
      BZ.plan = b.getAttribute('data-bzplan');
      document.querySelectorAll('#bzPlans [data-bzplan]').forEach(function (x) { x.classList.toggle('btn-gold', x === b); x.classList.toggle('btn-line', x !== b); });
    });
    $('bzState').addEventListener('change', function () { if (this.value && BZ.states.indexOf(this.value) === -1) { BZ.states.push(this.value); drawStates(); } });
    $('bzChips').addEventListener('click', function (e) { var b = e.target.closest('[data-bzrm]'); if (!b) return; BZ.states = BZ.states.filter(function (s) { return s !== b.getAttribute('data-bzrm'); }); drawStates(); });
    $('bzPay').onclick = function () {
      var msg = $('bzMsg'); msg.innerHTML = '';
      if (!BZ.plan) { msg.innerHTML = '<div class="err">Choose a plan.</div>'; return; }
      if (!BZ.states.length) { msg.innerHTML = '<div class="err">Select at least one state.</div>'; return; }
      busy($('bzPay'), 'Starting payment…', function () {
        return api('orgBizOrder', { plan: BZ.plan, states: BZ.states, city: $('bzCity').value.trim() }).then(function (r) {
          if (!r.success) { msg.innerHTML = '<div class="err">' + esc(r.error || 'Could not start the payment.') + '</div>'; return; }
          return openCheckout(r);
        });
      }).catch(function (e) { msg.innerHTML = '<div class="err">' + esc(e.message) + '</div>'; });
    };
  }

  function loadCheckout() {
    if (window.Razorpay) return Promise.resolve();
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.onload = res; s.onerror = function () { rej(new Error('Could not load the payment window. Check your connection.')); };
      document.head.appendChild(s);
    });
  }
  function openCheckout(order) {
    return loadCheckout().then(function () {
      var rzp = new window.Razorpay({
        key: order.keyId, amount: order.amount, currency: order.currency, name: 'VastMyWealth', description: BZ.plan + ' Biz Tool subscription', order_id: order.orderId,
        prefill: { name: ME.seat.name }, theme: { color: '#D4A64A' },
        handler: function (resp) {
          api('orgBizConfirm', { orderId: resp.razorpay_order_id, paymentId: resp.razorpay_payment_id, signature: resp.razorpay_signature }).then(function (r) {
            if (r.success) { toast('Subscribed!'); refreshNow().then(function () { go('biz'); }); }
            else $('bzMsg').innerHTML = '<div class="pitch">' + esc(r.error || 'Payment could not be confirmed automatically.') + ' If the amount was deducted, it will be corrected within a few hours.</div>';
          }).catch(function () { $('bzMsg').innerHTML = '<div class="pitch">Payment made, but we could not confirm it immediately. It will be corrected automatically within a few hours.</div>'; });
        },
        modal: { ondismiss: function () { toast('Payment cancelled'); } }
      });
      rzp.open();
    });
  }

  function loadBizLeads() {
    api('orgBizLeads').then(function (r) {
      var box = $('bzLeads'); if (!box) return;
      if (!r.success) { box.innerHTML = '<div class="err">' + esc(r.error || 'Could not load') + '</div>'; return; }
      var list = r.leads || [];
      box.innerHTML = list.length ? list.map(function (l, i) {
        return '<div class="card"><div class="row"><div><div class="name">' + esc(l.name || '(no name)') + '</div>' +
          '<div class="sub">' + esc(l.product || '') + (l.loanAmount ? ' · ' + fmtAmt(l.loanAmount) : '') + (l.state ? ' · ' + esc(l.state) : '') + '</div>' +
          '<div class="sub"><a href="tel:' + escA(l.mobile) + '" style="color:var(--gold)">' + esc(l.mobile) + '</a> · <span class="tag warn">' + l.daysLeft + ' day(s) left</span></div></div>' +
          '<div><button class="btn btn-line btn-sm" data-bzrel="' + i + '">Release</button></div></div></div>';
      }).join('') : '<div class="sub">No exclusive leads right now.</div>';
      box.onclick = function (e) {
        var b = e.target.closest('[data-bzrel]'); if (!b) return;
        var l = list[Number(b.getAttribute('data-bzrel'))];
        if (!confirm('Release ' + (l.name || 'this lead') + ' to the shared pool now? You will lose exclusivity on it.')) return;
        busy(b, 'Releasing…', function () {
          return api('orgBizPush', { leadId: l.leadId, product: l.product }).then(function (r2) { if (!r2.success) return toast(r2.error || 'Failed', true); toast('Released to the pool'); loadBizLeads(); });
        }).catch(function (er) { toast(er.message, true); });
      };
    }).catch(function (e) { var box = $('bzLeads'); if (box) box.innerHTML = '<div class="err">' + esc(e.message) + '</div>'; });
  }



  /* ===================== BACK BUTTON ===================== */
  // Back closes an open sheet first, then returns to Overview from any other tab, and only leaves the app from Overview.
  var HG = { on: false, armed: false };
  function sheetOpen() { var r = $('sheetRoot'); return !!(r && r.innerHTML.trim()); }
  function pushApp() { try { history.pushState({ vmw: 'app' }, ''); } catch (e) {} }
  function armHistory() {
    if (HG.on) return; HG.on = true;
    try { history.replaceState({ vmw: 'base' }, ''); } catch (e) {}
    pushApp();
    // some browsers ignore an entry added without a tap, so add one more on the first tap
    document.addEventListener('click', function once() { document.removeEventListener('click', once, true); if (history.state && history.state.vmw === 'app') return; pushApp(); }, true);
    window.addEventListener('popstate', function () {
      if (!SHELL_BUILT || !ME) return;                  // login screen: normal behaviour
      if (sheetOpen()) { closeSheet(); pushApp(); return; }
      if (TAB && TAB !== 'ov') { go('ov'); pushApp(); return; }
      // already on Overview: let the phone leave the app (we are on a spare entry, so step back once more)
      if (history.state && history.state.vmw) { HG.leaving = true; history.back(); }
    });
  }
  var _bs2 = buildShell;
  buildShell = function () { _bs2(); armHistory(); };
  if (typeof SHELL_BUILT !== 'undefined' && SHELL_BUILT) armHistory();

  /* ===================== SHARE THE TEAM DEMO (Me tab) ===================== */
  if (typeof viewMe === 'function') {
    var _vm = viewMe;
    viewMe = function () {
      _vm.apply(this, arguments);
      try {
        if (!ME || !ME.seat || ME.seat.role === 'Support' || !(ME.canRecruit || []).length) return;
        var base = location.href.replace(/[#?].*$/, '').replace(/[^\/]*$/, '');
        var link = base + 'team-demo.html?ref=' + encodeURIComponent(ME.seat.code);
        var card = document.createElement('div'); card.className = 'card'; card.id = 'xDemo';
        card.innerHTML = '<h3>Recruit a partner</h3><div class="sub" style="margin:4px 0 8px">Send this page to someone you want in your team. It shows how a team earns, with your link built in, so they join under you.</div>' +
          '<div class="acts"><button class="btn btn-gold btn-sm" id="xDemoShare">Share</button><button class="btn btn-line btn-sm" id="xDemoCopy">Copy link</button></div>';
        $('main').appendChild(card);
        $('xDemoShare').onclick = function () {
          if (navigator.share) navigator.share({ title: 'Join my team at Vast My Wealth', text: 'See how a team earns and how to join:', url: link }).catch(function () {});
          else { try { navigator.clipboard.writeText(link); toast('Link copied'); } catch (e) { prompt('Copy this link', link); } }
        };
        $('xDemoCopy').onclick = function () { try { navigator.clipboard.writeText(link).then(function () { toast('Link copied'); }, function () { prompt('Copy this link', link); }); } catch (e) { prompt('Copy this link', link); } };
      } catch (e) { /* the card is optional */ }
    };
  }

  // if the shell was already built before this file loaded (rare), add the tab now
  if (typeof SHELL_BUILT !== 'undefined' && SHELL_BUILT && ME && bizOk() && !$('nav').querySelector('[data-nav="biz"]')) {
    var b0 = document.createElement('button'); b0.setAttribute('data-nav', 'biz'); b0.textContent = 'Biz Tool';
    $('nav').insertBefore(b0, $('nav').querySelector('[data-nav="me"]') || null);
  }
})();
