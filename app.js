
const $=id=>document.getElementById(id);
const n=id=>parseFloat($(id).value)||0;
const eur=v=>new Intl.NumberFormat('nl-BE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(v);
const mr=r=>Math.pow(1+r/100,1/12)-1;
function sim(p,m,rate,y){let b=p,a=[p];const i=mr(rate);for(let k=1;k<=y*12;k++){b=b*(1+i)+m;if(k%12==0)a.push(b)}return a}
function rente(){if(!$('p'))return;
 const p=n('p'),m=n('m'),y=Math.max(1,Math.min(60,Math.round(n('y')))),r=n('r'),c=n('c'),inf=n('i');
 const net=sim(p,m,r-c,y),gross=sim(p,m,r,y),end=net[y],paid=p+m*12*y;
 $('o1').textContent=eur(end);$('o2').textContent=eur(paid);$('o3').textContent=eur(end-paid);
 $('o4').textContent=eur(end/Math.pow(1+inf/100,y));$('o5').textContent=eur(gross[y]-end);
 draw(net,y,p,m)
}
function draw(net,y,p,m){
 const cv=$('ch'),d=devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;if(!w)return;
 cv.width=w*d;cv.height=h*d;const x=cv.getContext('2d');x.scale(d,d);
 const css=getComputedStyle(document.documentElement),ac=css.getPropertyValue('--ac'),mu=css.getPropertyValue('--mu'),bd=css.getPropertyValue('--bd');
 const L=52,B=24,T=8,R=8,mx=Math.max(...net,1),X=i=>L+(w-L-R)*i/y,Y=v=>h-B-(h-B-T)*v/mx;
 x.font='12px system-ui';x.fillStyle=mu;x.strokeStyle=bd;x.lineWidth=1;
 for(let k=0;k<=4;k++){const v=mx*k/4,yy=Y(v);x.beginPath();x.moveTo(L,yy);x.lineTo(w-R,yy);x.stroke();x.textAlign='right';x.fillText(v>=1e6?(v/1e6).toFixed(1)+' mln':Math.round(v/1000)+'k',L-6,yy+4)}
 x.textAlign='center';[0,.5,1].forEach(f=>x.fillText(Math.round(y*f)+' j',X(y*f),h-6));
 x.beginPath();net.forEach((v,i)=>i?x.lineTo(X(i),Y(v)):x.moveTo(X(i),Y(v)));x.strokeStyle=ac;x.lineWidth=2.5;x.stroke();
 x.beginPath();net.forEach((v,i)=>{const q=p+m*12*i;i?x.lineTo(X(i),Y(q)):x.moveTo(X(i),Y(q))});x.strokeStyle=mu;x.setLineDash([5,4]);x.lineWidth=1.5;x.stroke();x.setLineDash([]);
 x.textAlign='left';x.fillStyle=ac;x.fillText('Vermogen',L+8,T+12);x.fillStyle=mu;x.fillText('Ingelegd (stippellijn)',L+84,T+12)
}
function tax(){if(!$('b'))return;
 const b=n('b'),s=n('s'),o=n('o'),e=n('e');
 const gain=s-b,bondG=Math.max(0,n('bd')),eqG=Math.max(0,gain-bondG);
 const taxable=Math.max(0,eqG+o-e),t=taxable*0.10+bondG*0.30;
 const held=eqG*0.10+bondG*0.30,diff=t-held;
 $('t1').textContent=eur(t);$('t2').textContent=eur(gain);$('t3').textContent=eur(s-t);$('t4').textContent=eur(held);$('t5').textContent=eur(Math.abs(diff));$('t5l').textContent=diff>0.5?'Nog te betalen bij aangifte':'Terug te vorderen via aangifte';
 $('tn').textContent=gain<=0&&bondG===0?'Geen winst op deze verkoop, dus geen meerwaardebelasting. Een verlies kan je mogelijk aftrekken van winsten in hetzelfde jaar.':taxable==0&&bondG==0?'Je blijft binnen de vrijstelling: je betaalt geen meerwaardebelasting. Bij opt-in kan je wat de bank inhield terugvorderen via je aangifte.':'Het belastbare deel is je winst min de vrijstelling, aan 10%'+(bondG>0?', plus 30% op het rentedeel (Reynders-taks, zonder vrijstelling).':'.')
}
function need(G,P,rate,y){const N=y*12,i=mr(rate);if(Math.abs(i)<1e-12)return Math.max(0,(G-P)/N);const f=Math.pow(1+i,N);return Math.max(0,(G-P*f)*i/(f-1))}
function doel(){if(!$('gg'))return;
 const G0=n('gg'),P=n('gp'),y=Math.max(1,Math.min(60,Math.round(n('gy')))),r=n('gr'),c=n('gc'),inf=n('gi'),real=$('gm').value==='real';
 const G=real?G0*Math.pow(1+inf/100,y):G0,net=r-c,m=need(G,P,net,y),paid=P+m*12*y;
 $('d1').textContent=eur(m);$('d2').textContent=eur(m===0?P:paid);$('d3').textContent=m===0?'–':eur(G-paid);
 $('d5').textContent=eur(need(G,P,net-2,y));$('d6').textContent=eur(need(G,P,net+2,y));
 $('dn').textContent=(real?'Je doel van '+eur(G0)+' in euro’s van vandaag is over '+y+' jaar nominaal ongeveer '+eur(G)+' (bij '+inf+'% inflatie). ':'')+(m===0?'Je startkapitaal haalt dit doel al zonder extra inleg.':'')
}
document.querySelectorAll('input,select').forEach(i=>i.addEventListener('input',()=>{rente();tax();doel()}));
addEventListener('resize',rente);
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',rente);
rente();tax();doel();
