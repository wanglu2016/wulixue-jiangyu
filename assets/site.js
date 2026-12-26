// 公用：页头、翻片、画布、平移缩放、标注避让、数字、颜色
(() => {
const D = document, H = D.documentElement;
const PAGES = [['index','疆域'],['yuanliu','源流'],['hesu','核素'],['lizi','粒子'],['guangpu','光谱'],['changshu','常数'],['tuiyan','推演'],['dutu','读图']];
const here = D.body.dataset.p, store = { get(k){try{return localStorage.getItem(k)}catch{return null}}, set(k,v){try{localStorage.setItem(k,v)}catch{}} };
const S = window.S = { store, subs: [] };
S.fu = (new URLSearchParams(location.search).get('pian') || store.get('pian') || D.body.dataset.pian || 'fu') === 'fu';
H.className = S.fu ? 'fu' : 'zheng';
D.body.insertAdjacentHTML('afterbegin', `<header class="top"><a class="t" href="index.html">物理学疆域图</a><nav aria-label="各页">${PAGES.map(([f,n]) => `<a href="${f}.html"${f===here?' aria-current="page"':''}>${n}</a>`).join('')}</nav><div class="r"><a class="src" href="https://github.com/wanglu2016/wulixue-jiangyu">源码与数据</a><button id="fan" title="负片和正片之间翻过来"></button></div></header>`);
D.body.insertAdjacentHTML('beforeend', '<div id="tip" hidden></div>');
const nav = D.querySelector('.top nav'), cur = nav.querySelector('[aria-current]'); if (cur && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = cur.offsetLeft - 60;
const pal = () => { const c = getComputedStyle(H), g = k => c.getPropertyValue('--'+k).trim(); Object.assign(S, { bg:g('bg'), bg2:g('bg2'), fg:g('fg'), dim:g('dim'), line:g('line'), soft:g('soft'), red:g('red'), blue:g('blue'), green:g('green') }); };
const fan = D.getElementById('fan'), lab = () => fan.textContent = S.fu ? '翻成正片' : '翻成负片';
S.flip = v => { S.fu = v; H.className = v ? 'fu' : 'zheng'; pal(); lab(); S.subs.forEach(f => f()); };
fan.onclick = () => { S.flip(!S.fu); store.set('pian', S.fu ? 'fu' : 'zheng'); };
pal(); lab(); S.onflip = f => S.subs.push(f);
S.a = (o, k=0) => { const c = k ? (k===1 ? S.red : S.blue) : S.fg; const h = c.replace('#',''); return `rgba(${parseInt(h.slice(0,2),16)},${parseInt(h.slice(2,4),16)},${parseInt(h.slice(4,6),16)},${o})`; };
S.$ = (q, r=D) => r.querySelector(q); S.$$ = (q, r=D) => [...r.querySelectorAll(q)];
S.still = matchMedia('(prefers-reduced-motion:reduce)').matches; S.phone = () => innerWidth <= 860;
S.fonts = Promise.all(['16px Bi','16px Cm','16px Cmi','16px Hei'].map(f => D.fonts.load(f, '物x1').catch(() => 0)));

// 画布：自动跟着容器和屏幕密度走
S.canvas = (el, draw, max=2) => { const x = el.getContext('2d'), o = { el, x, W:0, H:0, dpr:1 };
  let raf = 0; o.redraw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (o.W) { x.setTransform(o.dpr,0,0,o.dpr,0,0); draw(o); } }); };
  const fit = () => { const r = el.getBoundingClientRect(); if (!r.width) return; o.dpr = Math.min(max, devicePixelRatio || 1); o.W = r.width; o.H = r.height; el.width = Math.round(r.width*o.dpr); el.height = Math.round(r.height*o.dpr); o.onfit && o.onfit(o); o.redraw(); };
  new ResizeObserver(fit).observe(el); S.onflip(o.redraw); S.fonts.then(o.redraw); o.fit = fit; return o; };

// 平移缩放。v = {x, y, k}：屏幕坐标 = 世界坐标 * k + (x, y)
S.pan = (el, v, on, opt={}) => { const P = new Map(); let moved = 0, d0 = 0, t = 0;
  const at = e => { const r = el.getBoundingClientRect(); return [e.clientX-r.left, e.clientY-r.top]; };
  const lim = () => { v.k = Math.max(opt.min?.() ?? .2, Math.min(opt.max ?? 200, v.k)); opt.clamp?.(v); };
  const zoom = (f, cx, cy) => { const k0 = v.k; v.k *= f; lim(); const g = v.k/k0; v.x = cx-(cx-v.x)*g; v.y = cy-(cy-v.y)*g; lim(); on(); };
  el.addEventListener('wheel', e => { e.preventDefault(); const [x,y] = at(e); zoom(Math.exp(-Math.max(-80,Math.min(80,e.deltaY))*(e.ctrlKey?.012:.0032)), x, y); opt.start?.(); }, { passive:false });
  el.addEventListener('pointerdown', e => { if (e.button) return; el.setPointerCapture(e.pointerId); P.set(e.pointerId, at(e)); moved = 0; t = performance.now(); if (P.size===2) { const [a,b] = [...P.values()]; d0 = Math.hypot(a[0]-b[0],a[1]-b[1]); moved = 99; } opt.start?.(); });
  el.addEventListener('pointermove', e => { const p = at(e), q = P.get(e.pointerId); if (!q) { if (e.pointerType!=='touch') opt.hover?.(p[0],p[1],e); return; }
    if (P.size===1) { const dx = p[0]-q[0], dy = p[1]-q[1]; moved += Math.abs(dx)+Math.abs(dy); if (moved>4) { v.x += dx; v.y += dy; lim(); on(); S.tip(); } P.set(e.pointerId, p); }
    else { P.set(e.pointerId, p); const [a,b] = [...P.values()], d = Math.hypot(a[0]-b[0],a[1]-b[1]); if (d0) zoom(d/d0,(a[0]+b[0])/2,(a[1]+b[1])/2); d0 = d; } });
  const up = e => { const q = P.get(e.pointerId); P.delete(e.pointerId); if (e.type==='pointerup' && q && moved<=4 && performance.now()-t<600) opt.tap?.(q[0],q[1],e); d0 = 0; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', () => { S.tip(); opt.leave?.(); });
  let an = 0; v.fly = (x, y, k, ms=900) => { cancelAnimationFrame(an); if (S.still) ms = 0; const a = { x:v.x, y:v.y, k:v.k }, W = el.clientWidth/2, HH = el.clientHeight/2, wx0 = (W-a.x)/a.k, wy0 = (HH-a.y)/a.k, wx1 = (W-x)/k, wy1 = (HH-y)/k, t0 = performance.now();
    const st = n => { const u = ms ? Math.min(1,(n-t0)/ms) : 1, e = u<.5 ? 4*u*u*u : 1-Math.pow(-2*u+2,3)/2; v.k = a.k*Math.pow(k/a.k,e); const g = Math.abs(k-a.k)<1e-6 ? e : (1-a.k/v.k)/(1-a.k/k); const wx = wx0+(wx1-wx0)*g, wy = wy0+(wy1-wy0)*g; v.x = W-wx*v.k; v.y = HH-wy*v.k; on(); if (u<1) an = requestAnimationFrame(st); }; st(performance.now()); if (!ms) st(t0+1); };
  v.stop = () => cancelAnimationFrame(an); el.addEventListener('pointerdown', v.stop); el.addEventListener('wheel', v.stop); v.zoom = zoom; return v; };

const tip = D.getElementById('tip');
S.tip = (html, e) => { if (!html) { tip.hidden = true; return; } tip.innerHTML = html; tip.hidden = false; const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.transform = `translate(${Math.max(6,Math.min(innerWidth-w-6, e.clientX+16))}px,${e.clientY+20+h>innerHeight ? e.clientY-h-12 : e.clientY+20}px)`; };

// 标注避让：先来的占位
S.places = () => { const B = []; return (x, y, w, h) => { for (const b of B) if (x<b[2] && x+w>b[0] && y<b[3] && y+h>b[1]) return false; B.push([x,y,x+w,y+h]); return true; }; };
S.halo = (x, s, px, py, col, lw=3.4) => { x.lineJoin = 'round'; x.lineWidth = lw; x.strokeStyle = S.bg; x.strokeText(s, px, py); x.fillStyle = col; x.fillText(s, px, py); };

// 右栏分页
S.tabs = (box, on) => { const bs = S.$$('.tabs button', box), ps = S.$$('[data-t]', box).filter(e => e.tagName!=='BUTTON'); const go = k => { bs.forEach(b => b.setAttribute('aria-selected', b.dataset.t===k)); ps.forEach(p => p.hidden = p.dataset.t!==k); box.scrollTop = 0; on?.(k); }; bs.forEach(b => { b.setAttribute('role','tab'); b.onclick = () => go(b.dataset.t); }); go(bs[0].dataset.t); return go; };
S.seg = (el, fn) => { const bs = S.$$('button', el); const set = v => bs.forEach(b => b.setAttribute('aria-pressed', b.dataset.v===v)); bs.forEach(b => b.onclick = () => { set(b.dataset.v); fn(b.dataset.v); }); set((bs.find(b => b.getAttribute('aria-pressed')==='true') || bs[0]).dataset.v); return set; };

// 数字
const mi = s => String(s).replace('-', '−');
S.sci = (v, d=2) => { if (!v) return '<span class="n">0</span>'; const e = Math.floor(Math.log10(Math.abs(v))+1e-9); if (e>=-2 && e<5) return `<span class="n">${mi(+v.toPrecision(d+1))}</span>`; let m = v/Math.pow(10,e); m = +m.toFixed(d-1); return `<span class="n">${m===1?'':mi(m)+'×'}10<sup>${mi(e)}</sup></span>`; };
S.num = v => `<span class="n">${typeof v==='number' ? mi(v.toLocaleString('en-US')) : mi(v)}</span>`;
const pick = (v, U) => { for (const [k,u,lo] of U) if (v>=(lo||k)*.9995) { const q = v/k; return q<1e4 ? `<span class="n">${q>=1000?(+q.toPrecision(3)).toLocaleString('en-US'):+q.toPrecision(q>=10?3:2)}</span> ${u}` : null; } return null; };
const LY = 9.4607e15, SUN = 1.98841e30, EA = 5.972e24, Y = 3.15576e7;
S.len = m => pick(m, [[1e8*LY,'亿光年'],[1e4*LY,'万光年'],[LY,'光年',.1*LY],[1e11,'亿千米'],[1e7,'万千米'],[1e3,'千米'],[1,'米',.995],[1e-2,'厘米'],[1e-3,'毫米'],[1e-6,'微米'],[1e-9,'纳米'],[1e-15,'飞米',1e-17]]) || S.sci(m)+' 米';
S.mass = m => pick(m, [[1e8*SUN,'亿个太阳'],[1e4*SUN,'万个太阳'],[SUN,'个太阳',.05*SUN],[EA,'个地球',.05*EA],[1e11,'亿吨'],[1e7,'万吨'],[1e3,'吨'],[1,'千克'],[1e-3,'克'],[1e-6,'毫克'],[1e-9,'微克']]) || S.sci(m)+' 千克';
S.dur = s => pick(s, [[1e8*Y,'亿年'],[1e4*Y,'万年'],[Y,'年'],[86400,'天'],[3600,'小时'],[60,'分'],[1,'秒'],[1e-3,'毫秒'],[1e-6,'微秒'],[1e-9,'纳秒']]) || (s>1 ? S.sci(s/Y)+' 年' : S.sci(s)+' 秒');
S.yr = y => y<0 ? `前 ${-y}` : `${y}`;
S.pow = (x, e, px, py, sz=13, al='left') => { x.save(); x.textBaseline = 'alphabetic'; x.font = `${sz}px Cm`; const w = x.measureText('10').width; x.font = `${sz*.72}px Cm`; const s = mi(e), w2 = x.measureText(s).width; let l = px-(al==='center'?(w+w2)/2:al==='right'?w+w2:0); x.textAlign = 'left'; x.font = `${sz}px Cm`; x.fillText('10', l, py); x.font = `${sz*.72}px Cm`; x.fillText(s, l+w, py-sz*.38); x.restore(); return w+w2; };
S.esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// 波长（纳米）→ 眼睛看到的颜色。CIE 1931 的多峰近似（Wyman 2013）
const gs = (x,a,m,s1,s2) => a*Math.exp(-.5*((x-m)/(x<m?s1:s2))**2);
S.xyz = l => [gs(l,1.056,599.8,37.9,31)+gs(l,.362,442,16,26.7)+gs(l,-.065,501.1,20.4,26.2), gs(l,.821,568.8,46.9,40.5)+gs(l,.286,530.9,16.3,31.1), gs(l,1.217,437,11.8,36)+gs(l,.681,459,26,13.8)];
S.rgb = ([X,Y,Z], norm=true) => { let c = [3.2406*X-1.5372*Y-.4986*Z, -.9689*X+1.8758*Y+.0415*Z, .0557*X-.204*Y+1.057*Z]; const lo = Math.min(...c); if (lo<0) c = c.map(v => v-lo); const hi = Math.max(...c); if (norm && hi>0) c = c.map(v => v/hi); return c.map(v => Math.round(255*(v<=.0031308 ? 12.92*Math.max(0,v) : 1.055*Math.pow(Math.min(1,v),1/2.4)-.055))); };
S.wave = l => { let [X,Y,Z] = S.xyz(Math.max(405,Math.min(680,l))); let c = [3.2406*X-1.5372*Y-.4986*Z, -.9689*X+1.8758*Y+.0415*Z, .0557*X-.204*Y+1.057*Z].map(v => Math.max(0,v)); if (l<470) c[0] = Math.min(c[0],c[2]*(.13+.2*Math.max(0,Math.min(1,(440-l)/40)))); if (l>625) c = [1,.0,.0]; const m = Math.max(...c), k = l<415 ? .55+.45*Math.max(0,(l-380)/35) : l>690 ? Math.max(.45,1-(l-690)/160) : 1; return c.map(v => { v = v/m*k; return Math.round(255*(v<=.0031308 ? 12.92*v : 1.055*Math.pow(v,1/2.4)-.055)); }); };
const bb = {}; S.hot = T => { T = Math.round(Math.max(900,Math.min(40000,T))/50)*50; if (bb[T]) return bb[T]; const s = [0,0,0]; for (let l=390;l<=730;l+=10) { const B = Math.pow(l/1e3,-5)/(Math.exp(14387.77/(l/1e3)/T)-1), c = S.xyz(l); for (let i=0;i<3;i++) s[i] += B*c[i]; } const m = Math.max(...s); return bb[T] = S.rgb(s.map(v => v/m)); };
S.css = (c, a=1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
S.hash = { get: () => Object.fromEntries(new URLSearchParams(location.hash.slice(1))), set: o => { try { history.replaceState(null,'','#'+new URLSearchParams(o)) } catch {} } };
S.PLAY = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 1l11 6-11 6z"/></svg>'; S.STOP = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 1h4v12H2zM8 1h4v12H8z"/></svg>';
})();
