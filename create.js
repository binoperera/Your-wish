(function(){
  /* Optional access code. Leave "" to let anyone use this page. (It only keeps casual visitors out.) */
  var ACCESS_CODE="";

  var $=function(i){return document.getElementById(i)};
  var D=JSON.parse(JSON.stringify(CONFIG)); // defaults, captured before any link data is used
  var ROWS_R=6,ROWS_W=4;

  function gate(){
    $('gate').hidden=false;
    function go(){
      if($('code').value.trim()===ACCESS_CODE){try{sessionStorage.setItem('cc','1')}catch(e){}$('gate').hidden=true;init()}
      else $('codeerr').textContent='That code is not right. Please try again.';
    }
    $('codego').addEventListener('click',go);
    $('code').addEventListener('keydown',function(e){if(e.key==='Enter')go()});
  }
  var ok=!ACCESS_CODE;try{if(sessionStorage.getItem('cc')==='1')ok=true}catch(e){}
  if(ok)init();else gate();

  function init(){
    $('app').hidden=false;
    $('her').value=D.herName||'';$('me').value=D.myName||'';$('wa').value=D.whatsapp||'';
    $('ltext').value=(D.letter||[]).join('\n\n');
    $('signoff').value=D.signoff||'';
    $('lockchk').checked=D.lock!==false;
    $('when').value=(D.christmas||'2026-12-25T00:00:00').slice(0,16);
    $('nopress').value=D.noPressure||'';$('softno').value=D.softNo||'';
    var rr='';
    for(var i=0;i<ROWS_R;i++){var r=(D.reasons||[])[i]||['',''];
      rr+='<div class="pair"><input type="text" id="re'+i+'" maxlength="8" value="'+esc(r[0])+'" aria-label="Emoji '+(i+1)+'"><input type="text" id="rt'+i+'" maxlength="140" value="'+esc(r[1])+'" aria-label="Reason '+(i+1)+'" placeholder="Something about her..."></div>'}
    $('reasonRows').innerHTML=rr;
    var ww='';
    for(var k=0;k<ROWS_W;k++){var w=(D.wishes||[])[k]||['','',''];
      ww+='<div class="pair3"><input type="text" id="we'+k+'" maxlength="8" value="'+esc(w[0])+'" aria-label="Wish emoji '+(k+1)+'"><input type="text" id="wt'+k+'" maxlength="60" value="'+esc(w[1])+'" aria-label="Wish title '+(k+1)+'" placeholder="Title"><input type="text" id="wl'+k+'" maxlength="140" value="'+esc(w[2])+'" aria-label="Wish line '+(k+1)+'" placeholder="One line"></div>'}
    $('wishRows').innerHTML=ww;
  }
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}
  function same(a,b){return JSON.stringify(a)===JSON.stringify(b)}

  function collect(){
    var o={},v;
    v=$('her').value.trim();if(v!==(D.herName||''))o.h=v;
    v=$('me').value.trim();if(v!==(D.myName||''))o.m=v;
    v=$('wa').value.replace(/\D/g,'');if(v!==(D.whatsapp||''))o.w=v;
    var paras=$('ltext').value.split(/\n\s*\n/).map(function(s){return s.replace(/\s*\n\s*/g,' ').trim()}).filter(Boolean);
    if(!same(paras,D.letter))o.t=paras;
    v=$('signoff').value.trim();if(v!==(D.signoff||''))o.s=v;
    var rs=[];for(var i=0;i<ROWS_R;i++){var t=$('rt'+i).value.trim();if(t)rs.push([$('re'+i).value.trim()||'💖',t])}
    if(!same(rs,D.reasons))o.r=rs;
    var ws=[];for(var k=0;k<ROWS_W;k++){var wt=$('wt'+k).value.trim();if(wt)ws.push([$('we'+k).value.trim()||'🎁',wt,$('wl'+k).value.trim()])}
    if(!same(ws,D.wishes))o.x=ws;
    if($('lockchk').checked!==(D.lock!==false))o.k=$('lockchk').checked;
    v=$('when').value;if(v&&v.slice(0,16)!==(D.christmas||'').slice(0,16))o.d=v+':00';
    v=$('nopress').value.trim();if(v!==(D.noPressure||''))o.p=v;
    v=$('softno').value.trim();if(v!==(D.softNo||''))o.n=v;
    return o;
  }
  function encode(o){
    var bytes=new TextEncoder().encode(JSON.stringify(o)),bin='';
    for(var i=0;i<bytes.length;i++)bin+=String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }
  var link='';
  function show(url,note){
    link=url;
    $('linkbox').textContent=link;
    $('preview').href=link+(link.indexOf('?')>-1?'':'')+'#preview';$('test').href=link;
    $('result').style.display='block';
    $('len').textContent=note;
    $('copy').textContent='Copy link';
    $('result').scrollIntoView({behavior:'smooth',block:'center'});
  }
  $('f').addEventListener('submit',function(e){
    e.preventDefault();
    var o=collect(),base=new URL('./',location.href).href;
    if(!Object.keys(o).length){show(base,'No changes made, so this is the plain page.');return}
    var enc=encode(o),longLink=base+'?c='+enc,btn=$('make');
    btn.disabled=true;btn.textContent='Making your link...';
    function done(){btn.disabled=false;btn.textContent='Create my link 💌'}
    fetch(base+'api/save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({c:enc})})
      .then(function(r){return r.json().then(function(d){return {ok:r.ok,d:d}})})
      .then(function(x){
        done();
        if(x.ok&&x.d.id)show(base+'?s='+x.d.id,'Short link ('+(base.length+3+x.d.id.length)+' characters). Saved for about 13 months.');
        else{
          var why=x.d&&x.d.error==='too_many'?'Too many links made this hour, so this is the long version. Try again later for a short one.':'The short-link database is not connected yet, so this is the long version. It works the same.';
          show(longLink,why+' ('+longLink.length+' characters)');
        }
      })
      .catch(function(){done();show(longLink,'Could not reach the short-link service, so this is the long version. It works the same. ('+longLink.length+' characters)')});
  });
  $('copy').addEventListener('click',function(){
    var b=this;
    try{navigator.clipboard.writeText(link).then(function(){b.textContent='Copied! 🎉'},function(){sel()})}catch(x){sel()}
    function sel(){var r=document.createRange();r.selectNodeContents($('linkbox'));var s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent='Selected. Press Copy on your keyboard'}
  });

  // snow
  var c=$('snow'),x=c.getContext('2d'),W,H,f=[];
  function size(){W=c.width=innerWidth;H=c.height=innerHeight}size();addEventListener('resize',size);
  for(var i=0;i<60;i++)f.push({x:Math.random()*2000,y:Math.random()*1200,r:Math.random()*2.4+.7,s:Math.random()*.7+.3,d:Math.random()*6.28});
  (function tick(){x.clearRect(0,0,W,H);x.fillStyle='rgba(255,255,255,.75)';
    f.forEach(function(p){p.y+=p.s;p.d+=.01;p.x+=Math.sin(p.d)*.4;if(p.y>H){p.y=-5;p.x=Math.random()*W}x.beginPath();x.arc(p.x%W,p.y,p.r,0,7);x.fill()});
    requestAnimationFrame(tick)})();
})();
