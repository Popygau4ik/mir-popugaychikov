(function(){
  var themes=[
    {id:"parrots",name:"🦜 Попугайчики",cls:"theme-parrots"},
    {id:"grass",name:"🌿 Трава",cls:"theme-grass"},
    {id:"serenity",name:"☁️ Безмятежность",cls:"theme-serenity"},
    {id:"xp",name:"💻 Windows XP",cls:"theme-xp"},
    {id:"98",name:"🖥️ Windows 98",cls:"theme-98"},
    {id:"ocean",name:"🌊 Океан",cls:"theme-ocean"},
    {id:"sunset",name:"🌅 Закат",cls:"theme-sunset"},
    {id:"lavender",name:"💜 Лаванда",cls:"theme-lavender"},
    {id:"cherry",name:"🍒 Вишня",cls:"theme-cherry"},
    {id:"midnight",name:"🌌 Полночь",cls:"theme-midnight"},
    {id:"desert",name:"🏜️ Пустыня",cls:"theme-desert"},
    {id:"mint",name:"🍃 Мята",cls:"theme-mint"},
    {id:"sakura",name:"🌸 Сакура",cls:"theme-sakura"},
    {id:"graphite",name:"🩶 Графит",cls:"theme-graphite"},
    {id:"aurora",name:"✨ Северное сияние",cls:"theme-aurora"}
  ];
  function hasClass(el,name){return el.classList?el.classList.contains(name):(" "+el.className+" ").indexOf(" "+name+" ")!==-1;}
  function addClass(el,name){if(el.classList){el.classList.add(name);}else if(!hasClass(el,name)){el.className+=(el.className?" ":"")+name;}}
  function removeClass(el,name){if(el.classList){el.classList.remove(name);}else{el.className=(" "+el.className+" ").replace(" "+name+" "," ").replace(/^\s+|\s+$/g,"");}}
  function toggleClass(el,name){var active=hasClass(el,name);if(active){removeClass(el,name);}else{addClass(el,name);}return !active;}
  function findTheme(id){for(var i=0;i<themes.length;i++){if(themes[i].id===id){return themes[i];}}return themes[0];}
  function applyTheme(id){
    var selected=findTheme(id),body=document.body;
    for(var i=0;i<themes.length;i++){if(themes[i].cls){removeClass(body,themes[i].cls);}}
    if(selected.cls){addClass(body,selected.cls);}
    try{localStorage.setItem("parrot-site-theme",selected.id);}catch(e){}
    var select=document.getElementById("theme-choice");
    if(select){select.value=selected.id;}
  }
  function init(){
    if(!document.body){return;}
    var saved="parrots";
    try{saved=localStorage.getItem("parrot-site-theme")||"parrots";}catch(e){}
    var valid=false;
    for(var i=0;i<themes.length;i++){if(themes[i].id===saved){valid=true;}}
    if(!valid){saved="parrots";}
    var options="";
    for(var j=1;j<themes.length;j++){options+='<option value="'+themes[j].id+'">'+themes[j].name+'</option>';}
    var wrap=document.createElement("div");
    wrap.className="theme-picker";
    wrap.innerHTML='<button type="button" class="theme-picker-toggle" aria-expanded="false" aria-controls="theme-picker-panel">🎨 Темы</button><div class="theme-picker-panel" id="theme-picker-panel"><label for="theme-choice">Выбери оформление сайта</label><select id="theme-choice"><optgroup label="Основная тема"><option value="parrots">🦜 Попугайчики</option></optgroup><optgroup label="Дополнительные темы">'+options+'</optgroup></select><p class="theme-picker-note">Выбор сохраняется на этом устройстве.</p></div>';
    document.body.appendChild(wrap);
    var toggle=wrap.getElementsByTagName("button")[0];
    var select=document.getElementById("theme-choice");
    toggle.onclick=function(){var opened=toggleClass(wrap,"open");toggle.setAttribute("aria-expanded",opened?"true":"false");};
    select.onchange=function(){applyTheme(select.value);};
    applyTheme(saved);
  }
  if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",init);}else{init();}
})();