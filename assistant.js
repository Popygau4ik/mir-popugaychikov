(() => {
  const style = document.createElement("link"); style.rel="stylesheet"; style.href="assistant.css"; document.head.appendChild(style);
  const root=document.createElement("div"); root.id="parrot-assistant";
  root.innerHTML=`<button class="pa-launch" type="button" aria-label="Открыть помощника" aria-expanded="false">🦜 <span>Помощник</span></button>
  <section class="pa-panel" aria-label="Помощник сайта" hidden>
    <header class="pa-head"><div><strong>Попугайчик AI</strong><small>Помощник энциклопедии</small></div><button class="pa-close" type="button" aria-label="Закрыть">×</button></header>
    <div class="pa-tabs"><button type="button" class="active" data-tab="chat">Задать вопрос</button><button type="button" data-tab="report">Сообщить о проблеме</button></div>
    <div class="pa-chat" data-view="chat"><div class="pa-messages" aria-live="polite"><p class="pa-message bot">Привет! Я помощник сайта. Настоящий ИИ пока готовится к подключению. Здесь можно будет задавать вопросы о попугаях.</p></div>
    <form class="pa-chat-form"><label class="pa-sr" for="pa-question">Твой вопрос</label><input id="pa-question" maxlength="1000" placeholder="Напиши вопрос..." required><button type="submit" aria-label="Отправить">➤</button></form><p class="pa-note">Ответы ИИ пока не подключены.</p></div>
    <div class="pa-report" data-view="report" hidden><p>Опиши неполадку. В заявку будут включены только описание, адрес этой страницы и дата — без паролей и личных данных.</p>
    <form class="pa-report-form"><label for="pa-problem">Что случилось?</label><textarea id="pa-problem" maxlength="2000" rows="4" placeholder="Например: не открывается страница «Питание»..." required></textarea><label class="pa-consent"><input type="checkbox" required> Я согласен отправить это сообщение владельцу сайта.</label><button type="submit">Отправить заявку</button></form><p class="pa-status" role="status"></p><p class="pa-note">Сервер заявок ещё не подключён. До его настройки ничего не отправляется.</p></div>
  </section>`; document.body.appendChild(root);
  const launch=root.querySelector(".pa-launch"), panel=root.querySelector(".pa-panel");
  launch.addEventListener("click",()=>{panel.hidden=!panel.hidden;launch.setAttribute("aria-expanded",String(!panel.hidden));});
  root.querySelector(".pa-close").addEventListener("click",()=>{panel.hidden=true;launch.setAttribute("aria-expanded","false");});
  root.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>{root.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("active",x===b));root.querySelectorAll("[data-view]").forEach(v=>v.hidden=v.dataset.view!==b.dataset.tab);}));
  const messages=root.querySelector(".pa-messages");
  root.querySelector(".pa-chat-form").addEventListener("submit",e=>{e.preventDefault();const input=root.querySelector("#pa-question"),value=input.value.trim();if(!value)return;
    const q=document.createElement("p");q.className="pa-message user";q.textContent=value;messages.appendChild(q);
    const a=document.createElement("p");a.className="pa-message bot";a.textContent="Настоящий ИИ пока не подключён, поэтому я не могу ответить. Подключение будет выполнено после настройки защищённого сервера.";messages.appendChild(a);input.value="";messages.scrollTop=messages.scrollHeight;});
  root.querySelector(".pa-report-form").addEventListener("submit",async e=>{e.preventDefault();const status=root.querySelector(".pa-status"),description=root.querySelector("#pa-problem").value.trim();status.textContent="Проверяю подключение...";
    try{const response=await fetch("/api/report",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({description,page:location.href,submittedAt:new Date().toISOString()})});if(!response.ok)throw Error();status.textContent="Заявка отправлена владельцу сайта.";e.target.reset();}
    catch{status.textContent="Сервер заявок ещё не подключён. Сообщение не отправлено.";}});
})();