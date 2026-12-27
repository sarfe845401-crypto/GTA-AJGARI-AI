(() => {
  "use strict";
  if (window.__AJGARI_NPC_TALK__) return;
  window.__AJGARI_NPC_TALK__ = true;
  const API = "https://gta-ajgari-ai.onrender.com/chat";
  const names = ["गाँव वाले","गुफरान","तबरेज","अली","रहीम चाचा","शकील भाई"];
  const lines = [
    "अरे भाई! कैसे हो? अजगरी गाँव में आपका स्वागत है।",
    "सलाम भाई! कहाँ जा रहे हो? कुछ मदद चाहिए?",
    "आज गाँव में बड़ी रौनक है। चलो, थोड़ा घूमते हैं!",
    "भाई, बाजार की तरफ जाना हो तो सड़क से सीधे चले जाना।"
  ];
  let current = null, lastAuto = 0;
  const style = document.createElement("style");
  style.textContent = `
    #ajgari-talk-hint{position:fixed;left:50%;bottom:calc(152px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:99980;background:#111827ed;color:#fff;border:1px solid #fbbf24;border-radius:13px;padding:9px 13px;font:700 13px system-ui;display:none;pointer-events:none;box-shadow:0 5px 20px #0008}
    #ajgari-talk-btn{position:fixed;right:18px;bottom:calc(155px + env(safe-area-inset-bottom));z-index:99981;display:none;border:1px solid #fde68a;border-radius:16px;background:linear-gradient(135deg,#b45309,#f59e0b);color:#fff;padding:13px 17px;font:900 14px system-ui;box-shadow:0 5px 20px #0009}
    #ajgari-npc-box{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:99982;width:min(420px,calc(100vw - 24px));display:none;background:#111827f5;color:#fff;border:1px solid #d6a82d;border-radius:16px;padding:13px;font:14px system-ui;box-shadow:0 12px 35px #000b}
    #ajgari-npc-box.open{display:block}
    #ajgari-npc-title{font-weight:900;color:#fde68a;margin-bottom:7px}
    #ajgari-npc-log{max-height:130px;overflow:auto;white-space:pre-wrap;line-height:1.45;margin:6px 0 10px}
    #ajgari-npc-row{display:flex;gap:7px}
    #ajgari-npc-input{flex:1;min-width:0;background:#0b1220;color:#fff;border:1px solid #64748b;border-radius:9px;padding:10px;font:14px system-ui}
    #ajgari-npc-send,#ajgari-npc-close{border:0;border-radius:9px;padding:9px 12px;font-weight:900}
    #ajgari-npc-send{background:#fbbf24;color:#211400} #ajgari-npc-close{background:#334155;color:#fff;float:right}
    body.in-car #ajgari-talk-btn,body.in-car #ajgari-talk-hint{display:none!important}
  `;
  document.head.appendChild(style);
  const hint=document.createElement("div"); hint.id="ajgari-talk-hint"; hint.textContent="पास में गाँव वाला है";
  const btn=document.createElement("button"); btn.id="ajgari-talk-btn"; btn.type="button"; btn.textContent="🗣 बात करें";
  const box=document.createElement("section"); box.id="ajgari-npc-box";
  box.innerHTML='<button id="ajgari-npc-close" type="button">बंद करें</button><div id="ajgari-npc-title">गाँव वाले से बातचीत</div><div id="ajgari-npc-log">सलाम! मुझसे कुछ पूछिए।</div><div id="ajgari-npc-row"><input id="ajgari-npc-input" maxlength="500" placeholder="अपना सवाल लिखें..."><button id="ajgari-npc-send" type="button">भेजें</button></div>';
  document.body.append(hint,btn,box);
  const log=box.querySelector("#ajgari-npc-log"), input=box.querySelector("#ajgari-npc-input");
  function say(text){
    try{
      if(!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)){
        log.textContent += "\\n(इस ब्राउज़र में आवाज़ सपोर्ट नहीं है।)";
        return false;
      }
      const synth=window.speechSynthesis;
      synth.cancel();
      const u=new SpeechSynthesisUtterance(String(text||""));
      u.lang="hi-IN";
      u.rate=0.9;
      u.pitch=1;
      u.volume=1;
      const voices=synth.getVoices();
      const hindi=voices.find(v=>/^hi([-_]|$)/i.test(v.lang));
      if(hindi){u.voice=hindi;u.lang=hindi.lang;}
      u.onerror=(e)=>console.warn("Ajgari Hindi voice error",e.error);
      synth.speak(u);
      if(synth.paused) synth.resume();
      return true;
    }catch(e){ console.warn("NPC voice",e); return false; }
  }
  function nearest(){
    if(typeof villageNPCs==="undefined"||typeof camera==="undefined"||!camera) return null;
    const playerPos=(typeof tpEye!=="undefined"&&tpEye)?tpEye:camera.position;
    let best=null,dist=Infinity;
    for(const n of villageNPCs){
      const root=n&&n.person&&n.person.root;
      if(!root||!root.visible||n.type!=="walker") continue;
      const d=Math.hypot(root.position.x-playerPos.x,root.position.z-playerPos.z);
      if(d<dist){dist=d;best=n;}
    }
    return dist<=9?{npc:best,dist}:null;
  }
  function openTalk(){
    const found=nearest();
    current=found?found.npc:{type:"local-npc"};
    const idx=(typeof villageNPCs!=="undefined"&&current.type!=="local-npc")?villageNPCs.indexOf(current):-1;
    const who=names[(idx<0?0:idx)%names.length];
    box.querySelector("#ajgari-npc-title").textContent=who+" से बातचीत";
    log.textContent=lines[Math.floor(Math.random()*lines.length)];
    box.classList.add("open");
    say(log.textContent);
    input.focus();
  }
  async function send(){
    const message=input.value.trim(); if(!message||!current)return;
    input.value="";
    const idx=(typeof villageNPCs!=="undefined"&&current.type!=="local-npc")?villageNPCs.indexOf(current):-1;
    const who=names[(idx<0?0:idx)%names.length];
    log.textContent="आप: "+message+"\n"+who+": जवाब सोच रहा हूँ...";
    try{
      const res=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:"तुम GTA अजगरी गेम के गाँव के एक दोस्ताना NPC हो। अपना नाम "+who+" बताओ। हिंदी/हिंग्लिश में छोटा, स्वाभाविक जवाब दो। गेम की दुनिया से बाहर की चीज़ों का दावा मत करो। खिलाड़ी ने पूछा: "+message})});
      const data=await res.json();
      if(!res.ok) throw new Error(data.error||data.message||("Server "+res.status));
      const reply=data.reply||"माफ़ करना भाई, अभी जवाब नहीं मिला।";
      log.textContent="आप: "+message+"\n"+who+": "+reply; say(reply);
    }catch(e){
      log.textContent="आप: "+message+"\n"+who+": अभी AI सर्वर जुड़ा नहीं है। पहले नमस्ते! मैं अजगरी गाँव का रहने वाला हूँ।";
      say("अभी मेरा AI कनेक्शन नहीं चल रहा है। थोड़ी देर बाद फिर पूछना भाई।");
      console.warn("NPC AI connection",e);
    }
  }
  btn.addEventListener("click",openTalk);
  box.querySelector("#ajgari-npc-close").addEventListener("click",()=>box.classList.remove("open"));
  box.querySelector("#ajgari-npc-send").addEventListener("click",send);
  input.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();send();}});
  window.addEventListener("keydown",e=>{
    if(e.code==="KeyQ"&&typeof state!=="undefined"&&state.isPlaying&&!state.inCar&&!state.inTaxi&&!state.inTrain){e.preventDefault();openTalk();}
  });
  setInterval(()=>{
    try{
      const playing=(typeof state!=="undefined"&&state.isPlaying);
      const inVehicle=playing&&(state.inCar||state.inTaxi||state.inTrain||state.inMetro||state.inPlane);
      const found=(playing&&!inVehicle)?nearest():null;
      btn.style.display=(playing&&!inVehicle)?"block":"none";
      hint.style.display=found&&!box.classList.contains("open")?"block":"none";
      if(found) current=found.npc;
      else if(!box.classList.contains("open")) current=null;
    }catch(e){console.warn("NPC proximity",e);}
  },350);
  console.info("Ajgari NPC conversation ready");
})();