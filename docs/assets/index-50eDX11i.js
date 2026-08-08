(function(){const s=document.createElement("link").relList;if(s&&s.supports&&s.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))u(i);new MutationObserver(i=>{for(const l of i)if(l.type==="childList")for(const f of l.addedNodes)f.tagName==="LINK"&&f.rel==="modulepreload"&&u(f)}).observe(document,{childList:!0,subtree:!0});function r(i){const l={};return i.integrity&&(l.integrity=i.integrity),i.referrerPolicy&&(l.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?l.credentials="include":i.crossOrigin==="anonymous"?l.credentials="omit":l.credentials="same-origin",l}function u(i){if(i.ep)return;i.ep=!0;const l=r(i);fetch(i.href,l)}})();function le(t,s,r){if(!/^[a-z]$/i.test(r))return{index:s,correct:!1,ignored:!0};const u=t[s]===r.toLowerCase();return{index:u?s+1:s,correct:u,ignored:!1}}function ce(t,s,r){return r?{status:"composing"}:t===s?{status:"complete"}:s.startsWith(t)?{status:"pending"}:{status:"incorrect"}}const de={ā:"a",á:"a",ǎ:"a",à:"a",ē:"e",é:"e",ě:"e",è:"e",ī:"i",í:"i",ǐ:"i",ì:"i",ō:"o",ó:"o",ǒ:"o",ò:"o",ū:"u",ú:"u",ǔ:"u",ù:"u",ǖ:"v",ǘ:"v",ǚ:"v",ǜ:"v",ü:"v"};function ue(t){return[...t.toLowerCase()].map(s=>de[s]??s).join("").replace(/[^a-z]/g,"")}function pe(t,s){const r=[...t];if(r.length!==s.length)throw new Error("汉字与拼音数量不一致");return r.map((u,i)=>({hanzi:u,pinyin:s[i]??""}))}const I=30;function S(){return{version:1,unlockedLevel:1,levels:{},sound:!0,recentLevel:1}}function fe(t){if(!t||typeof t!="object")return!1;const s=t;return Number.isInteger(s.stars)&&(s.stars??-1)>=0&&(s.stars??4)<=3&&typeof s.accuracy=="number"&&s.accuracy>=0&&s.accuracy<=100}function he(t){if(!t||typeof t!="object")return S();const s=t;if(s.version!==1||!Number.isInteger(s.unlockedLevel)||!Number.isInteger(s.recentLevel)||typeof s.sound!="boolean"||!s.levels||typeof s.levels!="object")return S();const r={};for(const[u,i]of Object.entries(s.levels)){const l=Number(u);Number.isInteger(l)&&l>=1&&l<=I&&fe(i)&&(r[u]={stars:i.stars,accuracy:i.accuracy})}return{version:1,unlockedLevel:Math.max(1,Math.min(I,s.unlockedLevel??1)),recentLevel:Math.max(1,Math.min(I,s.recentLevel??1)),sound:s.sound,levels:r}}function me(t){try{return he(JSON.parse(t??"null"))}catch{return S()}}function ve(t){return JSON.stringify(t)}function ye(t,s,r,u){const i=Math.max(1,Math.min(I,Math.round(s))),l=Math.max(0,Math.min(3,Math.round(r))),f=Math.max(0,Math.min(100,Math.round(u))),h=t.levels[String(i)],w=!h||l>h.stars||l===h.stars&&f>h.accuracy?{...t.levels,[String(i)]:{stars:l,accuracy:f}}:{...t.levels};return{...t,levels:w,recentLevel:i,unlockedLevel:l>0&&i<=t.unlockedLevel?Math.min(I,Math.max(t.unlockedLevel,i+1)):t.unlockedLevel}}function be(t,s){return{...t,sound:s}}function V(t,s){return s<=0?100:Math.max(0,Math.min(100,Math.round(t/s*100)))}function we(t){return t>=97?3:t>=90?2:t>=80?1:0}function ge(t){return t>=80}const e=(t,...s)=>[t,s];function c(t,s){return t.map(([r,u])=>({hanzi:r,pinyin:[...u],mode:s,answer:s==="pinyin"?ue(u.join("")):r}))}function $(t){return[...c(t,"pinyin"),...c(t,"hanzi")]}const ae=[{id:"forest",name:"森林",animal:"🐼",color:"#4e9a64",description:"和熊猫一起认识身边的字"},{id:"ocean",name:"海洋",animal:"🐬",color:"#3d91c8",description:"跟着海豚发现蓝色世界"},{id:"sky",name:"天空",animal:"🦜",color:"#7085dc",description:"乘着云朵飞向彩虹"},{id:"snow",name:"雪山",animal:"🐧",color:"#6d9eaf",description:"陪企鹅走过冰雪小路"},{id:"space",name:"太空",animal:"🐰",color:"#8068c7",description:"和兔子一起飞向星星"}],ke=[e("猫","māo"),e("狗","gǒu"),e("鸟","niǎo"),e("鱼","yú")],_=[e("小猫","xiǎo","māo"),e("小狗","xiǎo","gǒu"),e("小鸟","xiǎo","niǎo"),e("小鱼","xiǎo","yú")],$e=[e("白兔","bái","tù"),e("熊猫","xióng","māo"),e("松鼠","sōng","shǔ"),e("花鹿","huā","lù")],Ie=[e("大","dà"),e("小","xiǎo"),e("上","shàng"),e("下","xià")],Le=[e("山","shān"),e("林","lín"),e("竹","zhú"),e("叶","yè")],D=[e("水","shuǐ"),e("云","yún"),e("雨","yǔ"),e("风","fēng")],F=[e("海马","hǎi","mǎ"),e("海星","hǎi","xīng"),e("白鲸","bái","jīng"),e("海豚","hǎi","tún")],G=[e("蓝天","lán","tiān"),e("白云","bái","yún"),e("大海","dà","hǎi"),e("浪花","làng","huā")],J=[e("日","rì"),e("月","yuè"),e("星","xīng"),e("空","kōng")],xe=[e("小鸟","xiǎo","niǎo"),e("白鹤","bái","hè"),e("燕子","yàn","zi"),e("老鹰","lǎo","yīng")],U=[e("太阳","tài","yáng"),e("月亮","yuè","liàng"),e("星星","xīng","xīng"),e("彩虹","cǎi","hóng")],ze=[e("蓝天","lán","tiān"),e("白云","bái","yún"),e("春风","chūn","fēng"),e("细雨","xì","yǔ")],Y=[e("冰","bīng"),e("雪","xuě"),e("山","shān"),e("石","shí")],B=[e("企鹅","qǐ","é"),e("雪人","xuě","rén"),e("火炉","huǒ","lú"),e("手套","shǒu","tào")],X=[e("大雪","dà","xuě"),e("冰山","bīng","shān"),e("雪花","xuě","huā"),e("寒风","hán","fēng")],Q=[e("天","tiān"),e("地","dì"),e("光","guāng"),e("球","qiú")],Z=[e("地球","dì","qiú"),e("月球","yuè","qiú"),e("星球","xīng","qiú"),e("飞船","fēi","chuán")],ee=[e("星空","xīng","kōng"),e("火箭","huǒ","jiàn"),e("太空","tài","kōng"),e("宇宙","yǔ","zhòu")],j=[{id:1,worldId:"forest",title:"认识小动物",tasks:c(ke,"pinyin")},{id:2,worldId:"forest",title:"森林朋友",tasks:c(_,"pinyin")},{id:3,worldId:"forest",title:"快乐森林",tasks:c($e,"pinyin")},{id:4,worldId:"forest",title:"汉字小路",tasks:c(Ie,"hanzi")},{id:5,worldId:"forest",title:"动物之家",tasks:c(_,"hanzi")},{id:6,worldId:"forest",title:"熊猫挑战",tasks:$(Le)},{id:7,worldId:"ocean",title:"海边发现",tasks:c(D,"pinyin")},{id:8,worldId:"ocean",title:"海洋朋友",tasks:c(F,"pinyin")},{id:9,worldId:"ocean",title:"蓝色海洋",tasks:c(G,"pinyin")},{id:10,worldId:"ocean",title:"汉字小船",tasks:c(D,"hanzi")},{id:11,worldId:"ocean",title:"海洋汉字",tasks:c(F,"hanzi")},{id:12,worldId:"ocean",title:"海豚挑战",tasks:$(G)},{id:13,worldId:"sky",title:"天空起飞",tasks:c(J,"pinyin")},{id:14,worldId:"sky",title:"飞行朋友",tasks:c(xe,"pinyin")},{id:15,worldId:"sky",title:"天空景色",tasks:c(U,"pinyin")},{id:16,worldId:"sky",title:"汉字云梯",tasks:c(J,"hanzi")},{id:17,worldId:"sky",title:"天空汉字",tasks:c(U,"hanzi")},{id:18,worldId:"sky",title:"小鸟挑战",tasks:$(ze)},{id:19,worldId:"snow",title:"雪山脚下",tasks:c(Y,"pinyin")},{id:20,worldId:"snow",title:"温暖伙伴",tasks:c(B,"pinyin")},{id:21,worldId:"snow",title:"冬天来了",tasks:c(X,"pinyin")},{id:22,worldId:"snow",title:"汉字雪道",tasks:c(Y,"hanzi")},{id:23,worldId:"snow",title:"雪山汉字",tasks:c(B,"hanzi")},{id:24,worldId:"snow",title:"企鹅挑战",tasks:$(X)},{id:25,worldId:"space",title:"太空出发",tasks:c(Q,"pinyin")},{id:26,worldId:"space",title:"太空朋友",tasks:c(Z,"pinyin")},{id:27,worldId:"space",title:"宇宙旅行",tasks:c(ee,"pinyin")},{id:28,worldId:"space",title:"汉字星路",tasks:c(Q,"hanzi")},{id:29,worldId:"space",title:"太空汉字",tasks:c(Z,"hanzi")},{id:30,worldId:"space",title:"兔子挑战",tasks:$(ee)}];function Me(t){return j.find(s=>s.id===t)}function te(t){return ae.find(s=>s.id===t)}const ne="hanzi-adventure-progress",Ae=["qwertyuiop","asdfghjkl","zxcvbnm"];function y(t){return t.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;")}function je(t,s=window.localStorage){let r,u=!0,i,l=0,f=0,h=0,b=0,w=!1,q=0,L;try{r=me(s.getItem(ne))}catch{r=S(),u=!1}function C(){try{s.setItem(ne,ve(r))}catch{u=!1}}function T(){return Object.values(r.levels).reduce((a,n)=>a+n.stars,0)}function x(){document.documentElement.scrollTop=0,document.body.scrollTop=0}function z(){x(),i=void 0;const a=r.unlockedLevel>1||Object.keys(r.levels).length>0;t.innerHTML=`
      <section class="screen home-screen">
        <div class="leaf leaf-a" aria-hidden="true">🍃</div>
        <div class="leaf leaf-b" aria-hidden="true">🌿</div>
        <header class="home-hero">
          <div class="brand-stamp" aria-hidden="true"><span>🐼</span></div>
          <p class="eyebrow">一年级 · 拼音与汉字</p>
          <h1>中文打字<br><em>大冒险</em></h1>
          <p class="home-copy">和动物伙伴一起认识汉字、找到拼音字母</p>
        </header>
        <div class="trail-preview" aria-hidden="true">
          <span class="trail-line"></span>
          <span class="trail-stop stop-one">🌲</span>
          <span class="trail-stop stop-two">🌊</span>
          <span class="trail-stop stop-three">☁️</span>
          <span class="trail-stop stop-four">❄️</span>
          <span class="trail-stop stop-five">🚀</span>
          <span class="paw paw-one">●</span><span class="paw paw-two">●</span><span class="paw paw-three">●</span>
        </div>
        <div class="home-actions">
          <button class="primary-button" data-action="start">
            <span>${a?"继续冒险":"开始冒险"}</span><b aria-hidden="true">→</b>
          </button>
          <button class="sound-button" data-action="sound" aria-label="${r.sound?"关闭声音":"打开声音"}">
            ${r.sound?"🔊 声音已开":"🔇 声音已关"}
          </button>
        </div>
        <footer class="home-footer">
          <span>⭐ 已收集 ${T()} 颗星</span>
          <span>进度只保存在这台设备</span>
        </footer>
      </section>
    `}function E(){x(),i=void 0;const a=ae.map((n,o)=>{const d=j.filter(p=>p.worldId===n.id);return`
          <article class="world-card ${d.some(p=>p.id<=r.unlockedLevel)?"":"world-card--locked"}" data-world="${n.id}" style="--world-color:${n.color}">
            <div class="world-heading">
              <span class="world-number">第${o+1}站</span>
              <span class="world-animal" aria-hidden="true">${n.animal}</span>
              <div><h2>${n.name}</h2><p>${n.description}</p></div>
            </div>
            <div class="level-path">
              ${d.map(p=>{const g=r.levels[String(p.id)],k=p.id>r.unlockedLevel,v=p.id%6===0?"伙伴挑战":p.tasks[0]?.mode==="pinyin"?"拼音":"汉字";return`
                    <button class="level-node ${g?"level-node--done":""}" data-level="${p.id}" ${k?"disabled":""} aria-label="第${p.id}关 ${p.title}${k?"，尚未解锁":""}">
                      <span class="level-icon">${k?"🔒":p.id%6===0?"🏆":p.id}</span>
                      <span class="level-name">${y(p.title)}</span>
                      <span class="level-mode">${v}</span>
                      <span class="level-stars" aria-label="${g?.stars??0}颗星">${"★".repeat(g?.stars??0)}${"☆".repeat(3-(g?.stars??0))}</span>
                    </button>
                  `}).join("")}
            </div>
          </article>
        `}).join("");t.innerHTML=`
      <section class="screen map-screen">
        <header class="map-header">
          <button class="icon-button" data-action="home" aria-label="返回首页">←</button>
          <div><p class="eyebrow">我的探险路线</p><h1>选择一关</h1></div>
          <div class="star-counter" aria-label="已经收集${T()}颗星">⭐ ${T()}</div>
        </header>
        <div class="world-list">${a}</div>
      </section>
    `}function M(a){const n=Me(a);n&&(i=n,l=0,f=0,h=0,b=0,w=!1,L=void 0,q=performance.now(),x(),A())}function P(){return i?.tasks[l]}function ie(a){return pe(a.hanzi,a.pinyin).map(n=>`
          <span class="target-unit">
            <span class="target-pinyin">${y(n.pinyin)}</span>
            <span class="target-hanzi">${y(n.hanzi)}</span>
          </span>
        `).join("")}function re(a){const n=a[f]?.toLowerCase();return Ae.map(o=>`
        <div class="keyboard-row">
          ${[...o].map(d=>`<span class="key ${d===n?"key--next":""}" data-key="${d}">${d.toUpperCase()}</span>`).join("")}
        </div>
      `).join("")}function A(){const a=i,n=P();if(!a||!n)return;const o=te(a.worldId),d=L!==void 0&&L!==n.mode;L=n.mode;const m=n.mode==="pinyin"?"直接敲拼音字母":"切换拼音输入法，打出汉字",p=n.mode==="pinyin"?n.answer.slice(0,f):"",g=n.mode==="pinyin"?n.answer.slice(f):"",k=V(h,b);t.innerHTML=`
      <section class="screen play-screen" style="--world-color:${o?.color??"#4e9a64"}">
        <header class="play-header">
          <button class="icon-button" data-action="map" aria-label="返回地图">←</button>
          <div class="level-heading"><span>${o?.animal??"🐼"}</span><div><small>第 ${a.id} 关</small><strong>${y(a.title)}</strong></div></div>
          <button class="icon-button" data-action="sound" aria-label="${r.sound?"关闭声音":"打开声音"}">${r.sound?"🔊":"🔇"}</button>
        </header>
        <div class="journey-bar" aria-label="本关进度">
          <span class="journey-fill" style="width:${Math.round(l/a.tasks.length*100)}%"></span>
          <span class="journey-animal" style="left:clamp(8px, ${Math.round(l/a.tasks.length*100)}%, calc(100% - 34px))">${o?.animal??"🐼"}</span>
        </div>
        ${d?`<div class="mode-change">新的回合！${m}</div>`:""}
        <div class="play-stats">
          <span data-task-progress>${l+1} / ${a.tasks.length}</span>
          <span>正确率 ${k}%</span>
        </div>
        <article class="target-card" data-answer="${y(n.answer)}">
          <p class="mode-label">${m}</p>
          <div class="target-word" aria-label="目标词语 ${y(n.hanzi)}">${ie(n)}</div>
          ${n.answer.includes("v")&&n.mode==="pinyin"?'<p class="v-tip">看到 ü 时，请按键盘上的 V</p>':""}
          ${n.mode==="pinyin"?`<div class="answer-track" aria-label="拼音输入进度"><b>${y(p)}</b><span>${y(g)}</span></div>`:'<label class="hanzi-input-wrap"><span>在这里输入汉字</span><input data-hanzi-input type="text" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="输入目标汉字" /></label>'}
          <p class="feedback" data-feedback>${n.mode==="pinyin"?"看清拼音，从高亮字母开始":"选好汉字并上屏后，才会进行判断"}</p>
        </article>
        ${n.mode==="pinyin"?`<div class="screen-keyboard" aria-label="拼音字母键盘">${re(n.answer)}</div>`:'<div class="ime-helper"><span aria-hidden="true">⌨️</span><p><b>先切换到中文输入法</b><br>输入拼音，再选择正确汉字</p></div>'}
      </section>
    `;const v=t.querySelector("[data-hanzi-input]");v&&(v.addEventListener("compositionstart",()=>{w=!0}),v.addEventListener("compositionend",()=>{w=!1,R(v)}),v.addEventListener("input",()=>R(v)),v.focus())}function N(a){const n=t.querySelector(".target-card"),o=t.querySelector("[data-feedback]");n?.classList.remove("is-error"),n?.offsetWidth,n?.classList.add("is-error"),o&&(o.textContent=a),O(!1)}function H(a){const n=P();if(!i||!n||n.mode!=="pinyin")return;if(a.key==="Escape"){E();return}const o=le(n.answer,f,a.key);if(!o.ignored){if(a.preventDefault(),b+=1,!o.correct){N(`再找一找，下一个字母是 ${n.answer[f]?.toUpperCase()??""}`);return}h+=1,f=o.index,O(!0),f>=n.answer.length?K():A()}}function R(a){if(!t.contains(a))return;const n=P();if(!i||!n||n.mode!=="hanzi")return;const o=ce(a.value.trim(),n.hanzi,w);if(!(o.status==="composing"||o.status==="pending")){if(o.status==="incorrect"){b+=1,N("这个字还不对，看看上面的目标再试一次"),a.value="",a.focus();return}h+=[...n.hanzi].length,b+=[...n.hanzi].length,O(!0),K()}}function K(){if(l+=1,f=0,w=!1,!i||l>=i.tasks.length){oe();return}A()}function oe(){const a=i;if(!a)return;const n=V(h,b),o=we(n),d=ge(n),m=Math.max(1,Math.round((performance.now()-q)/1e3));d&&(r=ye(r,a.id,o,n),C()),x();const p=te(a.worldId);t.innerHTML=`
      <section class="screen result-screen">
        <div class="result-burst" aria-hidden="true">${d?"🎉":"🌱"}</div>
        <p class="eyebrow">第 ${a.id} 关 · ${y(a.title)}</p>
        <h1>${d?"闯关成功":"再试一次"}</h1>
        <div class="result-animal" aria-hidden="true">${p?.animal??"🐼"}</div>
        <div class="result-stars" aria-label="获得${o}颗星">${"★".repeat(o)}${"☆".repeat(3-o)}</div>
        <p class="result-message">${d?"你认真地完成了这一段旅程！":"慢一点、看清拼音，就会越来越熟练。"}</p>
        <div class="result-data">
          <div><b>${n}%</b><span>正确率</span></div>
          <div><b>${a.tasks.length}</b><span>完成词语</span></div>
          <div><b>${m}秒</b><span>本次用时</span></div>
        </div>
        ${u?"":'<p class="save-warning">浏览器未能保存进度，本次仍可继续游玩。</p>'}
        <div class="result-actions">
          ${d&&a.id<j.length?'<button class="primary-button" data-action="next">下一关 <b>→</b></button>':""}
          <button class="secondary-button" data-action="replay">再玩一次</button>
          <button class="text-button" data-action="map">返回地图</button>
        </div>
      </section>
    `}function O(a){if(!r.sound)return;const n=window.AudioContext;if(n)try{const o=new n,d=o.createOscillator(),m=o.createGain();d.type=a?"sine":"triangle",d.frequency.value=a?660:220,m.gain.setValueAtTime(.045,o.currentTime),m.gain.exponentialRampToValueAtTime(.001,o.currentTime+.09),d.connect(m),m.connect(o.destination),d.start(),d.stop(o.currentTime+.1),d.addEventListener("ended",()=>{o.close()})}catch{}}function W(a){const n=a.target.closest("button");if(!n||n.hasAttribute("disabled"))return;const o=Number(n.dataset.level);if(Number.isInteger(o)&&o>0){M(o);return}switch(n.dataset.action){case"start":case"map":E();break;case"home":z();break;case"replay":i&&M(i.id);break;case"next":i&&M(Math.min(j.length,i.id+1));break;case"sound":r=be(r,!r.sound),C(),i?A():z();break}}return t.addEventListener("click",W),window.addEventListener("keydown",H),z(),{renderHome:z,renderMap:E,startLevel:M,destroy(){t.removeEventListener("click",W),window.removeEventListener("keydown",H)}}}const se=document.querySelector("#app");se&&je(se);
