(() => {
const { $, $$ } = S, W = window.WAN, st = $('#st');
const G = 6.6743e-11, C = 299792458, HB = 1.054571817e-34, LG = Math.log10;
const KW = LG(HB/C), GW = LG(2*G/C/C);            // 量子墙 r = KW - m；引力墙 r = GW + m
const NAME = { 粒:'粒子', 核:'原子核', 原:'原子', 分:'分子', 微:'微生物', 生:'生物', 物:'日常与人造', 地:'行星、卫星、小天体', 星:'恒星', 骸:'致密星', 洞:'黑洞', 团:'星云与星团', 系:'星系', 宇:'星系团以上', 兽:'哺乳动物', 行:'系外行星' };
const HUE = { 粒:[196,92,255], 核:[255,86,120], 原:[255,150,70], 分:[255,196,70], 微:[190,230,80], 生:[96,214,110], 兽:[96,214,110], 物:[64,214,190], 地:[80,190,255], 行:[80,190,255], 星:0, 骸:[170,190,255], 洞:[255,70,60], 团:[255,170,200], 系:[210,170,255], 宇:[255,230,190] };
// 摊平
const A = [];
W.o.forEach(o => A.push({ k:o[0], n:o[1], m:o[2], r:o[3], y:o[4], t:o[5], s:o[6], big:1 }));
for (const k in W.b) { const b = W.b[k], n = b.n.split('|'); n.forEach((nm,i) => A.push({ k, n:nm, m:b.m[i], r:b.r[i], y:b.y[i], T:b.t?.[i], big:0 })); }
const named = A.filter(a => a.big), N = A.length;
const dens = a => a.m - LG(4/3*Math.PI) - 3*a.r;
A.forEach(a => { a.X = a.m; a.R = a.r; a.fate = 0; let c = HUE[a.k]; if (!c) c = S.hot(a.T || (a.m>31.3 ? 18000 : a.r>9.8 ? 3800 : a.m<29.6 ? 3000 : 5800)); a.c = c; });

// 视图：横轴 lg 质量，纵轴 lg 半径
const v = { x:0, y:0, k:10 }; let cv, year = 2026, sel = null, hov = null, con = { c:0, h:0, g:0 }, anim = null, now = { c:0, h:0, g:0 };
const px = m => m*v.k + v.x, py = r => -r*v.k + v.y, um = x => (x-v.x)/v.k, ur = y => -(y-v.y)/v.k;
const box = [-39, 57, -37.5, 31];
const fitK = () => Math.min((cv.W-(S.phone()?26:70))/(box[1]-box[0]), (cv.H-(S.phone()?22:46))/(box[3]-box[2]));
const home = ms => { const k = fitK(), pad = S.phone()?13:30; v.fly(cv.W/2+pad/2-(box[0]+box[1])/2*k, cv.H/2-pad/3+(box[2]+box[3])/2*k, k, ms); };

// 换了常数，每样东西挪到哪里。lc、lh、lg 是三个常数变了十的几次方
const MCH = LG(1.44*1.98841e30), MST = LG(5e27);
function world(a, w) {
  const { c, h, g } = w, wall = GW+g-2*c, q = KW+h-c; let m = a.m, r = a.r, f = 0;
  const cap = MCH + 1.5*(h+c-g), aZ = 137.036*Math.pow(10, h+c);
  const squash = M => LG(1+Math.pow(10, 2/3*(M-MST+1.5*g))) - LG(1+Math.pow(10, 2/3*(M-MST)));
  switch (a.k) {
    case '粒': case '核': r += h-c; break;
    case '原': case '分': case '微': case '生': case '兽': case '物': r += 2*h; break;
    case '地': case '行': r += 2*h - squash(m); break;
    case '骸': r += 2*h-g; if (m > cap+(a.r<5 ? .2 : 0)) f = 1; break;
    case '星': r += 2*h+g; if (m > cap+2.2) f = 1; break;
    case '洞': r += g-2*c; break;
    case '宇': if (a.n==='哈勃半径以内') { m += 3*c-g; r += c; } break;
  }
  if (a.k==='骸' || a.k==='星' || a.k==='地' || a.k==='行') { if (m > cap+2.2) f = 1; }
  if ('原分微生兽物地行'.includes(a.k)) { const Z = a.k==='原' ? a.Z||1 : a.k==='地'||a.k==='行' ? 8 : 6; if (Z > aZ) f = 2; }
  if (a.k!=='洞' && a.n!=='可观测宇宙' && a.n!=='哈勃半径以内' && r < wall+m) { f = 1; }
  if (f===1) r = wall+m;
  if (a.k!=='粒' && !f && r < q-m) { f = 3; r = q-m; }
  return [m, r, f];
}
{ const ys = window.WAN.b.原; const el = '氢氦锂铍硼碳氮氧氟氖钠镁铝硅磷硫氯氩钾钙钪钛钒铬锰铁钴镍铜锌镓锗砷硒溴氪铷锶钇锆铌钼锝钌铑钯银镉铟锡锑碲碘氙铯钡镧铈镨钕钷钐铕钆铽镝钬铒铥镱镥铪钽钨铼锇铱铂金汞铊铅铋钋砹氡钫镭锕钍镤铀镎钚镅锔锫锎锿镄钔锘铹'; A.forEach(a => { if (a.k==='原') a.Z = Math.max(1, [...el].indexOf(a.n[0])+1); }); }
const apply = w => { now = w; A.forEach(a => { [a.X, a.R, a.fate] = world(a, w); }); };
const twist = (to, ms=900) => { con = to; cancelAnimationFrame(anim); const a = { ...now }, t0 = performance.now(); const f = t => { const u = ms&&!S.still ? Math.min(1,(t-t0)/ms) : 1, e = 1-(1-u)**3; apply({ c:a.c+(to.c-a.c)*e, h:a.h+(to.h-a.h)*e, g:a.g+(to.g-a.g)*e }); cv.redraw(); if (u<1) anim = requestAnimationFrame(f); }; f(t0); report(); sliders(); };

const REG = [['粒子',-18.4,-17],['原子核',-18,-13],['原子与分子',-23.6,-5.6],['活物',-13.4,-1],['人间',1.6,4.6],['行星',20.6,11.2],['恒星',26.4,13.6],['残骸',26,3.2],['黑洞',36,13.4],['星团',30.4,20.6],['星系',37,24.4],['宇宙',46.2,28.6]];
// 看得清的最小尺寸，一年年往下
const EYE = [[-3000,-4,'肉眼'],[1665,-6,'显微镜'],[1873,-6.7,'最好的显微镜'],[1911,-14,'卢瑟福用 α 粒子'],[1955,-15.3,'霍夫施塔特用电子'],[1968,-16,'斯坦福的直线加速器'],[1989,-18,'正负电子对撞机'],[2012,-19.3,'大型强子对撞机']];
const ISO = [['原子核的密度',17.36],['白矮星',9.2],['水',3],['空气',.08],['最好的真空',-17],['宇宙的平均',-26.1]];
const MARKS = [['普朗克尺度', -7.662, -34.791]];

function draw(o) {
  const { x, W:w, H:h } = o, k = v.k, fu = S.fu; x.clearRect(0,0,w,h);
  const wall = GW+now.g-2*now.c, q = KW+now.h-now.c, ax = (q-wall)/2, ay = q-ax;   // 碰头处
  const far = 4000;
  // 两堵墙之外：负片上是曝透了的黑，正片上是斜纹
  const T = new Path2D(); T.moveTo(px(ax),py(ay)); T.lineTo(px(ax-far),py(ay+far)); T.lineTo(px(ax+far),py(ay+far)); T.closePath();
  if (fu) { x.fillStyle = '#14191a'; x.fillRect(0,0,w,h); } else { x.strokeStyle = 'rgba(236,238,233,.22)'; x.lineWidth = 1; x.beginPath(); for (let i=-h; i<w+h; i+=9) { x.moveTo(i,0); x.lineTo(i+h,h); } x.stroke(); }
  x.fillStyle = S.bg; x.fill(T);
  // 疆域内：两族斜线，平行于墙
  x.save(); x.clip(T);
  x.strokeStyle = S.soft; x.lineWidth = 1; x.beginPath(); const step = k>42 ? 1 : k>16 ? 5 : 10;
  for (let i=step; i<130; i+=step) { x.moveTo(px(ax-far), py(q+i-(ax-far))); x.lineTo(px(ax+far), py(q+i-(ax+far))); x.moveTo(px(ax-far), py(wall+i+ax-far)); x.lineTo(px(ax+far), py(wall+i+ax+far)); } x.stroke();
  x.setLineDash([2,5]); x.strokeStyle = S.a(.5); x.beginPath(); for (const [,d] of ISO) { const f = m => (m-LG(4/3*Math.PI)-d)/3; x.moveTo(px(-60),py(f(-60))); x.lineTo(px(80),py(f(80))); } x.stroke(); x.setLineDash([]);
  x.restore();
  x.lineWidth = 2.4; x.strokeStyle = S.red; x.beginPath(); x.moveTo(px(ax),py(ay)); x.lineTo(px(ax+far),py(ay+far)); x.stroke(); x.strokeStyle = S.blue; x.beginPath(); x.moveTo(px(ax),py(ay)); x.lineTo(px(ax-far),py(ay+far)); x.stroke();
  // 银粒
  const sc = Math.min(3.2, Math.max(1, Math.pow(k/9,.42))), g0 = 1.55*sc; const vis = a => a.y<=year;
  if (!fu) x.globalCompositeOperation = 'lighter';
  for (const a of A) { if (a.big || a.y>year) continue; const X = px(a.X), Yy = py(a.R); if (X<-3||X>w+3||Yy<-3||Yy>h+3) continue; const c = a.c;
    x.fillStyle = a.fate ? S.red : fu ? 'rgba(20,25,26,.62)' : S.css(c,.75); x.fillRect(X-g0/2, Yy-g0/2, g0, g0); }
  x.globalCompositeOperation = 'source-over';
  for (const a of named) { if (a.y>year) continue; const X = px(a.X), Yy = py(a.R); if (X<-9||X>w+9||Yy<-9||Yy>h+9) continue; const c = a.c, rr = 2.2*Math.min(2,sc);
    x.beginPath(); x.arc(X,Yy,rr,0,7); x.fillStyle = a.fate ? S.red : fu ? S.fg : S.css(c); x.fill(); }
  // 看得清的最小尺寸
  const ey = EYE.filter(e => e[0]<=year).pop(), Ey = py(ey[1]); if (!now.c&&!now.h&&!now.g) { x.save(); x.clip(T); x.strokeStyle = S.red; x.lineWidth = 1.2; x.setLineDash([7,5]); x.beginPath(); x.moveTo(0,Ey); x.lineTo(w,Ey); x.stroke(); x.restore(); }
  // 字
  const put = S.places(), big = S.phone() ? .74 : 1; x.textAlign = 'center'; x.textBaseline = 'middle';
  // 轴先占位
  axes(x, w, h, put);
  const wallTxt = (s, sx, sy, ang, sz) => { x.save(); x.translate(sx,sy); x.rotate(ang); x.font = `${sz}px Bi`; x.fillStyle = fu ? S.bg : S.fg; if (!fu) { x.lineWidth = 6; x.strokeStyle = '#000'; x.strokeText(s,0,0); } x.fillText(s,0,0); x.restore(); };
  { const s = Math.min(1.5, Math.max(.8, k/9))*big; const m1 = Math.min(ax+26, um(w*.86)), m2 = Math.max(ax-13, um(w*.12)), off = 30*s;
    if (py(ay)<h+far*k) { wallTxt('再小就塌成黑洞', px(m1)+off*.72, py(wall+m1)+off*.72, -Math.PI/4, 23*s); wallTxt('再小就没有“在哪里”', px(m2)-off*.72, py(q-m2)+off*.72, Math.PI/4, 23*s); } }
  if (!now.c&&!now.h&&!now.g && Ey<h-40 && Ey>90) { const s = ey[2]+'看到这里为止', s2 = '再往下，没有人见过东西', X = px((q-ey[1]+ey[1]-wall)/2); x.font = `${15*big}px Bi`; const tw = x.measureText(s2).width; if (X-tw/2>40&&X+tw/2<w&&put(X-tw/2,Ey-22,tw,ey[1]<-13?44:22)) { S.halo(x, s, X, Ey-12*big, S.red, 3); if (ey[1]<-13) S.halo(x, s2, X, Ey+14*big, S.red, 3); } }
  const sel2 = sel && sel.y<=year ? sel : null;
  if (sel2) { const X = px(sel2.X), Yy = py(sel2.R); x.strokeStyle = S.red; x.lineWidth = 2; x.beginPath(); x.ellipse(X,Yy,13,11,-.3,.3,6.9); x.stroke(); x.font = `${19*big}px Bi`; const tw = x.measureText(sel2.n).width; const tx = X+18+tw>w ? X-18-tw/2 : X+18+tw/2; S.halo(x, sel2.n, tx, Yy, S.red, 4); put(tx-tw/2-3, Yy-11, tw+6, 22); }
  { const X = px(ax), Yy = py(ay); if (X>0&&X<w&&Yy>0&&Yy<h) { x.font = `${17*big}px Bi`; const s = '普朗克尺度', tw = x.measureText(s).width; x.strokeStyle = S.red; x.lineWidth = 1.8; x.beginPath(); x.moveTo(X-7,Yy-7); x.lineTo(X+7,Yy+7); x.moveTo(X+7,Yy-7); x.lineTo(X-7,Yy+7); x.stroke(); S.halo(x, s, X, Yy-20, S.red); put(X-tw/2,Yy-30,tw,40); } }
  // 国名：远看写，近看淡出
  const ra = Math.max(0, Math.min(1, (26-k)/8)); if (ra>0 && !now.c && !now.h && !now.g) { x.globalAlpha = ra; x.font = `${Math.min(30,Math.max(15,k*2.5))*big}px Bi`; for (const [s,m,r] of REG) { const X = px(m), Yy = py(r), tw = x.measureText(s).width, th = 26*big; if (X-tw/2<0||X+tw/2>w||Yy<20||Yy>h-20) continue; if (put(X-tw/2,Yy-th/2,tw,th)) S.halo(x, s, X, Yy, S.blue, 5); } x.globalAlpha = 1; }
  // 密度线上的字
  x.font = `${12.5}px Hei`; if (!S.phone() || k>9) for (const [s,d] of ISO) { const f = m => (m-LG(4/3*Math.PI)-d)/3; for (const t of [.93,.8,.62,.4,.2]) { const m = um(w*t), r = f(m), X = w*t, Yy = py(r); if (Yy<70||Yy>h-40||r<wall+m+1.5||r<q-m+1.5) continue; const tw = x.measureText(s).width; if (!put(X-tw/2,Yy-16,tw,16)) continue; x.save(); x.translate(X,Yy); x.rotate(-Math.atan(1/3)); S.halo(x, s, 0, -8, S.dim, 3); x.restore(); break; } }
  // 东西的名字
  x.textAlign = 'left'; const fs = Math.min(17, 12.5+k/12)*(S.phone()?.92:1); x.font = `${fs}px Hei`; const maxN = S.phone() ? 60 : 160; let cnt = 0;
  for (const a of named) { if (a.y>year || a===sel2) continue; const X = px(a.X), Yy = py(a.R); if (X<4||X>w-4||Yy<56||Yy>h-30) continue; if (k<13 && !a.star) continue; const tw = x.measureText(a.n).width; const P = [[X+7,Yy],[X-7-tw,Yy],[X-tw/2,Yy-fs],[X-tw/2,Yy+fs]]; for (const [lx,ly] of P) { if (lx<2||lx+tw>w-2) continue; if (put(lx-1,ly-fs*.56,tw+2,fs*1.12)) { const mm = um(lx+tw/2), rr2 = ur(ly), out = rr2<wall+mm || rr2<q-mm; if (out && fu) { x.lineWidth = 3; x.strokeStyle = '#14191a'; x.strokeText(a.n,lx,ly); x.fillStyle = a.fate ? '#ff8d83' : S.bg; x.fillText(a.n,lx,ly); } else S.halo(x, a.n, lx, ly, a.fate ? S.red : S.fg, 3); cnt++; break; } } if (cnt>maxN) break; }
  if (k>60) { x.font = '12px Hei'; let c2 = 0; for (const a of A) { if (a.big||a.y>year||c2>120) continue; const X = px(a.X), Yy = py(a.R); if (X<4||X>w-60||Yy<50||Yy>h-30) continue; const tw = x.measureText(a.n).width; if (put(X+5,Yy-7,tw+2,14)) { S.halo(x, a.n, X+6, Yy, S.dim, 2.5); c2++; } } }
  if (hov && hov!==sel2) { x.strokeStyle = S.red; x.lineWidth = 1.6; x.beginPath(); x.arc(px(hov.X),py(hov.R),8,0,7); x.stroke(); }
}
function axes(x, w, h, put) { const ph = S.phone(), b = ph?18:26, l = ph?32:44, k = v.k; x.save(); x.fillStyle = S.bg; x.fillRect(0,h-b,w,b); x.fillRect(0,0,l,h); x.strokeStyle = S.fg; x.lineWidth = 1; x.beginPath(); x.moveTo(l,0); x.lineTo(l,h-b); x.lineTo(w,h-b); const st1 = k>70?1:k>30?2:k>9?5:10; put(0,h-b,w,b); put(0,0,l,h);
  for (let m=Math.ceil(um(l)/st1)*st1; m<um(w); m+=st1) { const X = px(m); x.moveTo(X,h-b); x.lineTo(X,h-b-5); } for (let r=Math.ceil(ur(h-b)/st1)*st1; r<ur(0); r+=st1) { const Yy = py(r); x.moveTo(l,Yy); x.lineTo(l+5,Yy); } x.stroke(); x.fillStyle = S.fg; const lb = (ph?2:1)*(k*st1<52 ? 2 : 1)*st1;
  for (let m=Math.ceil(um(l+16)/lb)*lb; m<um(w-26); m+=lb) S.pow(x, Math.round(m), px(m), h-b+(ph?13:18), ph?11:14, 'center'); for (let r=Math.ceil(ur(h-b-8)/lb)*lb; r<ur(60); r+=lb) S.pow(x, Math.round(r), l-4, py(r)+4, ph?10.5:14, 'right');
  x.font = `${ph?10.5:12.5}px Hei`; x.fillStyle = S.dim; x.textAlign = 'right'; const A1 = [px(um(l+8)), h-b-12]; x.textAlign = 'left'; const inV = ur(A1[1])>KW+now.h-now.c-um(A1[0]) && ur(A1[1])>GW+now.g-2*now.c+um(A1[0]); x.fillStyle = S.fu && !inV ? S.bg : S.dim; if (!S.fu) { x.lineWidth = 4; x.strokeStyle = '#000'; x.strokeText('横：质量，千克　竖：半径，米', A1[0]+4, A1[1]); } x.fillText('横：质量，千克　竖：半径，米', A1[0]+4, A1[1]); x.restore(); }
'电子 质子 氢原子 水分子 大肠杆菌 红细胞 人 蓝鲸 胡夫金字塔 地球 木星 太阳 参宿四 天狼伴星 人马座*A M87* 银河系 可观测宇宙 顶夸克 核糖体 新冠病毒 沙粒 月球 谷神星 J0740脉冲星 GW150914 球状星团M13 拉尼亚凯亚 果蝇 哈雷彗星 铀238核 富士山 昴星团 人的卵'.split(' ').forEach(s => { const a = named.find(a => a.n.replace(/ /g,'')===s); if (a) a.star = 1; });
named.sort((a,b) => (b.star||0)-(a.star||0));
{ const a = named.find(a => a.n==='人马座 A*'); if (a) a.star = 1; }

cv = S.canvas($('#c'), draw); let first = true; cv.onfit = () => { if (first) { first = false; home(0); const p = S.hash.get(); if (p.w) { const a = named.find(a => a.n===p.w); if (a) go(a, 0); } } };
const near = (X, Yy) => { let b = null, bd = 15**2; for (const a of A) { if (a.y>year) continue; const d = (px(a.X)-X)**2 + (py(a.R)-Yy)**2 - (a.big?50:0); if (d<bd) { bd = d; b = a; } } return b; };
// 画面为了拖动会抓走鼠标，按钮上的按下不能传过去，不然点了没反应
$$('.over button').forEach(b => b.addEventListener('pointerdown', e => e.stopPropagation()));
S.pan(st, v, () => cv.redraw(), { min:() => fitK()*.9, max:420, clamp:v => { const m = 60; v.x = Math.min(cv.W-m-box[0]*v.k, Math.max(m-box[1]*v.k, v.x)); v.y = Math.min(cv.H-m+box[3]*v.k, Math.max(m+box[2]*v.k, v.y)); },
  hover:(X,Yy,e) => { const a = near(X,Yy); if (a!==hov) { hov = a; cv.redraw(); st.style.cursor = a ? 'pointer' : 'grab'; } if (a) S.tip(`<b>${S.esc(a.n)}</b>${NAME[a.k]}　${S.mass(10**a.m)}　${S.len(2*10**a.r)}`, e); else S.tip(); }, leave:() => { hov = null; cv.redraw(); }, tap:(X,Yy) => { const a = near(X,Yy); if (a) show(a); } });
$('#zi').onclick = () => v.zoom(1.6,cv.W/2,cv.H/2); $('#zo').onclick = () => v.zoom(1/1.6,cv.W/2,cv.H/2); $('#za').onclick = () => home();

// 右栏
const tab = S.tabs($('#side')), det = $('#det');
const go = (a, ms=1100) => { const k = Math.max(v.k, Math.min(46, fitK()*4)); v.fly(cv.W/2-a.X*k, cv.H/2+a.R*k, k, ms); show(a); };
function show(a) { sel = a; tab('a'); S.hash.set({ w:a.n }); const M = 10**a.m, R = 10**a.r, d = 10**dens(a), comp = G*M/(R*C*C), qu = HB/(M*R*C), esc = Math.sqrt(2*G*M/R);
  det.innerHTML = `<h2>${S.esc(a.n)}</h2><div class="sub">${NAME[a.k]}${a.y>-3000 ? `，${S.yr(a.y)} 年${'粒核原分微'.includes(a.k)?'找到':a.k==='物'?'':'知道'}` : ''}</div>${a.t ? `<p>${a.t}</p>` : ''}<dl class="kv"><dt>质量</dt><dd>${S.mass(M)}</dd><dt>${a.s==='C'?'康普顿波长':'尺寸'}</dt><dd>${S.len(a.s==='C'?R:2*R)}</dd><dt>密度</dt><dd>${a.s==='C'?'谈不上':`${S.sci(d/1000)} 倍于水`}</dd></dl><h3>离墙有多远</h3><dl class="kv"><dt style="color:var(--red)">引力墙</dt><dd>${comp>.49 ? '就在墙上' : `再压小 ${S.sci(.5/comp)} 倍就是黑洞`}</dd><dt style="color:var(--blue)">量子墙</dt><dd>${qu>.9 ? '就在墙上' : `再缩小 ${S.sci(1/qu)} 倍就说不清它在哪里`}</dd><dt>逃逸速度</dt><dd>${a.k==='洞'?'光速':esc>1000 ? S.sci(esc/1000)+' 千米/秒' : S.sci(esc)+' 米/秒'}</dd></dl>${rel(a)}`; $$('[data-g]', det).forEach(b => b.onclick = () => go(named.find(q => q.n===b.dataset.g))); cv.redraw(); }
const rel = a => { const L = named.filter(b => b!==a).map(b => [Math.hypot(b.m-a.m,(b.r-a.r)*1.5), b]).sort((p,q) => p[0]-q[0]).slice(0,6); return `<h3>旁边</h3><ul class="list">${L.map(([,b]) => `<li><button data-g="${b.n}"><span>${b.n}</span><span>${S.len(2*10**b.r)}</span></button></li>`).join('')}</ul>`; };
det.innerHTML = `<h2>物理学管到哪里</h2><p>别的学问，国界是人划的。物理学的国界是三个数划的：光速 <span class="i">c</span>、普朗克常数 <span class="i">ħ</span>、引力常数 <span class="i">G</span>。</p><p>往右越重，往上越大，一格十倍。<span style="color:var(--red)">红线</span>右下，什么都会塌成黑洞；<span style="color:var(--blue)">蓝线</span>左下，什么都没有确定的位置。夹在中间的直角山谷，就是全部的疆域。</p><p>从夸克到宇宙，${S.num(N)} 样东西都在里面。它们只占了一条窄路，谷底那一大片从来没有人见过东西。</p><div class="btns"><button class="btn" id="b1">拧一拧常数</button><button class="btn" id="b2">一路走过去</button></div><h3>从哪里看起</h3><ul class="list">${['质子','氢原子','人','地球','太阳','J0740 脉冲星','人马座 A*','可观测宇宙'].map(n => `<li><button data-g="${n}"><span>${n}</span><span>${S.len(2*10**named.find(a => a.n===n).r)}</span></button></li>`).join('')}</ul>`;
$('#b1').onclick = () => tab('b'); $('#b2').onclick = () => tab('c'); $$('[data-g]', det).forEach(b => b.onclick = () => go(named.find(q => q.n===b.dataset.g)));
$('#q').oninput = e => { const s = e.target.value.trim().toLowerCase(); if (!s) return; const L = A.filter(a => a.n.toLowerCase().includes(s)).sort((a,b) => b.big-a.big || a.n.length-b.n.length).slice(0,30); det.innerHTML = L.length ? `<ul class="list">${L.map((a,i) => `<li><button data-i="${i}"><span>${S.esc(a.n)}</span><span>${NAME[a.k]}</span></button></li>`).join('')}</ul>` : '<p>没找到。外星行星和星系要用英文名，兽类用拉丁学名。</p>'; $$('[data-i]', det).forEach(b => b.onclick = () => go(L[b.dataset.i])); };
const TOUR = ['顶夸克','质子','铅 208 核','氢原子','碳六十','新冠病毒','大肠杆菌','人','三峡大坝','灶神星','地球','木星','太阳','天狼伴星','J0740 脉冲星','GW150914','人马座 A*','球状星团 M13','银河系','后发座星系团','可观测宇宙'].filter((_,i) => [0,1,3,5,7,9,10,11,12,13,14,16,18,20].includes(i));
$('#tour').innerHTML = TOUR.map(n => { const a = named.find(a => a.n===n); return `<li><button><span>${n}</span><span>${S.len(a.s==='C'?10**a.r:2*10**a.r)}</span></button></li>`; }).join(''); $$('#tour button').forEach((b,i) => b.onclick = () => { const a = named.find(a => a.n===TOUR[i]); const k = 34; v.fly(cv.W/2-a.X*k, cv.H/2+a.R*k, k, 1600); show(a); tab('c'); });

// 拧常数
const DEF = [['c','光速',C,'米/秒'],['h','普朗克常数',HB,'焦·秒'],['g','引力常数',G,'']];
const sliders = () => DEF.forEach(([k,,b,u]) => { const i = $('#s'+k); if (document.activeElement!==i) i.value = con[k]; $('#o'+k).innerHTML = con[k] ? `×10<sup>${(+con[k].toFixed(1)+'').replace('-','−')}</sup>` : '照旧'; });
$('#sl').innerHTML = DEF.map(([k,n]) => `<label class="sl"><span><span class="i">${k==='h'?'ħ':k==='g'?'G':'c'}</span>　${n}</span><output class="n" id="o${k}"></output><input type="range" id="s${k}" min="-12" max="12" step=".1" value="0"></label>`).join('');
DEF.forEach(([k]) => $('#s'+k).oninput = e => { let x = +e.target.value; if (Math.abs(x)<.25) x = 0; twist({ ...con, [k]:x }, 0); });
const PRE = [['照旧',0,0,0],['光速慢一半',-.301,0,0],['光速慢十倍',-1,0,0],['光速降到每秒 11 千米',LG(11186/C),0,0],['ħ 大十倍',0,1,0],['ħ 小十倍',0,-1,0],['没有量子',0,-12,0],['引力强一亿倍',0,0,8],['引力和电力一样强',0,0,36.1]].slice(0,8);
$('#pre').innerHTML = PRE.map((p,i) => `<button class="btn" data-i="${i}">${p[0]}</button>`).join(''); $$('#pre button').forEach(b => b.onclick = () => { const p = PRE[b.dataset.i]; twist({ c:p[1], h:p[2], g:p[3] }); if (!S.phone() || v.k>fitK()*1.5) home(); });
function report() { const w = con, z = !w.c&&!w.h&&!w.g, T = A.map(a => [a, ...world(a, w)]), hole = T.filter(t => t[3]===1 && t[0].k!=='洞'), melt = T.filter(t => t[3]===2), fuzzy = T.filter(t => t[3]===3), Z = Math.floor(137.036*Math.pow(10,w.c+w.h)), cap = 1.44*Math.pow(10,1.5*(w.h+w.c-w.g)), man = 1.7*Math.pow(10,2*w.h); const nm = L => L.filter(t => t[0].big).slice(0,9).map(t => t[0].n).join('、');
  $('#res').innerHTML = z ? '<p>现在是我们的世界。三堵界线都在原位。</p>'.replace('三堵界线','两堵墙') : `<h3>变成了什么样</h3><dl class="kv"><dt>还能有的元素</dt><dd>${Z>=118 ? '全都在' : Z<1 ? '一个也没有，原子立不住' : `到 ${Z} 号为止`}</dd><dt>人的身高</dt><dd>${S.len(man)}</dd><dt>白矮星的上限</dt><dd>${S.mass(cap*1.98841e30)}</dd><dt>塌成黑洞的</dt><dd>${S.num(hole.length)} 样</dd></dl>${hole.length ? `<p>塌掉的有：${nm(hole) || '许多恒星和行星'}${hole.length>9?'……':'。'}</p>` : ''}${melt.length ? `<p>电子的速度跟着 <span class="n">1/137</span> 这个数走。它一旦追上光速，重的原子就立不住。${S.num(melt.length)} 样由原子拼成的东西散了。</p>` : ''}${fuzzy.length ? `<p>${S.num(fuzzy.length)} 样东西缩得比自己的康普顿波长还小，再也说不清在哪里。</p>` : ''}`; }
sliders(); report();

// 年份
const tc = $('#tc'), ts = y => y<1500 ? .06*(y+3000)/4500 : .06+.94*Math.pow((y-1500)/526,1.6), ti = u => u<.06 ? u/.06*4500-3000 : 1500+526*Math.pow((u-.06)/.94,1/1.6);
const HN = 120, hist = Array(HN).fill(0); A.forEach(a => { if (a.y>1500) hist[Math.min(HN-1,Math.floor(ts(a.y)*HN))]++; });
const tcv = S.canvas(tc, ({ x, W:w, H:h }) => { x.clearRect(0,0,w,h); const b = h-16, mx = Math.max(...hist); x.fillStyle = S.a(.75); hist.forEach((n,i) => { if (n) { const hh = Math.max(1.5, Math.pow(n/mx,.42)*(b-6)); x.fillStyle = S.a((i+1)/HN<=ts(year)+.01 ? .8 : .25); x.fillRect(i/HN*w+.5, b-hh, w/HN-1, hh); } }); x.fillStyle = S.dim; x.font = '13px Cm'; x.textAlign = 'center'; for (const y of S.phone() ? [1600,1800,1900,1950,2000] : [1600,1700,1800,1850,1900,1925,1950,1975,2000,2026]) { x.fillText(y, Math.min(w-14,ts(y)*w), h-2); x.fillRect(ts(y)*w, b, 1, 3); } x.fillStyle = S.red; x.fillRect(ts(year)*w-1.5, 0, 3, b+3); });
const setY = y => { year = Math.round(y); if (year>=2026) year = 2026; $('#yr').textContent = S.yr(year); const n = A.reduce((s,a) => s+(a.y<=year),0); $('#cnt').innerHTML = `${S.num(n)} 样东西，从夸克到宇宙`; cv.redraw(); tcv.redraw(); };
const drag = e => { if (e.type==='pointerdown') { tc.setPointerCapture(e.pointerId); stop(); } if (e.buttons||e.type==='pointerdown') { const r = tc.getBoundingClientRect(); setY(ti(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)))); } }; tc.onpointerdown = drag; tc.onpointermove = drag;
let playing = 0; const pl = $('#pl'); const stop = () => { cancelAnimationFrame(playing); playing = 0; pl.innerHTML = S.PLAY; pl.setAttribute('aria-label','播放'); }; stop();
pl.onclick = () => { if (playing) return stop(); let u = year>=2026 ? ts(1590) : ts(year), t = performance.now(); pl.innerHTML = S.STOP; pl.setAttribute('aria-label','停'); const f = n => { u += (n-t)/15000; t = n; if (u>=1) { setY(2026); return stop(); } setY(ti(u)); playing = requestAnimationFrame(f); }; playing = requestAnimationFrame(f); };
setY(2026); window.__v = { v, go, twist, setY, named };
})();
