'use strict';
const $=id=>document.getElementById(id),grid=$('grid'),cells=[],colors=['#172334','#ffffff','#2059c8','#16a34a','#eab308','#f97316','#dc2626','#9333ea','#06b6d4','#795548'];
let board=Engine.blank(),undo=[],redo=[],stroke=null,pointer=null,last=null,tool='brush',replaying=false,timer=null;
const valid=a=>Array.isArray(a)&&a.every(s=>Array.isArray(s)&&s.every(c=>Number.isInteger(c.i)&&c.i>=0&&c.i<256&&['before','after'].every(k=>/^#[0-9a-f]{6}$/i.test(c[k]))));
try{const d=JSON.parse(localStorage.getItem('pixel.v1'));if(d&&valid(d.undo)&&valid(d.redo)){undo=d.undo;redo=d.redo;undo.forEach(a=>Engine.apply(board,a))}}catch{}
function say(t){$('status').textContent=t}
function save(){try{localStorage.setItem('pixel.v1',JSON.stringify({undo,redo}))}catch{say('Storage full; artwork remains in this session.')}}
function draw(b=board){cells.forEach((e,i)=>e.style.background=b[i])}
function sync(){draw();$('undo').disabled=replaying||!undo.length;$('redo').disabled=replaying||!redo.length;$('clear').disabled=replaying;$('export').disabled=replaying;$('demo').disabled=replaying;for(const t of ['brush','eraser','bucket','color'])$(t).disabled=replaying;for(const b of $('palette').children)b.disabled=replaying;$('count').textContent=undo.length+' committed actions · '+redo.length+' redo actions';$('replay').textContent=replaying?'Stop replay':'Replay'}
function commit(m){const a=[...m.values()].filter(c=>c.before!==c.after);if(a.length){undo.push(a);redo=[];save()}sync()}
function start(i){stroke=new Map();last=i;if(tool==='bucket'){Engine.flood(board,stroke,i,$('color').value);finish()}else paint(i)}
function paint(i){if(!stroke)return;for(const j of Engine.line(last,i))Engine.edit(board,stroke,j,tool==='eraser'?'#ffffff':$('color').value);last=i;draw()}
function finish(){if(stroke){commit(stroke);stroke=null}pointer=null;last=null}
function index(e){const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('#grid button');return cell?Number(cell.dataset.i):null}
for(let i=0;i<256;i++){const b=document.createElement('button');b.type='button';b.dataset.i=i;b.tabIndex=i===0?0:-1;b.setAttribute('aria-label','Row '+(Math.floor(i/16)+1)+', column '+(i%16+1));grid.append(b);cells.push(b)}
function focusCell(i){for(const b of cells)b.tabIndex=-1;cells[i].tabIndex=0;cells[i].focus({preventScroll:true})}
grid.addEventListener('pointerdown',e=>{if(replaying||pointer!==null||e.button!==0)return;const i=index(e);if(i===null)return;e.preventDefault();focusCell(i);pointer=e.pointerId;grid.setPointerCapture(pointer);start(i)});
grid.addEventListener('pointermove',e=>{if(pointer!==e.pointerId)return;const i=index(e);if(i!==null)paint(i)});
for(const t of ['pointerup','pointercancel','lostpointercapture'])grid.addEventListener(t,e=>{if(e.pointerId===pointer)finish()});
grid.addEventListener('keydown',e=>{if(replaying||pointer!==null||!e.target.matches('button'))return;const i=Number(e.target.dataset.i),d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-16,ArrowDown:16}[e.key];if(d){e.preventDefault();const n=d===-1&&i%16===0||d===1&&i%16===15||i+d<0||i+d>255?i:i+d;focusCell(n)}else if(e.key===' '||e.key==='Enter'){e.preventDefault();start(i);finish()}});
function back(){if(replaying||pointer!==null||!undo.length)return;const a=undo.pop();Engine.apply(board,a,true);redo.push(a);save();sync()}
function forward(){if(replaying||pointer!==null||!redo.length)return;const a=redo.pop();Engine.apply(board,a);undo.push(a);save();sync()}
$('undo').onclick=back;$('redo').onclick=forward;document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){e.preventDefault();if(e.key.toLowerCase()==='y'||e.shiftKey)forward();else back()}});
for(const t of ['brush','eraser','bucket'])$(t).onclick=()=>{tool=t;for(const k of ['brush','eraser','bucket'])$(k).setAttribute('aria-pressed',k===t)};
for(const c of colors){const b=document.createElement('button');b.style.background=c;b.setAttribute('aria-label',c);b.onclick=()=>{$('color').value=c;$('brush').click();for(const x of $('palette').children)x.setAttribute('aria-pressed',x===b)};$('palette').append(b)}
$('color').oninput=()=>{$('brush').click();for(const b of $('palette').children)b.setAttribute('aria-pressed','false')};
$('clear').onclick=()=>{if(replaying||pointer!==null)return;const m=new Map();board.forEach((_,i)=>Engine.edit(board,m,i,'#ffffff'));commit(m)};
function stop(){clearTimeout(timer);replaying=false;sync();say('Replay ended.');$('timeline').value=0}
$('replay').onclick=()=>{if(replaying){stop();return}finish();replaying=true;const copy=Engine.blank(),actions=undo.slice();let i=0;$('timeline').max=Math.max(1,actions.length);$('timeline').value=0;sync();draw(copy);say('Replaying '+actions.length+' strokes');function tick(){if(!replaying)return;if(i===actions.length){stop();return}Engine.apply(copy,actions[i++]);$('timeline').value=i;draw(copy);timer=setTimeout(tick,300/Number($('speed').value))}timer=setTimeout(tick,300/Number($('speed').value))};
$('export').onclick=()=>{if(replaying)return;const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');board.forEach((color,i)=>{ctx.fillStyle=color;ctx.fillRect(i%16*16,Math.floor(i/16)*16,16,16)});const a=document.createElement('a');a.download='pixelreplay.png';a.href=c.toDataURL();a.click()};$('gridlines').onclick=()=>{const on=$('gridlines').getAttribute('aria-pressed')!=='true';$('gridlines').setAttribute('aria-pressed',on);grid.classList.toggle('no-grid',!on)};$('demo').onclick=()=>{if(replaying||pointer!==null)return;if(undo.length&&!confirm('Replace current artwork with the sample?'))return;undo=Engine.sample();redo=[];board=Engine.blank();undo.forEach(a=>Engine.apply(board,a));save();sync();say('Sample loaded. Replay to watch each stroke.')};sync();
