(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))u(i);new MutationObserver(i=>{for(const l of i)if(l.type==="childList")for(const p of l.addedNodes)p.tagName==="LINK"&&p.rel==="modulepreload"&&u(p)}).observe(document,{childList:!0,subtree:!0});function a(i){const l={};return i.integrity&&(l.integrity=i.integrity),i.referrerPolicy&&(l.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?l.credentials="include":i.crossOrigin==="anonymous"?l.credentials="omit":l.credentials="same-origin",l}function u(i){if(i.ep)return;i.ep=!0;const l=a(i);fetch(i.href,l)}})();function he(e,n,a){if(!/^[a-z]$/i.test(a))return{index:n,correct:!1,ignored:!0};const u=e[n]===a.toLowerCase();return{index:u?n+1:n,correct:u,ignored:!1}}function ve(e,n,a){return a?{status:"composing"}:e===n?{status:"complete"}:n.startsWith(e)?{status:"pending"}:{status:"incorrect"}}function $(e){return Object.freeze(e)}const C=Object.freeze([$({id:"egg",name:"灵蛋",threshold:0,alt:"带火焰纹样的朱雀灵蛋",spriteColumn:0,spriteRow:0}),$({id:"cracked-egg",name:"裂纹灵蛋",threshold:3,alt:"出现亮光裂纹的朱雀灵蛋",spriteColumn:1,spriteRow:0}),$({id:"hatchling",name:"赤羽幼鸟",threshold:6,alt:"睁着大眼睛的赤羽幼鸟",spriteColumn:2,spriteRow:0}),$({id:"young-bird",name:"火羽雏鸟",threshold:12,alt:"长出火焰尾羽的朱雀雏鸟",spriteColumn:0,spriteRow:1}),$({id:"teen-zhuque",name:"朱雀少年",threshold:20,alt:"展开红金羽翼的少年朱雀",spriteColumn:1,spriteRow:1}),$({id:"zhuque",name:"神兽朱雀",threshold:30,alt:"展开红金羽翼的神兽朱雀",spriteColumn:2,spriteRow:1})]);function ye(e){return new Set(Object.entries(e.levels).filter(([n,a])=>/^(?:[1-9]|[12]\d|30)$/.test(n)&&a.stars>0).map(([n])=>Number(n))).size}function I(e){const n=ye(e);let a=0;for(let p=1;p<C.length;p+=1){const m=C[p];if(!m||n<m.threshold)break;a=p}const u=C[a],i=C[a+1],l=i?i.threshold-n:0;return{completedLevels:n,stage:u,nextStage:i,remaining:l,progressPercent:Math.round(n/30*100),message:i?`再过 ${l} 关，成长为${i.name}`:"朱雀已经完全觉醒"}}const ge={ā:"a",á:"a",ǎ:"a",à:"a",ē:"e",é:"e",ě:"e",è:"e",ī:"i",í:"i",ǐ:"i",ì:"i",ō:"o",ó:"o",ǒ:"o",ò:"o",ū:"u",ú:"u",ǔ:"u",ù:"u",ǖ:"v",ǘ:"v",ǚ:"v",ǜ:"v",ü:"v"};function be(e){return[...e.toLowerCase()].map(n=>ge[n]??n).join("").replace(/[^a-z]/g,"")}function we(e,n){const a=[...e];if(a.length!==n.length)throw new Error("汉字与拼音数量不一致");return a.map((u,i)=>({hanzi:u,pinyin:n[i]??""}))}const z=30;function O(){return{version:1,unlockedLevel:1,levels:{},sound:!0,recentLevel:1}}function ke(e){if(!e||typeof e!="object")return!1;const n=e;return Number.isInteger(n.stars)&&(n.stars??-1)>=0&&(n.stars??4)<=3&&typeof n.accuracy=="number"&&n.accuracy>=0&&n.accuracy<=100}function $e(e){if(!e||typeof e!="object")return O();const n=e;if(n.version!==1||!Number.isInteger(n.unlockedLevel)||!Number.isInteger(n.recentLevel)||typeof n.sound!="boolean"||!n.levels||typeof n.levels!="object")return O();const a={};for(const[u,i]of Object.entries(n.levels)){const l=Number(u);Number.isInteger(l)&&l>=1&&l<=z&&ke(i)&&(a[u]={stars:i.stars,accuracy:i.accuracy})}return{version:1,unlockedLevel:Math.max(1,Math.min(z,n.unlockedLevel??1)),recentLevel:Math.max(1,Math.min(z,n.recentLevel??1)),sound:n.sound,levels:a}}function Le(e){try{return $e(JSON.parse(e??"null"))}catch{return O()}}function Ie(e){return JSON.stringify(e)}function xe(e,n,a,u){const i=Math.max(1,Math.min(z,Math.round(n))),l=Math.max(0,Math.min(3,Math.round(a))),p=Math.max(0,Math.min(100,Math.round(u))),m=e.levels[String(i)],w=!m||l>m.stars||l===m.stars&&p>m.accuracy?{...e.levels,[String(i)]:{stars:l,accuracy:p}}:{...e.levels};return{...e,levels:w,recentLevel:i,unlockedLevel:l>0&&i<=e.unlockedLevel?Math.min(z,Math.max(e.unlockedLevel,i+1)):e.unlockedLevel}}function ze(e,n){return{...e,sound:n}}function J(e,n){return n<=0?100:Math.max(0,Math.min(100,Math.round(e/n*100)))}function Me(e){return e>=97?3:e>=90?2:e>=80?1:0}function Se(e){return e>=80}const t=(e,...n)=>[e,n];function c(e,n){return e.map(([a,u])=>({hanzi:a,pinyin:[...u],mode:n,answer:n==="pinyin"?be(u.join("")):a}))}function x(e){return[...c(e,"pinyin"),...c(e,"hanzi")]}const de=[{id:"forest",name:"森林",animal:"🐼",color:"#4e9a64",description:"和熊猫一起认识身边的字"},{id:"ocean",name:"海洋",animal:"🐬",color:"#3d91c8",description:"跟着海豚发现蓝色世界"},{id:"sky",name:"天空",animal:"🦜",color:"#7085dc",description:"乘着云朵飞向彩虹"},{id:"snow",name:"雪山",animal:"🐧",color:"#6d9eaf",description:"陪企鹅走过冰雪小路"},{id:"space",name:"太空",animal:"🐰",color:"#8068c7",description:"和兔子一起飞向星星"}],Pe=[t("猫","māo"),t("狗","gǒu"),t("鸟","niǎo"),t("鱼","yú")],Y=[t("小猫","xiǎo","māo"),t("小狗","xiǎo","gǒu"),t("小鸟","xiǎo","niǎo"),t("小鱼","xiǎo","yú")],je=[t("白兔","bái","tù"),t("熊猫","xióng","māo"),t("松鼠","sōng","shǔ"),t("花鹿","huā","lù")],Ae=[t("大","dà"),t("小","xiǎo"),t("上","shàng"),t("下","xià")],Ce=[t("山","shān"),t("林","lín"),t("竹","zhú"),t("叶","yè")],B=[t("水","shuǐ"),t("云","yún"),t("雨","yǔ"),t("风","fēng")],X=[t("海马","hǎi","mǎ"),t("海星","hǎi","xīng"),t("白鲸","bái","jīng"),t("海豚","hǎi","tún")],Q=[t("蓝天","lán","tiān"),t("白云","bái","yún"),t("大海","dà","hǎi"),t("浪花","làng","huā")],Z=[t("日","rì"),t("月","yuè"),t("星","xīng"),t("空","kōng")],Te=[t("小鸟","xiǎo","niǎo"),t("白鹤","bái","hè"),t("燕子","yàn","zi"),t("老鹰","lǎo","yīng")],ee=[t("太阳","tài","yáng"),t("月亮","yuè","liàng"),t("星星","xīng","xīng"),t("彩虹","cǎi","hóng")],Ee=[t("蓝天","lán","tiān"),t("白云","bái","yún"),t("春风","chūn","fēng"),t("细雨","xì","yǔ")],te=[t("冰","bīng"),t("雪","xuě"),t("山","shān"),t("石","shí")],ne=[t("企鹅","qǐ","é"),t("雪人","xuě","rén"),t("火炉","huǒ","lú"),t("手套","shǒu","tào")],se=[t("大雪","dà","xuě"),t("冰山","bīng","shān"),t("雪花","xuě","huā"),t("寒风","hán","fēng")],ae=[t("天","tiān"),t("地","dì"),t("光","guāng"),t("球","qiú")],ie=[t("地球","dì","qiú"),t("月球","yuè","qiú"),t("星球","xīng","qiú"),t("飞船","fēi","chuán")],re=[t("星空","xīng","kōng"),t("火箭","huǒ","jiàn"),t("太空","tài","kōng"),t("宇宙","yǔ","zhòu")],E=[{id:1,worldId:"forest",title:"认识小动物",tasks:c(Pe,"pinyin")},{id:2,worldId:"forest",title:"森林朋友",tasks:c(Y,"pinyin")},{id:3,worldId:"forest",title:"快乐森林",tasks:c(je,"pinyin")},{id:4,worldId:"forest",title:"汉字小路",tasks:c(Ae,"hanzi")},{id:5,worldId:"forest",title:"动物之家",tasks:c(Y,"hanzi")},{id:6,worldId:"forest",title:"熊猫挑战",tasks:x(Ce)},{id:7,worldId:"ocean",title:"海边发现",tasks:c(B,"pinyin")},{id:8,worldId:"ocean",title:"海洋朋友",tasks:c(X,"pinyin")},{id:9,worldId:"ocean",title:"蓝色海洋",tasks:c(Q,"pinyin")},{id:10,worldId:"ocean",title:"汉字小船",tasks:c(B,"hanzi")},{id:11,worldId:"ocean",title:"海洋汉字",tasks:c(X,"hanzi")},{id:12,worldId:"ocean",title:"海豚挑战",tasks:x(Q)},{id:13,worldId:"sky",title:"天空起飞",tasks:c(Z,"pinyin")},{id:14,worldId:"sky",title:"飞行朋友",tasks:c(Te,"pinyin")},{id:15,worldId:"sky",title:"天空景色",tasks:c(ee,"pinyin")},{id:16,worldId:"sky",title:"汉字云梯",tasks:c(Z,"hanzi")},{id:17,worldId:"sky",title:"天空汉字",tasks:c(ee,"hanzi")},{id:18,worldId:"sky",title:"小鸟挑战",tasks:x(Ee)},{id:19,worldId:"snow",title:"雪山脚下",tasks:c(te,"pinyin")},{id:20,worldId:"snow",title:"温暖伙伴",tasks:c(ne,"pinyin")},{id:21,worldId:"snow",title:"冬天来了",tasks:c(se,"pinyin")},{id:22,worldId:"snow",title:"汉字雪道",tasks:c(te,"hanzi")},{id:23,worldId:"snow",title:"雪山汉字",tasks:c(ne,"hanzi")},{id:24,worldId:"snow",title:"企鹅挑战",tasks:x(se)},{id:25,worldId:"space",title:"太空出发",tasks:c(ae,"pinyin")},{id:26,worldId:"space",title:"太空朋友",tasks:c(ie,"pinyin")},{id:27,worldId:"space",title:"宇宙旅行",tasks:c(re,"pinyin")},{id:28,worldId:"space",title:"汉字星路",tasks:c(ae,"hanzi")},{id:29,worldId:"space",title:"太空汉字",tasks:c(ie,"hanzi")},{id:30,worldId:"space",title:"兔子挑战",tasks:x(re)}];function Oe(e){return E.find(n=>n.id===e)}function oe(e){return de.find(n=>n.id===e)}function Re(e){return[`--pet-column: ${e.stage.spriteColumn}`,`--pet-row: ${e.stage.spriteRow}`,`--pet-progress: ${e.progressPercent}%`].join("; ")}function T(e,n){const a=`class="pet-view pet-view--${n}" data-pet-stage="${e.stage.id}" style="${Re(e)}"`;return n==="avatar"?`
      <span ${a} role="img" aria-label="当前宠物：${e.stage.name}">
        <span class="pet-art" aria-hidden="true"></span>
      </span>
    `:`
    <section ${a} aria-label="宠物成长">
      <div class="pet-art" role="img" aria-label="${e.stage.alt}"></div>
      <div class="pet-copy">
        <span class="pet-kicker">我的灵宠</span>
        <strong class="pet-name">${e.stage.name}</strong>
        <span class="pet-levels">已通关 ${e.completedLevels} / 30 关</span>
        <span class="pet-message">${e.message}</span>
        <div
          class="pet-progress"
          role="progressbar"
          aria-label="宠物成长进度"
          aria-valuemin="0"
          aria-valuemax="30"
          aria-valuenow="${e.completedLevels}"
        >
          <i class="pet-progress__fill"></i>
        </div>
      </div>
    </section>
  `}const le="hanzi-adventure-progress",qe=["qwertyuiop","asdfghjkl","zxcvbnm"];function g(e){return e.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;")}function Ne(e,n=window.localStorage){let a,u=!0,i,l=0,p=0,m=0,b=0,w=!1,K=0,M;try{a=Le(n.getItem(le))}catch{a=O(),u=!1}function _(){try{n.setItem(le,Ie(a))}catch{u=!1}}function R(){return Object.values(a.levels).reduce((r,s)=>r+s.stars,0)}function S(){document.documentElement.scrollTop=0,document.body.scrollTop=0}function P(){S(),i=void 0;const r=a.unlockedLevel>1||Object.keys(a.levels).length>0,s=I(a);e.innerHTML=`
      <section class="screen home-screen">
        <div class="leaf leaf-a" aria-hidden="true">🍃</div>
        <div class="leaf leaf-b" aria-hidden="true">🌿</div>
        <header class="home-hero">
          <div class="brand-stamp" aria-hidden="true"><span>🐼</span></div>
          <p class="eyebrow">一年级 · 拼音与汉字</p>
          <h1>中文打字<br><em>大冒险</em></h1>
          <p class="home-copy">和动物伙伴一起认识汉字、找到拼音字母</p>
        </header>
        <aside class="pet-den">
          ${T(s,"large")}
          <div class="pet-world-marks" aria-label="五个冒险世界">
            <span title="森林世界">🌲</span>
            <span title="海洋世界">🌊</span>
            <span title="天空世界">☁️</span>
            <span title="冰雪世界">❄️</span>
            <span title="太空世界">🚀</span>
          </div>
        </aside>
        <div class="home-actions">
          <button class="primary-button" data-action="start">
            <span>${r?"继续冒险":"开始冒险"}</span><b aria-hidden="true">→</b>
          </button>
          <button class="sound-button" data-action="sound" aria-label="${a.sound?"关闭声音":"打开声音"}">
            ${a.sound?"🔊 声音已开":"🔇 声音已关"}
          </button>
        </div>
        <footer class="home-footer">
          <span>⭐ 已收集 ${R()} 颗星</span>
          <span>进度只保存在这台设备</span>
        </footer>
      </section>
    `}function q(){S(),i=void 0;const r=I(a),s=de.map((o,d)=>{const h=E.filter(f=>f.worldId===o.id);return`
          <article class="world-card ${h.some(f=>f.id<=a.unlockedLevel)?"":"world-card--locked"}" data-world="${o.id}" style="--world-color:${o.color}">
            <div class="world-heading">
              <span class="world-number">第${d+1}站</span>
              <span class="world-animal" aria-hidden="true">${o.animal}</span>
              <div><h2>${o.name}</h2><p>${o.description}</p></div>
            </div>
            <div class="level-path">
              ${h.map(f=>{const y=a.levels[String(f.id)],k=f.id>a.unlockedLevel,v=f.id%6===0?"伙伴挑战":f.tasks[0]?.mode==="pinyin"?"拼音":"汉字";return`
                    <button class="level-node ${y?"level-node--done":""}" data-level="${f.id}" ${k?"disabled":""} aria-label="第${f.id}关 ${f.title}${k?"，尚未解锁":""}">
                      <span class="level-icon">${k?"🔒":f.id%6===0?"🏆":f.id}</span>
                      <span class="level-name">${g(f.title)}</span>
                      <span class="level-mode">${v}</span>
                      <span class="level-stars" aria-label="${y?.stars??0}颗星">${"★".repeat(y?.stars??0)}${"☆".repeat(3-(y?.stars??0))}</span>
                    </button>
                  `}).join("")}
            </div>
          </article>
        `}).join("");e.innerHTML=`
      <section class="screen map-screen">
        <header class="map-header">
          <button class="icon-button" data-action="home" aria-label="返回首页">←</button>
          <div><p class="eyebrow">我的探险路线</p><h1>选择一关</h1></div>
          <div class="star-counter" aria-label="已经收集${R()}颗星">⭐ ${R()}</div>
        </header>
        ${T(r,"compact")}
        <div class="world-list">${s}</div>
      </section>
    `}function j(r){const s=Oe(r);s&&(i=s,l=0,p=0,m=0,b=0,w=!1,M=void 0,K=performance.now(),S(),A())}function N(){return i?.tasks[l]}function ue(r){return we(r.hanzi,r.pinyin).map(s=>`
          <span class="target-unit">
            <span class="target-pinyin">${g(s.pinyin)}</span>
            <span class="target-hanzi">${g(s.hanzi)}</span>
          </span>
        `).join("")}function pe(r){const s=r[p]?.toLowerCase();return qe.map(o=>`
        <div class="keyboard-row">
          ${[...o].map(d=>`<button type="button" class="key ${d===s?"key--next":""}" data-key="${d}" aria-label="字母 ${d.toUpperCase()}">${d.toUpperCase()}</button>`).join("")}
        </div>
      `).join("")}function A(){const r=i,s=N();if(!r||!s)return;const o=oe(r.worldId),d=M!==void 0&&M!==s.mode;M=s.mode;const h=s.mode==="pinyin"?"直接敲拼音字母":"切换拼音输入法，打出汉字",L=s.mode==="pinyin"?s.answer.slice(0,p):"",f=s.mode==="pinyin"?s.answer.slice(p):"",y=J(m,b),k=I(a);e.innerHTML=`
      <section class="screen play-screen" style="--world-color:${o?.color??"#4e9a64"}">
        <header class="play-header">
          <button class="icon-button" data-action="map" aria-label="返回地图">←</button>
          <div class="level-heading">${T(k,"avatar")}<div><small>第 ${r.id} 关</small><strong>${g(r.title)}</strong></div></div>
          <button class="icon-button" data-action="sound" aria-label="${a.sound?"关闭声音":"打开声音"}">${a.sound?"🔊":"🔇"}</button>
        </header>
        <div class="journey-bar" aria-label="本关进度">
          <span class="journey-fill" style="width:${Math.round(l/r.tasks.length*100)}%"></span>
          <span class="journey-animal" style="left:clamp(8px, ${Math.round(l/r.tasks.length*100)}%, calc(100% - 34px))">${o?.animal??"🐼"}</span>
        </div>
        ${d?`<div class="mode-change">新的回合！${h}</div>`:""}
        <div class="play-stats">
          <span data-task-progress>${l+1} / ${r.tasks.length}</span>
          <span>正确率 ${y}%</span>
        </div>
        <article class="target-card" data-answer="${g(s.answer)}">
          <p class="mode-label">${h}</p>
          <div class="target-word" aria-label="目标词语 ${g(s.hanzi)}">${ue(s)}</div>
          ${s.answer.includes("v")&&s.mode==="pinyin"?'<p class="v-tip">看到 ü 时，请按键盘上的 V</p>':""}
          ${s.mode==="pinyin"?`<div class="answer-track" aria-label="拼音输入进度"><b>${g(L)}</b><span>${g(f)}</span></div>`:'<label class="hanzi-input-wrap"><span>在这里输入汉字</span><input data-hanzi-input type="text" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="输入目标汉字" /></label>'}
          <p class="feedback" data-feedback>${s.mode==="pinyin"?"看清拼音，从高亮字母开始":"选好汉字并上屏后，才会进行判断"}</p>
        </article>
        ${s.mode==="pinyin"?`<div class="screen-keyboard" aria-label="拼音字母键盘">${pe(s.answer)}</div>`:'<div class="ime-helper"><span aria-hidden="true">⌨️</span><p><b>先切换到中文输入法</b><br>输入拼音，再选择正确汉字</p></div>'}
      </section>
    `;const v=e.querySelector("[data-hanzi-input]");v&&(v.addEventListener("compositionstart",()=>{w=!0}),v.addEventListener("compositionend",()=>{w=!1,U(v)}),v.addEventListener("input",()=>U(v)),v.focus())}function V(r){const s=e.querySelector(".target-card"),o=e.querySelector("[data-feedback]");s?.classList.remove("is-error"),s?.offsetWidth,s?.classList.add("is-error"),o&&(o.textContent=r),H(!1)}function W(r){const s=N();if(!i||!s||s.mode!=="pinyin")return!1;const o=he(s.answer,p,r);return o.ignored?!1:(b+=1,o.correct?(m+=1,p=o.index,H(!0),p>=s.answer.length?D():A(),!0):(V(`再找一找，下一个字母是 ${s.answer[p]?.toUpperCase()??""}`),!0))}function G(r){if(r.key==="Escape"){q();return}W(r.key)&&r.preventDefault()}function U(r){if(!e.contains(r))return;const s=N();if(!i||!s||s.mode!=="hanzi")return;const o=ve(r.value.trim(),s.hanzi,w);if(!(o.status==="composing"||o.status==="pending")){if(o.status==="incorrect"){b+=1,V("这个字还不对，看看上面的目标再试一次"),r.value="",r.focus();return}m+=[...s.hanzi].length,b+=[...s.hanzi].length,H(!0),D()}}function D(){if(l+=1,p=0,w=!1,!i||l>=i.tasks.length){fe();return}A()}function fe(){const r=i;if(!r)return;const s=J(m,b),o=Me(s),d=Se(s),h=Math.max(1,Math.round((performance.now()-K)/1e3)),L=I(a);d&&(a=xe(a,r.id,o,s),_());const f=I(a),y=d&&L.stage.id!==f.stage.id,k=d&&f.completedLevels>L.completedLevels,v=y?"宠物进化！":k?"成长值 +1":d?"本关已经通关过":"宠物等待你再次挑战";S();const me=oe(r.worldId);e.innerHTML=`
      <section class="screen result-screen">
        <div class="result-burst" aria-hidden="true">${d?"🎉":"🌱"}</div>
        <p class="eyebrow">第 ${r.id} 关 · ${g(r.title)}</p>
        <h1>${d?"闯关成功":"再试一次"}</h1>
        <div class="result-animal" aria-hidden="true">${me?.animal??"🐼"}</div>
        <div class="result-stars" aria-label="获得${o}颗星">${"★".repeat(o)}${"☆".repeat(3-o)}</div>
        <p class="result-message">${d?"你认真地完成了这一段旅程！":"慢一点、看清拼音，就会越来越熟练。"}</p>
        <div class="pet-result ${y?"pet-evolution":""}">
          <strong>${v}</strong>
          ${T(f,"compact")}
        </div>
        <div class="result-data">
          <div><b>${s}%</b><span>正确率</span></div>
          <div><b>${r.tasks.length}</b><span>完成词语</span></div>
          <div><b>${h}秒</b><span>本次用时</span></div>
        </div>
        ${u?"":'<p class="save-warning">浏览器未能保存进度，本次仍可继续游玩。</p>'}
        <div class="result-actions">
          ${d&&r.id<E.length?'<button class="primary-button" data-action="next">下一关 <b>→</b></button>':""}
          <button class="secondary-button" data-action="replay">再玩一次</button>
          <button class="text-button" data-action="map">返回地图</button>
        </div>
      </section>
    `}function H(r){if(!a.sound)return;const s=window.AudioContext;if(s)try{const o=new s,d=o.createOscillator(),h=o.createGain();d.type=r?"sine":"triangle",d.frequency.value=r?660:220,h.gain.setValueAtTime(.045,o.currentTime),h.gain.exponentialRampToValueAtTime(.001,o.currentTime+.09),d.connect(h),h.connect(o.destination),d.start(),d.stop(o.currentTime+.1),d.addEventListener("ended",()=>{o.close()})}catch{}}function F(r){const s=r.target.closest("button");if(!s||s.hasAttribute("disabled"))return;if(s.dataset.key){W(s.dataset.key);return}const o=Number(s.dataset.level);if(Number.isInteger(o)&&o>0){j(o);return}switch(s.dataset.action){case"start":case"map":q();break;case"home":P();break;case"replay":i&&j(i.id);break;case"next":i&&j(Math.min(E.length,i.id+1));break;case"sound":a=ze(a,!a.sound),_(),i?A():P();break}}return e.addEventListener("click",F),window.addEventListener("keydown",G),P(),{renderHome:P,renderMap:q,startLevel:j,destroy(){e.removeEventListener("click",F),window.removeEventListener("keydown",G)}}}const ce=document.querySelector("#app");ce&&Ne(ce);
