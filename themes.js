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
    {id:"aurora",name:"✨ Северное сияние",cls:"theme-aurora"},
    {id:"forest",name:"🌲 Лес",cls:"theme-forest"},
    {id:"sky",name:"☁️ Небо",cls:"theme-sky"},
    {id:"coral",name:"🪸 Коралловая",cls:"theme-coral"},
    {id:"lemon",name:"🍋 Лимон",cls:"theme-lemon"},
    {id:"coffee",name:"☕ Кофейная",cls:"theme-coffee"},
    {id:"ice",name:"🧊 Лёд",cls:"theme-ice"},
    {id:"fire",name:"🔥 Огонь",cls:"theme-fire"},
    {id:"tropical",name:"🌴 Тропики",cls:"theme-tropical"},
    {id:"peach",name:"🍑 Персик",cls:"theme-peach"},
    {id:"plum",name:"🍇 Слива",cls:"theme-plum"},
    {id:"steel",name:"🔩 Сталь",cls:"theme-steel"},
    {id:"gold",name:"🏆 Золото",cls:"theme-gold"},
    {id:"rose",name:"🌹 Роза",cls:"theme-rose"},
    {id:"Arctic",name:"❄️ Арктика",cls:"theme-Arctic"},
    {id:"volcano",name:"🌋 Вулкан",cls:"theme-volcano"},
    {id:"meadow",name:"🌼 Луг",cls:"theme-meadow"},
    {id:"space",name:"🚀 Космос",cls:"theme-space"},
    {id:"candy",name:"🍬 Конфетная",cls:"theme-candy"},
    {id:"stone",name:"🪨 Камень",cls:"theme-stone"},
    {id:"spring",name:"🌷 Весна",cls:"theme-spring"},
    {id:"christmas",name:"🎄 Новогодняя",cls:"theme-christmas"},
    {id:"winter-night",name:"🌟 Зимняя ночь",cls:"theme-winter-night"},
    {id:"santa",name:"🎅 Праздник Санты",cls:"theme-santa"},
    {id:"gingerbread",name:"🍪 Пряничная",cls:"theme-gingerbread"}
  ];
  var wallpapers=[
    {id:"none",name:"Без обоев"},
    {id:"leaves",name:"Листья"},
    {id:"feathers",name:"Пёрышки"},
    {id:"sky",name:"Облачное небо"},
    {id:"stars",name:"Звёздная ночь"},
    {id:"waves",name:"Морские волны"},
    {id:"flowers",name:"Цветочный узор"},
    {id:"geometry",name:"Геометрия"},
    {id:"dots",name:"Горошек"},
    {id:"stripes",name:"Полосы"},
    {id:"aurora",name:"Северное сияние"},
    {id:"sunrise",name:"Рассвет"},
    {id:"snow",name:"❄️ Снежинки"},
    {id:"christmas-tree",name:"🎄 Новогодняя ёлка"},
    {id:"ornaments",name:"🔴 Ёлочные шары"},
    {id:"gingerbread",name:"🍪 Пряничный узор"},
    {id:"lights",name:"✨ Праздничные огоньки"}
  ];
  function hasClass(el,name){return el.classList?el.classList.contains(name):(" "+el.className+" ").indexOf(" "+name+" ")!==-1;}
  function addClass(el,name){if(el.classList){el.classList.add(name);}else if(!hasClass(el,name)){el.className+=(el.className?" ":"")+name;}}
  function removeClass(el,name){if(el.classList){el.classList.remove(name);}else{el.className=(" "+el.className+" ").replace(" "+name+" "," ").replace(/^\\s+|\\s+$/g,"");}}
  function toggleClass(el,name){var active=hasClass(el,name);if(active){removeClass(el,name);}else{addClass(el,name);}return !active;}
  function findById(list,id){for(var i=0;i<list.length;i++){if(list[i].id===id){return list[i];}}return list[0];}
  function applyTheme(id){
    var selected=findById(themes,id),body=document.body;
    for(var i=0;i<themes.length;i++){removeClass(body,themes[i].cls);}
    addClass(body,selected.cls);
    try{localStorage.setItem("parrot-site-theme",selected.id);}catch(e){}
    var select=document.getElementById("theme-choice");if(select){select.value=selected.id;}
  }
  function applyWallpaper(id){
    var selected=findById(wallpapers,id),body=document.body;
    for(var i=0;i<wallpapers.length;i++){if(wallpapers[i].id!=="none"){removeClass(body,"wallpaper-"+wallpapers[i].id);}}
    if(selected.id!=="none"){addClass(body,"wallpaper-"+selected.id);}
    try{localStorage.setItem("parrot-site-wallpaper",selected.id);}catch(e){}
    var select=document.getElementById("wallpaper-choice");if(select){select.value=selected.id;}
  }
  function options(list,selectedFirst){var out="";for(var i=selectedFirst?1:0;i<list.length;i++){out+='<option value="'+list[i].id+'">'+list[i].name+'</option>';}return out;}

  function addChristmasDecor(){
    var decor=document.createElement("div");decor.className="christmas-decor";decor.setAttribute("aria-hidden","true");
    var top=document.createElement("div");top.className="christmas-top-garland";
    var wire=document.createElement("div");wire.className="christmas-wire";top.appendChild(wire);
    var colors=["#ff4757","#ffd32a","#2ed573","#1e90ff","#e056fd","#ff9f43"];
    for(var i=0;i<18;i++){var bulb=document.createElement("span");bulb.className="christmas-bulb";bulb.style.setProperty("--bulb-left",(i*5.55)+"%");bulb.style.setProperty("--bulb-top",(15+Math.sin(i/2)*13)+"px");bulb.style.setProperty("--bulb-color",colors[i%colors.length]);bulb.style.setProperty("--bulb-delay",(-i*.17)+"s");top.appendChild(bulb);}
    decor.appendChild(top);
    var ornaments=["🎀","🧦","⭐","🎄","🔔","🎀","🧦","❄️"];
    for(var side=0;side<2;side++){var rail=document.createElement("div");rail.className="christmas-side "+(side===0?"christmas-side-left":"christmas-side-right");var tinsel=document.createElement("div");tinsel.className="christmas-tinsel";rail.appendChild(tinsel);for(var j=0;j<8;j++){var item=document.createElement("span");item.className="christmas-ornament";item.textContent=ornaments[(j+(side?3:0))%ornaments.length];rail.appendChild(item);}decor.appendChild(rail);}
    document.body.appendChild(decor);
  }
  function init(){
    if(!document.body){return;}
    var savedTheme="parrots",savedWallpaper="none";
    try{savedTheme=localStorage.getItem("parrot-site-theme")||"parrots";savedWallpaper=localStorage.getItem("parrot-site-wallpaper")||"none";}catch(e){}
    var themeOk=false,wallOk=false;
    for(var i=0;i<themes.length;i++){if(themes[i].id===savedTheme){themeOk=true;}}
    for(var j=0;j<wallpapers.length;j++){if(wallpapers[j].id===savedWallpaper){wallOk=true;}}
    if(!themeOk){savedTheme="parrots";}if(!wallOk){savedWallpaper="none";}
    var themeOptions='<option value="parrots">🦜 Попугайчики</option>'+options(themes,true);
    var wallpaperOptions='<option value="none">Без обоев</option>'+options(wallpapers,true);
    var wrap=document.createElement("div");wrap.className="appearance-picker";
    wrap.innerHTML='<div class="appearance-buttons"><button type="button" class="theme-picker-toggle" aria-expanded="false" aria-controls="theme-picker-panel">🎨 Темы</button><button type="button" class="wallpaper-picker-toggle" aria-expanded="false" aria-controls="wallpaper-picker-panel">🖼️ Обои</button></div><div class="theme-picker-panel" id="theme-picker-panel"><label for="theme-choice">Выбери тему оформления</label><select id="theme-choice">'+themeOptions+'</select><p class="theme-picker-note">Всего 39 тем. Выбор сохраняется на этом устройстве.</p></div><div class="wallpaper-picker-panel" id="wallpaper-picker-panel"><label for="wallpaper-choice">Фоновые обои сайта</label><select id="wallpaper-choice">'+wallpaperOptions+'</select><p class="theme-picker-note">Обои можно менять независимо от темы.</p></div>';
    document.body.appendChild(wrap);
    addChristmasDecor();

    var buttons=wrap.getElementsByTagName("button"),themeButton=buttons[0],wallButton=buttons[1];
    var themeSelect=document.getElementById("theme-choice"),wallSelect=document.getElementById("wallpaper-choice");
    themeButton.onclick=function(){var opened=toggleClass(wrap,"theme-open");removeClass(wrap,"wallpaper-open");themeButton.setAttribute("aria-expanded",opened?"true":"false");wallButton.setAttribute("aria-expanded","false");};
    wallButton.onclick=function(){var opened=toggleClass(wrap,"wallpaper-open");removeClass(wrap,"theme-open");wallButton.setAttribute("aria-expanded",opened?"true":"false");themeButton.setAttribute("aria-expanded","false");};
    themeSelect.onchange=function(){applyTheme(themeSelect.value);};wallSelect.onchange=function(){applyWallpaper(wallSelect.value);};
    applyTheme(savedTheme);applyWallpaper(savedWallpaper);
  }
  if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",init);}else{init();}
})();