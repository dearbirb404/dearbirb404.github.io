"use strict";
const $ = id => document.getElementById(id);
const plot = $("plot"), runs = $("runs");
const format = n => Math.abs(n)>1e6 || (n && Math.abs(n)<1e-6) ? n.toExponential(5) : n.toFixed(6);
let points = [], index = -1, cursor, glint, x, y;

function pick(i) {
  const point = points[i];
  if (!point || !glint) return;
  index = i;
  $("prevPoint").disabled = i===0;
  $("nextPoint").disabled = i===points.length-1;
  cursor.setAttribute("x1",x(i));
  cursor.setAttribute("x2",x(i));
  cursor.setAttribute("y1",y(i));
  glint.setAttribute("transform","translate("+x(i)+" "+y(i)+")");
  const step = "第 "+point[0]+" 步";
  $("step").textContent = step;
  $("value").textContent = format(point[1]);
  $("value").title = String(point[1]);
  plot.setAttribute("aria-valuenow",i+1);
  plot.setAttribute("aria-valuetext",step+"，损失 "+point[1]);
}

function draw() {
  const width = plot.clientWidth, height = plot.clientHeight, n = points.length;
  if (!width || !n) return;
  const min = points.reduce((m,p)=>Math.min(m,p[1]),0);
  const max = points.reduce((m,p)=>Math.max(m,p[1]),0);
  const bound = Math.max(-min,max) || 1;
  const unit = 10**Math.max(-300,Math.floor(Math.log10(bound)));
  const top = Math.ceil(max/unit)*unit, bottom = Math.floor(min/unit)*unit;
  const span = top-bottom || 1;
  const big = bound>999 || bound<.1;
  const left = (big?68:min<0?48:36)*Math.max(1,width/640), right = width-18, baseline = height-30;
  const first = points[0][0], last = points[n-1][0];
  x = i => n===1 ? (left+right)/2 : left+(right-left)*(points[i][0]-first)/(last-first);
  y = i => 14+(baseline-14)*(1-(points[i][1]-bottom)/span);
  plot.setAttribute("viewBox","0 0 "+width+" "+height);
  plot.setAttribute("aria-valuemax",n);
  plot.replaceChildren();
  const add = (name, attrs, text, parent=plot) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg",name);
    for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
    if (text !== undefined) el.textContent = text;
    parent.append(el);
    return el;
  };
  const wash = add("linearGradient",{id:"wash",x1:0,y1:0,x2:0,y2:1});
  add("stop",{offset:0,"stop-color":"#ffda83","stop-opacity":.17},null,wash);
  add("stop",{offset:1,"stop-color":"#ffda83","stop-opacity":0},null,wash);
  for(let j=0;j<=4;j++) {
    const py = 14+(baseline-14)*j/4, v = bottom+span*(4-j)/4;
    add("line",{x1:left,x2:right,y1:py,y2:py,class:"grid"});
    add("text",{x:left-9,y:py+4,"text-anchor":"end"},v && big ? v.toExponential(1) : +v.toFixed(3));
  }
  const path = [];
  let lastTick = -Infinity;
  for(let i=0;i<n;i++) {
    const px = x(i), py = y(i);
    path.push(px.toFixed(2)+","+py.toFixed(2));
    const label = String(points[i][0]), gap = Math.max(48,label.length*9+14);
    if (n===1 || (px-lastTick>=gap && (right-px>=gap || i===n-1))) {
      const anchor = i===n-1 && label.length>4 ? "end" : "middle";
      add("text",{x:px,y:height-7,"text-anchor":anchor},label);
      lastTick=px;
    }
  }
  if(n>1) {
    const line = path.join(" ");
    add("polygon",{points:left+","+baseline+" "+line+" "+right+","+baseline,fill:"url(#wash)"});
    add("polyline",{points:line,class:"trace"});
  }
  if(n<=width/8) {
    for(let i=0;i<n;i++) add("circle",{cx:x(i),cy:y(i),r:2.55,class:"dot"});
  }
  cursor=add("line",{class:"cursor",y2:baseline});
  glint=add("path",{class:"glint",d:"M0 -11 Q1 -2 10 0 Q2 1 0 11 Q-1 2 -10 0 Q-2 -1 0 -11Z"});
  pick(index);
}

function inspect(event) {
  if (!points.length) return;
  const px = event.clientX - plot.getBoundingClientRect().left;
  let lo = 0, hi = points.length-1;
  while (lo<hi) {
    const mid=Math.floor((lo+hi)/2);
    if (px<(x(mid)+x(mid+1))/2) hi=mid;
    else lo=mid+1;
  }
  pick(lo);
}
plot.onpointerdown = event => {
  plot.setPointerCapture(event.pointerId);
  inspect(event);
};
plot.onpointermove = event => {
  if (plot.hasPointerCapture(event.pointerId)) inspect(event);
};
plot.onkeydown = event => {
  const at = {ArrowLeft:index-1, ArrowDown:index-1, ArrowRight:index+1,
              ArrowUp:index+1, Home:0, End:points.length-1}[event.key];
  if (at !== undefined) { event.preventDefault(); pick(at); }
};
$("prevPoint").onclick = () => pick(index-1);
$("nextPoint").onclick = () => pick(index+1);
new ResizeObserver(draw).observe(plot);

const lessons = [{"version":"原稿","seed":331,"tokens":74,"loss":[4.469598770141602,4.2672529220581055,3.9769461154937744,3.715024471282959,3.449432373046875,3.1930761337280273,2.945788860321045,2.7064504623413086,2.470205307006836,2.2488527297973633,2.018332004547119,1.7994236946105957,1.5674781799316406,1.3509063720703125,1.1313655376434326,0.926550030708313,0.7410634756088257,0.5651229023933411,0.4090064465999603,0.2837839722633362]},{"version":"原稿","seed":887,"tokens":74,"loss":[4.469598770141602,4.268471717834473,3.9759345054626465,3.7113804817199707,3.4380483627319336,3.1892318725585938,2.9449706077575684,2.6934499740600586,2.471313714981079,2.2338666915893555,2.000582695007324,1.7756003141403198,1.5527446269989014,1.3278287649154663,1.1163392066955566,0.9106552600860596,0.7308288216590881,0.554527759552002,0.4124867022037506,0.2856220304965973]},{"version":"原稿","seed":2909,"tokens":74,"loss":[4.469598770141602,4.258653163909912,3.988814353942871,3.7018017768859863,3.4425196647644043,3.1896119117736816,2.944157361984253,2.698615789413452,2.46767520904541,2.236574411392212,1.9993715286254883,1.7681474685668945,1.5524377822875977,1.3262112140655518,1.1168640851974487,0.9237048625946045,0.7358888387680054,0.5663622617721558,0.41866394877433777,0.28676313161849976]},{"version":"修订","seed":331,"tokens":75,"loss":[4.852977752685547,4.652984142303467,4.337900638580322,4.06436014175415,3.805039882659912,3.546024799346924,3.298400402069092,3.060267925262451,2.836824893951416,2.610013008117676,2.3780672550201416,2.1553401947021484,1.9114234447479248,1.6746926307678223,1.4365378618240356,1.218468189239502,1.0092626810073853,0.8032113313674927,0.6158506274223328,0.45069557428359985]},{"version":"修订","seed":887,"tokens":75,"loss":[4.852977752685547,4.648900032043457,4.350873947143555,4.075629711151123,3.814873218536377,3.5561718940734863,3.3102095127105713,3.0711488723754883,2.842982769012451,2.6083731651306152,2.382140636444092,2.1468865871429443,1.9127906560897827,1.6689457893371582,1.4478799104690552,1.223976492881775,1.0170820951461792,0.8160932064056396,0.6231734156608582,0.4562366008758545]},{"version":"修订","seed":2909,"tokens":75,"loss":[4.852977752685547,4.647700309753418,4.347135066986084,4.068202972412109,3.798403739929199,3.550649404525757,3.305051803588867,3.0561299324035645,2.822329044342041,2.5994997024536133,2.3696651458740234,2.1390106678009033,1.9005165100097656,1.6683440208435059,1.4441795349121094,1.2223234176635742,1.024125099182129,0.8162703514099121,0.6396797895431519,0.46700674295425415]}];
for (const lesson of lessons) {
  runs.add(new Option("独立试验 · "+lesson.version+" · 种子 "+lesson.seed));
}

function show(i) {
  runs.selectedIndex=i;
  const lesson=lessons[i];
  $("prior").disabled=i===0;
  $("next").disabled=i===lessons.length-1;
  points=lesson.loss.map((value,step)=>[step+1,value]);
  if(index<0) index=points.length-1;
  $("facts").replaceChildren();
  for (const [label,value] of [
    ["教材",lesson.version],["随机种子",lesson.seed],["模型","Qwen3-0.6B"],
    ["方法","LoRA"],["记录点数",points.length],["目标词元 / 步",lesson.tokens]
  ]) {
    const term=document.createElement("dt"), detail=document.createElement("dd");
    term.textContent=label;
    detail.textContent=value;
    $("facts").append(term,detail);
  }
  draw();
}
$("details").onclick=()=>$("info").showModal();
$("close").onclick=()=>$("info").close();
$("prior").onclick=()=>show(runs.selectedIndex-1);
$("next").onclick=()=>show(runs.selectedIndex+1);
runs.onchange=()=>show(runs.selectedIndex);
$("details").hidden=$("choose").hidden=$("graph").hidden=false;
show(lessons.findIndex(row=>row.seed===887));
