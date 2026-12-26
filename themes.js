(function(){
  var themes=[
    {id:"parrots",name:"🦜 Попугайчики"},
    {id:"grass",name:"🌿 Трава"},
    {id:"serenity",name:"☁️ Безмятежность"},
    {id:"xp",name:"💻 Windows XP"},
    {id:"98",name:"🖥️ Windows 98"}
  ];
  var classNames=["theme-grass","theme-serenity","theme-xp","theme-98"];
  function applyTheme(id){
    var body=document.body;
    for(var i=0;i<classNames.length;i++){body.classList.remove(classNames[i]);}
    if(id!=="parrots" && classNames[themesIndex(id)]){
      body.classList.add(classNames[themesIndex(id)]);
    }
    try{localStorage.setItem("parrot-site-theme",id);}catch(e){}
    var select=document.getElementById("theme-choice");
    if(select){select.value=id;}
  }
  function themesIndex(id){
    for(var i=0;i<themes.length;i++){if(themes[i].id===id){return i-1;}}
    return -1;
  }
  function init(){
    if(!document.body){return;}
    var saved="parrots";
    try{saved=localStorage.getItem("parrot-site-theme")||"parrots";}catch(e){}
    var valid=false;
    for(var i=0;i<themes.length;i++){if(themes[i].id===saved){valid=true;}}
    if(!valid){saved="parrots";}
    var wrap=document.createElement("div");
    wrap.className="theme-picker";
    wrap.innerHTML='<button type="button" class="theme-picker-toggle" aria-expanded="false" aria-controls="theme-picker-panel">🎨 Темы</button><div class="theme-picker-panel" id="theme-picker-panel"><label for="theme-choice">Основная тема и дополнительные темы</label><select id="theme-choice"><optgroup label="Основная тема"><option value="parrots">🦜 Попугайчики</option></optgroup><optgroup label="Дополнительные темы"><option value="grass">🌿 Трава</option><option value="serenity">☁️ Безмятежность</option><option value="xp">💻 Windows XP</option><option value="98">🖥️ Windows 98</option></optgroup></select><p class="theme-picker-note">Выбор сохраняется на этом устройстве.</p></div>';
    document.body.appendChild(wrap);
    var toggle=wrap.getElementsByTagName("button")[0];
    var select=document.getElementById("theme-choice");
    toggle.onclick=function(){
      var opened=wrap.classList.toggle("open");
      toggle.setAttribute("aria-expanded",opened?"true":"false");
    };
    select.onchange=function(){applyTheme(select.value);};
    applyTheme(saved);
  }
  if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",init);}else{init();}
})();