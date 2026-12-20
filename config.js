/* =========== CONFIG: change these, then deploy =========== */
var CONFIG = {
  herName: "",            // her name, e.g. "Anna". Leave "" to keep it generic.
  myName: "",             // your name, e.g. "Sam"
  whatsapp: "",           // your number with country code, digits only, e.g. "94771234567". Leave "" to hide the send button.
  christmas: "2026-12-25T00:00:00",   // unlock moment, in HER device's local time
  showCreateLink: true,   // shows "Your partner is waiting for your message" with a link to create.html. Set false on a page you send to someone special.
  lock: true,             // true = hidden until the date above. false = open now.
  // To preview while locked, open your link with #preview at the end.
  // ===== THE LETTER (use {name} for her name; it becomes "you" if herName is empty) =====
  letter: [
    "I wanted to send you something warmer than a regular text this Christmas.",
    "You have a way of making ordinary days feel brighter, and I've been smiling more since you came into my life. I hope this season brings you cozy evenings, good food, people you love, and every wish you quietly made.",
    "Whatever the new year brings, I hope it brings you plenty of reasons to laugh."
  ],
  signoff: "With a warm heart",          // your name is added after it automatically
  // ===== NO-PRESSURE LINES (shown near the question) =====
  noPressure: "Whatever your answer is, I'm glad I made this for you.",
  softNo: "That's completely okay. Thank you for opening this and for being you. Merry Christmas 🎄",
  // ===== WHAT I WISH FOR YOU: [emoji, title, line] =====
  wishes: [
    ["☕","Slow mornings","With a warm drink and nowhere you need to be."],
    ["😂","Big laughs","The kind that make your cheeks hurt."],
    ["🌟","Your dreams coming true","Especially the ones you haven't told anyone."],
    ["💌","And maybe, a little time with me","Which brings me to the next part."]
  ],
  // ===== THINGS I LIKE ABOUT YOU: [emoji, text]. Make these REAL and specific. =====
  reasons: [              // each one: [emoji, text]. Edit these to be about HER. Specific beats generic.
    ["😊","Your smile makes my whole day better"],
    ["💬","You're so easy to talk to"],
    ["✨","You make ordinary moments feel special"],
    ["😂","Your laugh is my favourite sound"],
    ["💛","You're kind in a way that's real"],
    ["🌙","You're the person I think about at night"]
  ]
};

/* Reads personal details from the link (?c=...) made by create.html. If there is no ?c=, the values above are used. */
(function(){
  try{
    var sp=new URLSearchParams(location.search),q=sp.get('c'),sid=sp.get('s');
    if(!q&&sid&&/^[A-Za-z0-9]{4,12}$/.test(sid)){ // short link: fetch the saved details (synchronously, so the page builds with them)
      var x=new XMLHttpRequest();x.open('GET','api/get?id='+sid,false);
      try{x.send()}catch(e){}
      if(x.status===200){try{q=JSON.parse(x.responseText).c}catch(e){}}
    }
    if(!q)return;
    var s=q.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';
    var bin=atob(s),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    var j=JSON.parse(new TextDecoder().decode(u));
    function str(v,n){return typeof v==='string'?v.slice(0,n):null}
    function pairs(a,k,lens){return Array.isArray(a)?a.slice(0,k).map(function(r){return lens.map(function(n,x){return str(Array.isArray(r)?r[x]:'',n)||''})}):null}
    var v;
    if((v=str(j.h,40))!==null)CONFIG.herName=v;
    if((v=str(j.m,40))!==null)CONFIG.myName=v;
    if((v=str(j.w,20))!==null)CONFIG.whatsapp=v.replace(/\D/g,'');
    if((v=str(j.d,25))!==null&&!isNaN(new Date(v)))CONFIG.christmas=v;
    if(typeof j.k==='boolean')CONFIG.lock=j.k;
    if((v=str(j.s,60))!==null)CONFIG.signoff=v;
    if((v=str(j.p,160))!==null)CONFIG.noPressure=v;
    if((v=str(j.n,260))!==null)CONFIG.softNo=v;
    if(Array.isArray(j.t))CONFIG.letter=j.t.slice(0,8).map(function(t){return str(t,900)||''}).filter(Boolean);
    if((v=pairs(j.r,6,[8,140])))CONFIG.reasons=v.filter(function(r){return r[1]});
    if((v=pairs(j.x,4,[8,60,140])))CONFIG.wishes=v.filter(function(r){return r[1]});
  }catch(e){}
})();
