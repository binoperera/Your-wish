(function(){
  var $=function(i){return document.getElementById(i)};
  var her=(CONFIG.herName||'').trim();
  if(her)$('ytitle').textContent='You said yes, '+her+'!';

  // snow + confetti
  var c=$('snow'),x=c.getContext('2d'),W,H,f=[],conf=[];
  function size(){W=c.width=innerWidth;H=c.height=innerHeight}
  size();addEventListener('resize',size);
  for(var i=0;i<90;i++)f.push({x:Math.random()*2000,y:Math.random()*1200,r:Math.random()*2.6+.8,s:Math.random()*.8+.3,d:Math.random()*6.28});
  (function tick(){
    x.clearRect(0,0,W,H);x.fillStyle='rgba(255,255,255,.85)';
    f.forEach(function(p){p.y+=p.s;p.d+=.01;p.x+=Math.sin(p.d)*.4;if(p.y>H){p.y=-5;p.x=Math.random()*W}x.beginPath();x.arc(p.x%W,p.y,p.r,0,7);x.fill()});
    conf=conf.filter(function(q){return q.a>0});
    conf.forEach(function(q){q.x+=q.vx;q.y+=q.vy;q.vy+=q.g;q.a-=.007;x.globalAlpha=Math.max(q.a,0);x.fillStyle=q.c;x.fillRect(q.x,q.y,q.r,q.r*1.6)});
    x.globalAlpha=1;requestAnimationFrame(tick);
  })();
  function confetti(){
    var cols=['#f4d58d','#e0475b','#ffffff','#7bd88f','#ff9fb2'];
    for(var i=0;i<160;i++)conf.push({x:innerWidth/2,y:innerHeight/3,vx:(Math.random()-.5)*15,vy:Math.random()*-13-2,g:.28,r:Math.random()*5+3,c:cols[i%5],a:1});
  }
  if(window.Music)Music.auto('romance');
  setTimeout(confetti,300);setTimeout(confetti,1400);

  // choices + reply
  var choice='';
  $('opts').addEventListener('click',function(e){
    var b=e.target.closest('.opt');if(!b)return;
    document.querySelectorAll('.opt').forEach(function(o){o.setAttribute('aria-pressed','false')});
    b.setAttribute('aria-pressed','true');choice=b.dataset.v;build();
  });
  $('day').addEventListener('input',build);$('time').addEventListener('input',build);
  function text(){
    var t="Yes, I'd love to go on a date with you! 💖";
    if(choice)t+="\nI pick: "+choice+".";
    if($('day').value)t+="\nDay: "+$('day').value+($('time').value?" at "+$('time').value:"")+".";
    t+="\nMerry Christmas 🎄"+(her?" - "+her:"");
    return t;
  }
  function build(){
    var m=$('msg');m.style.display='block';m.textContent=text();
    var wa=$('wa'),n=(CONFIG.whatsapp||'').replace(/\D/g,'');
    if(n){wa.style.display='inline-block';wa.href='https://wa.me/'+n+'?text='+encodeURIComponent(text())}
  }
  build();
  $('copy').addEventListener('click',function(){
    build();var b=this;
    try{navigator.clipboard.writeText(text()).then(function(){b.textContent='Copied! Paste it to me 💌'},function(){b.textContent='Select the text above and copy it 💌'})}
    catch(e){b.textContent='Select the text above and copy it 💌'}
  });
})();
