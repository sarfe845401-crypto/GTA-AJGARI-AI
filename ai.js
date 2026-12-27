(() => {
  "use strict";
  if (window.__AJGARI_AI_WIDGET__) return;
  window.__AJGARI_AI_WIDGET__ = true;
  const API = "https://gta-ajgari-ai.onrender.com/chat";
  const style = document.createElement("style");
  style.textContent = `
    #ajgari-ai-launch{position:fixed;right:16px;bottom:calc(18px + env(safe-area-inset-bottom));z-index:99990;border:1px solid #facc15;background:linear-gradient(135deg,#171717,#3b2d08);color:#ffe36b;border-radius:999px;padding:12px 17px;font:700 14px system-ui;box-shadow:0 5px 22px #0009;cursor:pointer}
    #ajgari-ai-panel{position:fixed;right:12px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:99991;width:min(360px,calc(100vw - 24px));height:min(480px,65dvh);display:none;flex-direction:column;background:#101114;color:#f8fafc;border:1px solid #a88722;border-radius:17px;overflow:hidden;box-shadow:0 12px 40px #000b;font:14px system-ui}
    #ajgari-ai-panel.open{display:flex}
    #ajgari-ai-head{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:#211b0c;border-bottom:1px solid #554416;font-weight:800;color:#ffdf5d}
    #ajgari-ai-close{border:0;background:transparent;color:white;font-size:22px;padding:0 5px;cursor:pointer}
    #ajgari-ai-messages{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:9px}
    .ajgari-ai-msg{max-width:88%;padding:9px 11px;border-radius:12px;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere}
    .ajgari-ai-msg.bot{align-self:flex-start;background:#25272c}
    .ajgari-ai-msg.user{align-self:flex-end;background:#59450b;color:#fff1ad}
    #ajgari-ai-form{display:flex;gap:7px;padding:10px;border-top:1px solid #333;background:#17181b}
    #ajgari-ai-input{min-width:0;flex:1;border:1px solid #555;background:#090a0c;color:white;border-radius:10px;padding:11px;font:14px system-ui;outline:none}
    #ajgari-ai-send{border:0;border-radius:10px;padding:0 14px;background:#eabf27;color:#17120a;font-weight:800;cursor:pointer}
    #ajgari-ai-send:disabled{opacity:.55}
  `;
  document.head.appendChild(style);
  const launch=document.createElement("button");
  launch.id="ajgari-ai-launch"; launch.type="button"; launch.textContent="✦ AJGARI AI";
  launch.setAttribute("aria-label","Open Ajgari AI chat");
  const panel=document.createElement("section"); panel.id="ajgari-ai-panel"; panel.setAttribute("aria-label","Ajgari AI chat");
  panel.innerHTML='<div id="ajgari-ai-head"><span>✦ GTA AJGARI AI</span><button id="ajgari-ai-close" type="button" aria-label="Close">×</button></div><div id="ajgari-ai-messages" aria-live="polite"></div><form id="ajgari-ai-form"><input id="ajgari-ai-input" autocomplete="off" maxlength="1200" placeholder="AI se kuch bhi poochho..." aria-label="Message"><button id="ajgari-ai-send" type="submit">SEND</button></form>';
  document.body.append(launch,panel);
  const messages=panel.querySelector("#ajgari-ai-messages"), input=panel.querySelector("#ajgari-ai-input"), send=panel.querySelector("#ajgari-ai-send");
  function add(text,who){const el=document.createElement("div");el.className="ajgari-ai-msg "+who;el.textContent=text;messages.appendChild(el);messages.scrollTop=messages.scrollHeight;return el;}
  add("Namaste! Main Ajgari AI hoon. Village, missions aur game ke baare mein poochho.","bot");
  launch.addEventListener("click",()=>{panel.classList.add("open");input.focus();});
  panel.querySelector("#ajgari-ai-close").addEventListener("click",()=>panel.classList.remove("open"));
  panel.querySelector("#ajgari-ai-form").addEventListener("submit",async e=>{
    e.preventDefault(); const message=input.value.trim(); if(!message)return;
    add(message,"user"); input.value=""; send.disabled=true; send.textContent="...";
    const waiting=add("Soch raha hoon...","bot");
    try{
      const response=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message})});
      let data={}; try{data=await response.json();}catch(_){}
      if(!response.ok) throw new Error(data.error||data.message||("Server error ("+response.status+")"));
      waiting.textContent=data.reply||"AI se khaali jawab mila.";
    }catch(err){
      waiting.textContent="AI connection nahi ho paaya: "+(err.message||"Network error")+". Internet aur server status check karein.";
    }finally{send.disabled=false;send.textContent="SEND";input.focus();}
  });
})();