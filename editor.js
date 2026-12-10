/* Layout editor for design reviews.
   Shows only when the page is framed (Claude preview) or the URL ends in #edit-layout.
   Drag hero pieces, resize with the slider, then "Copy layout" and paste the JSON in chat.
   Not needed in production: delete this file and its <script> tag when shipping. */
{
  const framed = (() => { try { return window.self !== window.top } catch (e) { return true } })();
  if (framed || location.hash === '#edit-layout') {
    const PIECES = [
      ['logo', '.top .logo'], ['title', '.wordmark'], ['nav', '.top nav'],
      ['say', '.say'], ['ca', '.caphe span:first-child'], ['phe', '.caphe span:last-child'],
      ['glass', '.glass'], ['tagline', '.pitch p'], ['view-menu', '.pitch .link'],
      ['button', '.pitch .btn'], ['hours', '.info']
    ];
    const KEY = 'sch-layout-v1';
    let state = {};
    try { state = JSON.parse(localStorage.getItem(KEY) || '{}') } catch (e) {}
    const els = {};
    for (const [id, sel] of PIECES) { const el = document.querySelector(sel); if (el) { els[id] = el; el.dataset.edit = id } }

    const css = document.createElement('style');
    css.textContent = `
      body.editing [data-edit]{outline:1.5px dashed rgba(47,59,42,.7);outline-offset:3px;cursor:grab;touch-action:none;user-select:none}
      body.editing [data-edit].sel{outline:2px solid #2f3b2a;outline-offset:3px;background-color:rgba(255,245,224,.12)}
      body.editing [data-edit]:active{cursor:grabbing}
      body.editing .caphe span{width:fit-content}
      .ed-toggle,.ed-panel{position:fixed;z-index:9999;font:500 14px/1.3 Inter,system-ui,sans-serif;color:#1a1a1a}
      .ed-toggle{left:16px;top:130px;min-height:44px;padding:0 18px;border:0;border-radius:22px;background:#2f3b2a;color:#fff5e0;box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer}
      .ed-panel{left:16px;top:184px;max-height:calc(100vh - 200px);overflow:auto;width:min(300px,calc(100vw - 32px));background:#fff5e0;border-radius:10px;padding:14px;box-shadow:0 12px 40px rgba(0,0,0,.3);display:none}
      body.editing .ed-panel{display:block}
      .ed-panel b{display:block;font-size:15px;margin-bottom:2px}
      .ed-panel small{display:block;color:#5a574f;margin-bottom:10px}
      .ed-row{display:flex;gap:8px;align-items:center;margin:8px 0}
      .ed-row label{width:46px;color:#5a574f}
      .ed-row input[type=range]{flex:1}
      .ed-row output{width:48px;text-align:right;font-variant-numeric:tabular-nums}
      .ed-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
      .ed-btns button{min-height:36px;padding:0 12px;border:1px solid #2f3b2a;border-radius:6px;background:transparent;color:#2f3b2a;font:inherit;cursor:pointer}
      .ed-btns button.primary{background:#2f3b2a;color:#fff5e0}
      .ed-panel textarea{width:100%;height:90px;margin-top:8px;font:12px/1.35 ui-monospace,monospace;display:none}
      .ed-panel textarea.show{display:block}
      .ed-toggle:focus-visible,.ed-btns button:focus-visible{outline:3px solid #12482f;outline-offset:2px}`;
    document.head.appendChild(css);

    const toggle = document.createElement('button');
    toggle.className = 'ed-toggle'; toggle.type = 'button'; toggle.textContent = 'Edit layout';
    const panel = document.createElement('div');
    panel.className = 'ed-panel';
    panel.innerHTML = `<b id="ed-name">Pick something to move</b>
      <small>Drag pieces in the hero. Arrow keys nudge 1px, Shift + arrow 10px.</small>
      <div class="ed-row"><label>X</label><span id="ed-x">0</span>px <label style="width:auto;margin-left:12px">Y</label><span id="ed-y">0</span>px</div>
      <div class="ed-row"><label for="ed-scale">Size</label><input id="ed-scale" type="range" min="40" max="200" step="1" value="100"><output id="ed-sv">100%</output></div>
      <div class="ed-btns">
        <button type="button" id="ed-reset">Reset piece</button>
        <button type="button" id="ed-resetall">Reset all</button>
        <button type="button" class="primary" id="ed-copy">Copy layout</button>
      </div>
      <textarea id="ed-out" readonly aria-label="Layout JSON"></textarea>`;
    document.body.append(panel, toggle);
    const $ = id => panel.querySelector('#' + id);

    let sel = null;
    const get = id => state[id] || (state[id] = { x: 0, y: 0, scale: 100 });
    const apply = id => {
      const s = state[id], el = els[id]; if (!el) return;
      el.style.translate = s ? `${s.x}px ${s.y}px` : '';
      el.style.scale = s && s.scale !== 100 ? String(s.scale / 100) : '';
    };
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)) } catch (e) {} };
    const show = () => {
      if (!sel) { $('ed-name').textContent = 'Pick something to move'; return }
      const s = get(sel);
      $('ed-name').textContent = sel.replace('-', ' ');
      $('ed-x').textContent = s.x; $('ed-y').textContent = s.y;
      $('ed-scale').value = s.scale; $('ed-sv').textContent = s.scale + '%';
    };
    const select = id => {
      if (sel && els[sel]) els[sel].classList.remove('sel');
      sel = id; if (id) els[id].classList.add('sel'); show();
    };
    Object.keys(state).forEach(apply);

    toggle.addEventListener('click', () => {
      const on = document.body.classList.toggle('editing');
      toggle.textContent = on ? 'Done editing' : 'Edit layout';
      if (!on) select(null);
    });

    let drag = null;
    document.addEventListener('pointerdown', e => {
      if (!document.body.classList.contains('editing')) return;
      const el = e.target.closest('[data-edit]'); if (!el) return;
      e.preventDefault();
      const id = el.dataset.edit; select(id);
      const s = get(id);
      drag = { id, sx: e.clientX, sy: e.clientY, ox: s.x, oy: s.y };
      el.setPointerCapture?.(e.pointerId);
    });
    document.addEventListener('pointermove', e => {
      if (!drag) return;
      const s = get(drag.id);
      s.x = Math.round(drag.ox + e.clientX - drag.sx);
      s.y = Math.round(drag.oy + e.clientY - drag.sy);
      apply(drag.id); show();
    });
    document.addEventListener('pointerup', () => { if (drag) { drag = null; save() } });
    document.addEventListener('click', e => {
      if (document.body.classList.contains('editing') && e.target.closest('[data-edit]')) e.preventDefault();
    }, true);
    document.addEventListener('keydown', e => {
      if (!sel || !document.body.classList.contains('editing')) return;
      const step = e.shiftKey ? 10 : 1, s = get(sel);
      const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (!d) return;
      e.preventDefault(); s.x += d[0]; s.y += d[1]; apply(sel); show(); save();
    });

    $('ed-scale').addEventListener('input', e => {
      if (!sel) return;
      get(sel).scale = +e.target.value; apply(sel); show(); save();
    });
    $('ed-reset').addEventListener('click', () => { if (!sel) return; delete state[sel]; apply(sel); show(); save() });
    $('ed-resetall').addEventListener('click', () => {
      const ids = Object.keys(state); state = {}; ids.forEach(apply); show(); save();
    });
    $('ed-copy').addEventListener('click', async () => {
      const changed = {};
      for (const [id, s] of Object.entries(state)) if (s.x || s.y || s.scale !== 100) changed[id] = s;
      const text = JSON.stringify({ viewport: [innerWidth, innerHeight], layout: changed });
      const out = $('ed-out'); out.value = text; out.classList.add('show');
      const btn = $('ed-copy');
      try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied. Paste it in chat' }
      catch (e) { out.select(); btn.textContent = 'Select all + copy below' }
      setTimeout(() => { btn.textContent = 'Copy layout' }, 2500);
    });
  }
}
