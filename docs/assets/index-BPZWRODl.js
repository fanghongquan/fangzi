(function(){const s=document.createElement("link").relList;if(s&&s.supports&&s.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))p(r);new MutationObserver(r=>{for(const c of r)if(c.type==="childList")for(const u of c.addedNodes)u.tagName==="LINK"&&u.rel==="modulepreload"&&p(u)}).observe(document,{childList:!0,subtree:!0});function i(r){const c={};return r.integrity&&(c.integrity=r.integrity),r.referrerPolicy&&(c.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?c.credentials="include":r.crossOrigin==="anonymous"?c.credentials="omit":c.credentials="same-origin",c}function p(r){if(r.ep)return;r.ep=!0;const c=i(r);fetch(r.href,c)}})();function Me(t,s,i){if(!/^[a-z]$/i.test(i))return{index:s,correct:!1,ignored:!0};const p=t[s]===i.toLowerCase();return{index:p?s+1:s,correct:p,ignored:!1}}function Se(t,s,i){return i?{status:"composing"}:t===s?{status:"complete"}:s.startsWith(t)?{status:"pending"}:{status:"incorrect"}}function je(t){return Object.freeze(t)}function Q(t){return Object.freeze({...t,stages:Object.freeze(t.stages.map(je))})}const Ce=[{id:"egg",name:"灵蛋",threshold:0,alt:"带火焰纹样的朱雀灵蛋",spriteColumn:0,spriteRow:0},{id:"cracked-egg",name:"裂纹灵蛋",threshold:3,alt:"出现亮光裂纹的朱雀灵蛋",spriteColumn:1,spriteRow:0},{id:"hatchling",name:"赤羽幼鸟",threshold:6,alt:"睁着大眼睛的赤羽幼鸟",spriteColumn:2,spriteRow:0},{id:"young-bird",name:"火羽雏鸟",threshold:12,alt:"长出火焰尾羽的朱雀雏鸟",spriteColumn:0,spriteRow:1},{id:"teen-zhuque",name:"朱雀少年",threshold:20,alt:"展开红金羽翼的少年朱雀",spriteColumn:1,spriteRow:1},{id:"zhuque",name:"神兽朱雀",threshold:30,alt:"展开红金羽翼的神兽朱雀",spriteColumn:2,spriteRow:1}],Pe=[{id:"dragon-orb",name:"青龙珠",threshold:0,alt:"环绕水纹的青玉色青龙珠",spriteColumn:0,spriteRow:0},{id:"cracked-dragon-orb",name:"裂纹龙珠",threshold:3,alt:"出现蓝金亮光裂纹的青龙珠",spriteColumn:1,spriteRow:0},{id:"dragon-hatchling",name:"青龙幼崽",threshold:6,alt:"长着小龙角和圆眼睛的青龙幼崽",spriteColumn:2,spriteRow:0},{id:"wind-dragon",name:"乘风小龙",threshold:12,alt:"绕着云气飞行的乘风小龙",spriteColumn:0,spriteRow:1},{id:"sky-dragon",name:"苍穹青龙",threshold:20,alt:"长出金角和完整青蓝鳞片的苍穹青龙",spriteColumn:1,spriteRow:1},{id:"qinglong",name:"神兽青龙",threshold:30,alt:"盘旋在祥云中的神兽青龙",spriteColumn:2,spriteRow:1}],$e=Object.freeze({zhuque:Q({id:"zhuque",name:"朱雀",levelStart:1,levelEnd:30,image:"/fangzi/pets/zhuque-evolution.webp",completeMessage:"朱雀已经完全觉醒",theme:"fire",stages:Ce}),qinglong:Q({id:"qinglong",name:"青龙",levelStart:31,levelEnd:60,image:"/fangzi/pets/qinglong-evolution.webp",completeMessage:"青龙已经完全觉醒",theme:"cloud",stages:Pe})});$e.zhuque.stages;function Te(t,s){return new Set(Object.entries(t.levels).filter(([i,p])=>{const r=Number(i);return Number.isInteger(r)&&String(r)===i&&r>=s.levelStart&&r<=s.levelEnd&&p.stars>0}).map(([i])=>Number(i))).size}function q(t,s="zhuque"){const i=$e[s],p=Te(t,i);let r=0;for(let y=1;y<i.stages.length;y+=1){const v=i.stages[y];if(!v||p<v.threshold)break;r=y}const c=i.stages[r],u=i.stages[r+1],g=u?u.threshold-p:0;return{species:i,completedLevels:p,stage:c,nextStage:u,remaining:g,progressPercent:Math.round(p/30*100),message:u?`再过 ${g} 关，成长为${u.name}`:i.completeMessage}}const Ee={ā:"a",á:"a",ǎ:"a",à:"a",ē:"e",é:"e",ě:"e",è:"e",ī:"i",í:"i",ǐ:"i",ì:"i",ō:"o",ó:"o",ǒ:"o",ò:"o",ū:"u",ú:"u",ǔ:"u",ù:"u",ǖ:"v",ǘ:"v",ǚ:"v",ǜ:"v",ü:"v"};function Re(t){return[...t.toLowerCase()].map(s=>Ee[s]??s).join("").replace(/[^a-z]/g,"")}function Ae(t,s){const i=[...t];if(i.length!==s.length)throw new Error("汉字与拼音数量不一致");return i.map((p,r)=>({hanzi:p,pinyin:s[r]??""}))}const x=60;function A(){return{version:1,unlockedLevel:1,levels:{},sound:!0,recentLevel:1}}function Oe(t){if(!t||typeof t!="object")return!1;const s=t;return Number.isInteger(s.stars)&&(s.stars??-1)>=0&&(s.stars??4)<=3&&typeof s.accuracy=="number"&&s.accuracy>=0&&s.accuracy<=100}function Ne(t){if(!t||typeof t!="object")return A();const s=t;if(s.version!==1||!Number.isInteger(s.unlockedLevel)||!Number.isInteger(s.recentLevel)||typeof s.sound!="boolean"||!s.levels||typeof s.levels!="object")return A();const i={};for(const[c,u]of Object.entries(s.levels)){const g=Number(c);Number.isInteger(g)&&g>=1&&g<=x&&Oe(u)&&(i[c]={stars:u.stars,accuracy:u.accuracy})}const r=(i[30]?.stars??0)>0?Math.max(s.unlockedLevel??1,31):s.unlockedLevel??1;return{version:1,unlockedLevel:Math.max(1,Math.min(x,r)),recentLevel:Math.max(1,Math.min(x,s.recentLevel??1)),sound:s.sound,levels:i}}function He(t){try{return Ne(JSON.parse(t??"null"))}catch{return A()}}function Ve(t){return JSON.stringify(t)}function Ke(t,s,i,p){const r=Math.max(1,Math.min(x,Math.round(s))),c=Math.max(0,Math.min(3,Math.round(i))),u=Math.max(0,Math.min(100,Math.round(p))),g=t.levels[String(r)],v=!g||c>g.stars||c===g.stars&&u>g.accuracy?{...t.levels,[String(r)]:{stars:c,accuracy:u}}:{...t.levels};return{...t,levels:v,recentLevel:r,unlockedLevel:c>0&&r<=t.unlockedLevel?Math.min(x,Math.max(t.unlockedLevel,r+1)):t.unlockedLevel}}function Fe(t,s){return{...t,sound:s}}function X(t,s){return s<=0?100:Math.max(0,Math.min(100,Math.round(t/s*100)))}function We(t){return t>=97?3:t>=90?2:t>=80?1:0}function Ue(t){return t>=80}const e=(t,...s)=>[t,s];function a(t,s){return t.map(([i,p])=>({hanzi:i,pinyin:[...p],mode:s,answer:s==="pinyin"?Re(p.join("")):i}))}function k(t){return[...a(t,"pinyin"),...a(t,"hanzi")]}const K=[{id:"forest",chapter:"zhuque",name:"森林",animal:"🐼",color:"#4e9a64",description:"和熊猫一起认识身边的字"},{id:"ocean",chapter:"zhuque",name:"海洋",animal:"🐬",color:"#3d91c8",description:"跟着海豚发现蓝色世界"},{id:"sky",chapter:"zhuque",name:"天空",animal:"🦜",color:"#7085dc",description:"乘着云朵飞向彩虹"},{id:"snow",chapter:"zhuque",name:"雪山",animal:"🐧",color:"#6d9eaf",description:"陪企鹅走过冰雪小路"},{id:"space",chapter:"zhuque",name:"太空",animal:"🐰",color:"#8068c7",description:"和兔子一起飞向星星"},{id:"stone-valley",chapter:"qinglong",name:"青石山谷",animal:"🦌",color:"#4f8b70",description:"沿着青石小路寻找龙珠"},{id:"water-town",chapter:"qinglong",name:"江河水乡",animal:"🦆",color:"#438fa7",description:"划过小桥流水认识新词"},{id:"spring-fields",chapter:"qinglong",name:"春日田野",animal:"🐝",color:"#6f9f55",description:"在春风和花田里练习短语"},{id:"city-life",chapter:"qinglong",name:"城市生活",animal:"🚌",color:"#557fa4",description:"从学校出发学会生活用语"},{id:"cloud-sea",chapter:"qinglong",name:"九天云海",animal:"🐉",color:"#367f83",description:"穿过云海唤醒神兽青龙"}],_e=[e("猫","māo"),e("狗","gǒu"),e("鸟","niǎo"),e("鱼","yú")],ee=[e("小猫","xiǎo","māo"),e("小狗","xiǎo","gǒu"),e("小鸟","xiǎo","niǎo"),e("小鱼","xiǎo","yú")],Ge=[e("白兔","bái","tù"),e("熊猫","xióng","māo"),e("松鼠","sōng","shǔ"),e("花鹿","huā","lù")],Be=[e("大","dà"),e("小","xiǎo"),e("上","shàng"),e("下","xià")],De=[e("山","shān"),e("林","lín"),e("竹","zhú"),e("叶","yè")],te=[e("水","shuǐ"),e("云","yún"),e("雨","yǔ"),e("风","fēng")],ne=[e("海马","hǎi","mǎ"),e("海星","hǎi","xīng"),e("白鲸","bái","jīng"),e("海豚","hǎi","tún")],se=[e("蓝天","lán","tiān"),e("白云","bái","yún"),e("大海","dà","hǎi"),e("浪花","làng","huā")],ie=[e("日","rì"),e("月","yuè"),e("星","xīng"),e("空","kōng")],Je=[e("小鸟","xiǎo","niǎo"),e("白鹤","bái","hè"),e("燕子","yàn","zi"),e("老鹰","lǎo","yīng")],ae=[e("太阳","tài","yáng"),e("月亮","yuè","liàng"),e("星星","xīng","xīng"),e("彩虹","cǎi","hóng")],Ye=[e("蓝天","lán","tiān"),e("白云","bái","yún"),e("春风","chūn","fēng"),e("细雨","xì","yǔ")],oe=[e("冰","bīng"),e("雪","xuě"),e("山","shān"),e("石","shí")],re=[e("企鹅","qǐ","é"),e("雪人","xuě","rén"),e("火炉","huǒ","lú"),e("手套","shǒu","tào")],le=[e("大雪","dà","xuě"),e("冰山","bīng","shān"),e("雪花","xuě","huā"),e("寒风","hán","fēng")],de=[e("天","tiān"),e("地","dì"),e("光","guāng"),e("球","qiú")],ce=[e("地球","dì","qiú"),e("月球","yuè","qiú"),e("星球","xīng","qiú"),e("飞船","fēi","chuán")],ue=[e("星空","xīng","kōng"),e("火箭","huǒ","jiàn"),e("太空","tài","kōng"),e("宇宙","yǔ","zhòu")],pe=[e("清晨","qīng","chén"),e("山谷","shān","gǔ"),e("石桥","shí","qiáo"),e("小路","xiǎo","lù")],Ze=[e("东边","dōng","biān"),e("西边","xī","biān"),e("前方","qián","fāng"),e("后面","hòu","miàn")],he=[e("树林","shù","lín"),e("竹林","zhú","lín"),e("山坡","shān","pō"),e("溪水","xī","shuǐ")],Qe=[e("开始","kāi","shǐ"),e("走路","zǒu","lù"),e("回家","huí","jiā"),e("休息","xiū","xi")],ge=[e("河水","hé","shuǐ"),e("小船","xiǎo","chuán"),e("木桥","mù","qiáo"),e("水鸟","shuǐ","niǎo")],Xe=[e("江面","jiāng","miàn"),e("河岸","hé","àn"),e("湖边","hú","biān"),e("渔网","yú","wǎng")],et=[e("划船","huá","chuán"),e("过桥","guò","qiáo"),e("洗衣","xǐ","yī"),e("捉鱼","zhuō","yú")],tt=[e("春江","chūn","jiāng"),e("流水","liú","shuǐ"),e("青山","qīng","shān"),e("倒影","dào","yǐng")],nt=[e("小船来了","xiǎo","chuán","lái","le"),e("河水清清","hé","shuǐ","qīng","qīng"),e("小鱼游泳","xiǎo","yú","yóu","yǒng"),e("白鹭飞过","bái","lù","fēi","guò")],st=[e("春天","chūn","tiān"),e("花朵","huā","duǒ"),e("田野","tián","yě"),e("柳树","liǔ","shù")],fe=[e("播种","bō","zhǒng"),e("浇水","jiāo","shuǐ"),e("除草","chú","cǎo"),e("收获","shōu","huò")],me=[e("蜜蜂","mì","fēng"),e("蝴蝶","hú","dié"),e("燕子","yàn","zi"),e("青蛙","qīng","wā")],it=[e("春风吹来","chūn","fēng","chuī","lái"),e("花朵开放","huā","duǒ","kāi","fàng"),e("小苗长高","xiǎo","miáo","zhǎng","gāo"),e("农民劳动","nóng","mín","láo","dòng")],at=[e("学校","xué","xiào"),e("教室","jiào","shì"),e("图书","tú","shū"),e("操场","cāo","chǎng")],ot=[e("街道","jiē","dào"),e("公园","gōng","yuán"),e("商店","shāng","diàn"),e("车站","chē","zhàn")],ye=[e("红灯","hóng","dēng"),e("绿灯","lǜ","dēng"),e("安全","ān","quán"),e("排队","pái","duì")],rt=[e("上课","shàng","kè"),e("读书","dú","shū"),e("写字","xiě","zì"),e("放学","fàng","xué")],lt=[e("我爱学习","wǒ","ài","xué","xí"),e("大家排队","dà","jiā","pái","duì"),e("红灯停下","hóng","dēng","tíng","xià"),e("绿灯前行","lǜ","dēng","qián","xíng")],dt=[e("天空","tiān","kōng"),e("云海","yún","hǎi"),e("微风","wēi","fēng"),e("闪电","shǎn","diàn")],ct=[e("青龙","qīng","lóng"),e("龙珠","lóng","zhū"),e("龙角","lóng","jiǎo"),e("龙鳞","lóng","lín")],ut=[e("飞翔","fēi","xiáng"),e("穿云","chuān","yún"),e("呼风","hū","fēng"),e("唤雨","huàn","yǔ")],pt=[e("云朵飘动","yún","duǒ","piāo","dòng"),e("青龙飞翔","qīng","lóng","fēi","xiáng"),e("雷声响起","léi","shēng","xiǎng","qǐ"),e("雨过天晴","yǔ","guò","tiān","qíng")],ve=[e("乘风破浪","chéng","fēng","pò","làng"),e("勇往直前","yǒng","wǎng","zhí","qián"),e("坚持到底","jiān","chí","dào","dǐ"),e("神兽青龙","shén","shòu","qīng","lóng")],R=[{id:1,worldId:"forest",title:"认识小动物",tasks:a(_e,"pinyin")},{id:2,worldId:"forest",title:"森林朋友",tasks:a(ee,"pinyin")},{id:3,worldId:"forest",title:"快乐森林",tasks:a(Ge,"pinyin")},{id:4,worldId:"forest",title:"汉字小路",tasks:a(Be,"hanzi")},{id:5,worldId:"forest",title:"动物之家",tasks:a(ee,"hanzi")},{id:6,worldId:"forest",title:"熊猫挑战",tasks:k(De)},{id:7,worldId:"ocean",title:"海边发现",tasks:a(te,"pinyin")},{id:8,worldId:"ocean",title:"海洋朋友",tasks:a(ne,"pinyin")},{id:9,worldId:"ocean",title:"蓝色海洋",tasks:a(se,"pinyin")},{id:10,worldId:"ocean",title:"汉字小船",tasks:a(te,"hanzi")},{id:11,worldId:"ocean",title:"海洋汉字",tasks:a(ne,"hanzi")},{id:12,worldId:"ocean",title:"海豚挑战",tasks:k(se)},{id:13,worldId:"sky",title:"天空起飞",tasks:a(ie,"pinyin")},{id:14,worldId:"sky",title:"飞行朋友",tasks:a(Je,"pinyin")},{id:15,worldId:"sky",title:"天空景色",tasks:a(ae,"pinyin")},{id:16,worldId:"sky",title:"汉字云梯",tasks:a(ie,"hanzi")},{id:17,worldId:"sky",title:"天空汉字",tasks:a(ae,"hanzi")},{id:18,worldId:"sky",title:"小鸟挑战",tasks:k(Ye)},{id:19,worldId:"snow",title:"雪山脚下",tasks:a(oe,"pinyin")},{id:20,worldId:"snow",title:"温暖伙伴",tasks:a(re,"pinyin")},{id:21,worldId:"snow",title:"冬天来了",tasks:a(le,"pinyin")},{id:22,worldId:"snow",title:"汉字雪道",tasks:a(oe,"hanzi")},{id:23,worldId:"snow",title:"雪山汉字",tasks:a(re,"hanzi")},{id:24,worldId:"snow",title:"企鹅挑战",tasks:k(le)},{id:25,worldId:"space",title:"太空出发",tasks:a(de,"pinyin")},{id:26,worldId:"space",title:"太空朋友",tasks:a(ce,"pinyin")},{id:27,worldId:"space",title:"宇宙旅行",tasks:a(ue,"pinyin")},{id:28,worldId:"space",title:"汉字星路",tasks:a(de,"hanzi")},{id:29,worldId:"space",title:"太空汉字",tasks:a(ce,"hanzi")},{id:30,worldId:"space",title:"兔子挑战",tasks:k(ue)},{id:31,worldId:"stone-valley",title:"清晨出发",tasks:a(pe,"pinyin")},{id:32,worldId:"stone-valley",title:"认清方向",tasks:a(Ze,"pinyin")},{id:33,worldId:"stone-valley",title:"山谷风景",tasks:a(he,"pinyin")},{id:34,worldId:"stone-valley",title:"山路行动",tasks:a(Qe,"hanzi")},{id:35,worldId:"stone-valley",title:"青石汉字",tasks:a(pe,"hanzi")},{id:36,worldId:"stone-valley",title:"山谷挑战",tasks:k(he)},{id:37,worldId:"water-town",title:"来到水乡",tasks:a(ge,"pinyin")},{id:38,worldId:"water-town",title:"水边发现",tasks:a(Xe,"pinyin")},{id:39,worldId:"water-town",title:"水乡行动",tasks:a(et,"pinyin")},{id:40,worldId:"water-town",title:"江上风景",tasks:a(tt,"hanzi")},{id:41,worldId:"water-town",title:"水乡短句",tasks:a(nt,"hanzi")},{id:42,worldId:"water-town",title:"小船挑战",tasks:k(ge)},{id:43,worldId:"spring-fields",title:"春天来了",tasks:a(st,"pinyin")},{id:44,worldId:"spring-fields",title:"田间劳动",tasks:a(fe,"pinyin")},{id:45,worldId:"spring-fields",title:"春日朋友",tasks:a(me,"pinyin")},{id:46,worldId:"spring-fields",title:"田野短句",tasks:a(it,"hanzi")},{id:47,worldId:"spring-fields",title:"春日汉字",tasks:a(fe,"hanzi")},{id:48,worldId:"spring-fields",title:"蜜蜂挑战",tasks:k(me)},{id:49,worldId:"city-life",title:"快乐校园",tasks:a(at,"pinyin")},{id:50,worldId:"city-life",title:"城市发现",tasks:a(ot,"pinyin")},{id:51,worldId:"city-life",title:"交通安全",tasks:a(ye,"pinyin")},{id:52,worldId:"city-life",title:"校园生活",tasks:a(rt,"hanzi")},{id:53,worldId:"city-life",title:"生活短句",tasks:a(lt,"hanzi")},{id:54,worldId:"city-life",title:"城市挑战",tasks:k(ye)},{id:55,worldId:"cloud-sea",title:"飞上云海",tasks:a(dt,"pinyin")},{id:56,worldId:"cloud-sea",title:"寻找青龙",tasks:a(ct,"pinyin")},{id:57,worldId:"cloud-sea",title:"呼风唤雨",tasks:a(ut,"pinyin")},{id:58,worldId:"cloud-sea",title:"云海短句",tasks:a(pt,"hanzi")},{id:59,worldId:"cloud-sea",title:"勇敢前行",tasks:a(ve,"hanzi")},{id:60,worldId:"cloud-sea",title:"青龙终极挑战",tasks:k(ve)}];function ht(t){return R.find(s=>s.id===t)}function we(t){return K.find(s=>s.id===t)}function gt(t){return[`--pet-column: ${t.stage.spriteColumn}`,`--pet-row: ${t.stage.spriteRow}`,`--pet-progress: ${t.progressPercent}%`,`--pet-image: url('${t.species.image}')`].join("; ")}function E(t,s){const i=`class="pet-view pet-view--${s}" data-pet-stage="${t.stage.id}" data-pet-species="${t.species.id}" style="${gt(t)}"`;return s==="avatar"?`
      <span ${i} role="img" aria-label="当前宠物：${t.stage.name}">
        <span class="pet-art" aria-hidden="true"></span>
      </span>
    `:`
    <section ${i} aria-label="${t.species.name}成长">
      <div class="pet-art" role="img" aria-label="${t.stage.alt}"></div>
      <div class="pet-copy">
        <span class="pet-kicker">我的灵宠</span>
        <strong class="pet-name">${t.stage.name}</strong>
        <span class="pet-levels">已通关 ${t.completedLevels} / 30 关</span>
        <span class="pet-message">${t.message}</span>
        <div
          class="pet-progress"
          role="progressbar"
          aria-label="${t.species.name}成长进度"
          aria-valuemin="0"
          aria-valuemax="30"
          aria-valuenow="${t.completedLevels}"
        >
          <i class="pet-progress__fill"></i>
        </div>
      </div>
    </section>
  `}const be="hanzi-adventure-progress",ft=["qwertyuiop","asdfghjkl","zxcvbnm"];function $(t){return t.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;")}function mt(t,s=window.localStorage){let i,p=!0,r,c=0,u=0,g=0,y=0,v=!1,F=0,L;try{i=He(s.getItem(be))}catch{i=A(),p=!1}let I=i.unlockedLevel>=31?"qinglong":"zhuque";function M(){return i.unlockedLevel>=31}function W(o){return o>=31?"qinglong":"zhuque"}function U(){try{s.setItem(be,Ve(i))}catch{p=!1}}function O(){return Object.values(i.levels).reduce((o,n)=>o+n.stars,0)}function S(){document.documentElement.scrollTop=0,document.body.scrollTop=0}function j(){S(),r=void 0;const o=i.unlockedLevel>1||Object.keys(i.levels).length>0,n=M()?"qinglong":"zhuque",d=q(i,n),l=K.filter(f=>f.chapter===n).map(f=>`<span title="${$(f.name)}">${f.animal}</span>`).join("");t.innerHTML=`
      <section class="screen home-screen">
        <div class="leaf leaf-a" aria-hidden="true">🍃</div>
        <div class="leaf leaf-b" aria-hidden="true">🌿</div>
        <header class="home-hero">
          <div class="brand-stamp" aria-hidden="true"><span>🐼</span></div>
          <p class="eyebrow">${n==="qinglong"?"第二篇章 · 青龙觉醒":"一年级 · 拼音与汉字"}</p>
          <h1>中文打字<br><em>大冒险</em></h1>
          <p class="home-copy">和动物伙伴一起认识汉字、找到拼音字母</p>
        </header>
        <aside class="pet-den">
          ${E(d,"large")}
          ${n==="qinglong"?'<div class="zhuque-legacy-badge" aria-label="朱雀篇已经完成">朱雀已觉醒 <span aria-hidden="true">🔥</span></div>':""}
          <div class="pet-world-marks" aria-label="五个冒险世界">
            ${l}
          </div>
        </aside>
        <div class="home-actions">
          <button class="primary-button" data-action="start">
            <span>${o?"继续冒险":"开始冒险"}</span><b aria-hidden="true">→</b>
          </button>
          <button class="sound-button" data-action="sound" aria-label="${i.sound?"关闭声音":"打开声音"}">
            ${i.sound?"🔊 声音已开":"🔇 声音已关"}
          </button>
        </div>
        <footer class="home-footer">
          <span>⭐ 已收集 ${O()} 颗星</span>
          <span>进度只保存在这台设备</span>
        </footer>
      </section>
    `}function C(){S(),r=void 0;const o=q(i,I),d=K.filter(l=>l.chapter===I).map((l,f)=>{const w=R.filter(h=>h.worldId===l.id);return`
          <article class="world-card ${w.some(h=>h.id<=i.unlockedLevel)?"":"world-card--locked"}" data-world="${l.id}" style="--world-color:${l.color}">
            <div class="world-heading">
              <span class="world-number">第${f+1}站</span>
              <span class="world-animal" aria-hidden="true">${l.animal}</span>
              <div><h2>${l.name}</h2><p>${l.description}</p></div>
            </div>
            <div class="level-path">
              ${w.map(h=>{const b=i.levels[String(h.id)],m=h.id>i.unlockedLevel,V=h.id%6===0?"伙伴挑战":h.tasks[0]?.mode==="pinyin"?"拼音":"汉字";return`
                    <button class="level-node ${b?"level-node--done":""}" data-level="${h.id}" ${m?"disabled":""} aria-label="第${h.id}关 ${h.title}${m?"，尚未解锁":""}">
                      <span class="level-icon">${m?"🔒":h.id%6===0?"🏆":h.id}</span>
                      <span class="level-name">${$(h.title)}</span>
                      <span class="level-mode">${V}</span>
                      <span class="level-stars" aria-label="${b?.stars??0}颗星">${"★".repeat(b?.stars??0)}${"☆".repeat(3-(b?.stars??0))}</span>
                    </button>
                  `}).join("")}
            </div>
          </article>
        `}).join("");t.innerHTML=`
      <section class="screen map-screen">
        <header class="map-header">
          <button class="icon-button" data-action="home" aria-label="返回首页">←</button>
          <div><p class="eyebrow">我的探险路线</p><h1>选择一关</h1></div>
          <div class="star-counter" aria-label="已经收集${O()}颗星">⭐ ${O()}</div>
        </header>
        <nav class="chapter-switcher" aria-label="选择冒险篇章">
          <button class="chapter-button" data-chapter="zhuque" aria-pressed="${I==="zhuque"}">
            <span>第一篇章</span><strong>朱雀 · 百鸟朝阳</strong>
          </button>
          <button class="chapter-button" data-chapter="qinglong" aria-pressed="${I==="qinglong"}" ${M()?"":"disabled"}>
            <span>第二篇章</span><strong>${M()?"青龙 · 云海觉醒":"🔒 完成第30关后开启"}</strong>
          </button>
        </nav>
        ${E(o,"compact")}
        <div class="world-list">${d}</div>
      </section>
    `}function P(o){const n=ht(o);n&&(r=n,c=0,u=0,g=0,y=0,v=!1,L=void 0,F=performance.now(),S(),T())}function N(){return r?.tasks[c]}function Ie(o){return Ae(o.hanzi,o.pinyin).map(n=>`
          <span class="target-unit">
            <span class="target-pinyin">${$(n.pinyin)}</span>
            <span class="target-hanzi">${$(n.hanzi)}</span>
          </span>
        `).join("")}function ze(o){const n=o[u]?.toLowerCase();return ft.map(d=>`
        <div class="keyboard-row">
          ${[...d].map(l=>`<button type="button" class="key ${l===n?"key--next":""}" data-key="${l}" aria-label="字母 ${l.toUpperCase()}">${l.toUpperCase()}</button>`).join("")}
        </div>
      `).join("")}function T(){const o=r,n=N();if(!o||!n)return;const d=we(o.worldId),l=L!==void 0&&L!==n.mode;L=n.mode;const f=n.mode==="pinyin"?"直接敲拼音字母":"切换拼音输入法，打出汉字",w=n.mode==="pinyin"?n.answer.slice(0,u):"",z=n.mode==="pinyin"?n.answer.slice(u):"",h=X(g,y),b=q(i,W(o.id));t.innerHTML=`
      <section class="screen play-screen" style="--world-color:${d?.color??"#4e9a64"}">
        <header class="play-header">
          <button class="icon-button" data-action="map" aria-label="返回地图">←</button>
          <div class="level-heading">${E(b,"avatar")}<div><small>第 ${o.id} 关</small><strong>${$(o.title)}</strong></div></div>
          <button class="icon-button" data-action="sound" aria-label="${i.sound?"关闭声音":"打开声音"}">${i.sound?"🔊":"🔇"}</button>
        </header>
        <div class="journey-bar" aria-label="本关进度">
          <span class="journey-fill" style="width:${Math.round(c/o.tasks.length*100)}%"></span>
          <span class="journey-animal" style="left:clamp(8px, ${Math.round(c/o.tasks.length*100)}%, calc(100% - 34px))">${d?.animal??"🐼"}</span>
        </div>
        ${l?`<div class="mode-change">新的回合！${f}</div>`:""}
        <div class="play-stats">
          <span data-task-progress>${c+1} / ${o.tasks.length}</span>
          <span>正确率 ${h}%</span>
        </div>
        <article class="target-card" data-answer="${$(n.answer)}">
          <p class="mode-label">${f}</p>
          <div class="target-word" aria-label="目标词语 ${$(n.hanzi)}">${Ie(n)}</div>
          ${n.answer.includes("v")&&n.mode==="pinyin"?'<p class="v-tip">看到 ü 时，请按键盘上的 V</p>':""}
          ${n.mode==="pinyin"?`<div class="answer-track" aria-label="拼音输入进度"><b>${$(w)}</b><span>${$(z)}</span></div>`:'<label class="hanzi-input-wrap"><span>在这里输入汉字</span><input data-hanzi-input type="text" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="输入目标汉字" /></label>'}
          <p class="feedback" data-feedback>${n.mode==="pinyin"?"看清拼音，从高亮字母开始":"选好汉字并上屏后，才会进行判断"}</p>
        </article>
        ${n.mode==="pinyin"?`<div class="screen-keyboard" aria-label="拼音字母键盘">${ze(n.answer)}</div>`:'<div class="ime-helper"><span aria-hidden="true">⌨️</span><p><b>先切换到中文输入法</b><br>输入拼音，再选择正确汉字</p></div>'}
      </section>
    `;const m=t.querySelector("[data-hanzi-input]");m&&(m.addEventListener("compositionstart",()=>{v=!0}),m.addEventListener("compositionend",()=>{v=!1,D(m)}),m.addEventListener("input",()=>D(m)),m.focus())}function _(o){const n=t.querySelector(".target-card"),d=t.querySelector("[data-feedback]");n?.classList.remove("is-error"),n?.offsetWidth,n?.classList.add("is-error"),d&&(d.textContent=o),H(!1)}function G(o){const n=N();if(!r||!n||n.mode!=="pinyin")return!1;const d=Me(n.answer,u,o);return d.ignored?!1:(y+=1,d.correct?(g+=1,u=d.index,H(!0),u>=n.answer.length?J():T(),!0):(_(`再找一找，下一个字母是 ${n.answer[u]?.toUpperCase()??""}`),!0))}function B(o){if(o.key==="Escape"){C();return}G(o.key)&&o.preventDefault()}function D(o){if(!t.contains(o))return;const n=N();if(!r||!n||n.mode!=="hanzi")return;const d=Se(o.value.trim(),n.hanzi,v);if(!(d.status==="composing"||d.status==="pending")){if(d.status==="incorrect"){y+=1,_("这个字还不对，看看上面的目标再试一次"),o.value="",o.focus();return}g+=[...n.hanzi].length,y+=[...n.hanzi].length,H(!0),J()}}function J(){if(c+=1,u=0,v=!1,!r||c>=r.tasks.length){qe();return}T()}function qe(){const o=r;if(!o)return;const n=X(g,y),d=We(n),l=Ue(n),f=Math.max(1,Math.round((performance.now()-F)/1e3)),w=W(o.id),z=q(i,w),h=i.unlockedLevel;l&&(i=Ke(i,o.id,d,n),U());const b=q(i,w),m=l&&z.stage.id!==b.stage.id,V=l&&b.completedLevels>z.completedLevels,Z=l&&o.id===30&&h<31&&i.unlockedLevel>=31;Z&&(I="qinglong");const xe=m?w==="qinglong"?"青龙进化！":"宠物进化！":V?w==="qinglong"?"青龙成长值 +1":"成长值 +1":l?"本关已经通关过":`${w==="qinglong"?"青龙":"宠物"}等待你再次挑战`;S();const Le=we(o.worldId);t.innerHTML=`
      <section class="screen result-screen">
        <div class="result-burst" aria-hidden="true">${l?"🎉":"🌱"}</div>
        <p class="eyebrow">第 ${o.id} 关 · ${$(o.title)}</p>
        <h1>${l?"闯关成功":"再试一次"}</h1>
        <div class="result-animal" aria-hidden="true">${Le?.animal??"🐼"}</div>
        <div class="result-stars" aria-label="获得${d}颗星">${"★".repeat(d)}${"☆".repeat(3-d)}</div>
        <p class="result-message">${l?"你认真地完成了这一段旅程！":"慢一点、看清拼音，就会越来越熟练。"}</p>
        ${Z?'<p class="chapter-unlock"><span aria-hidden="true">🐉</span><strong>新的篇章已开启：青龙云海</strong><small>下一关将获得青龙珠</small></p>':""}
        <div class="pet-result ${m?"pet-evolution":""}">
          <strong>${xe}</strong>
          ${E(b,"compact")}
        </div>
        <div class="result-data">
          <div><b>${n}%</b><span>正确率</span></div>
          <div><b>${o.tasks.length}</b><span>完成词语</span></div>
          <div><b>${f}秒</b><span>本次用时</span></div>
        </div>
        ${p?"":'<p class="save-warning">浏览器未能保存进度，本次仍可继续游玩。</p>'}
        <div class="result-actions">
          ${l&&o.id<R.length?'<button class="primary-button" data-action="next">下一关 <b>→</b></button>':""}
          <button class="secondary-button" data-action="replay">再玩一次</button>
          <button class="text-button" data-action="map">返回地图</button>
        </div>
      </section>
    `}function H(o){if(!i.sound)return;const n=window.AudioContext;if(n)try{const d=new n,l=d.createOscillator(),f=d.createGain();l.type=o?"sine":"triangle",l.frequency.value=o?660:220,f.gain.setValueAtTime(.045,d.currentTime),f.gain.exponentialRampToValueAtTime(.001,d.currentTime+.09),l.connect(f),f.connect(d.destination),l.start(),l.stop(d.currentTime+.1),l.addEventListener("ended",()=>{d.close()})}catch{}}function Y(o){const n=o.target.closest("button");if(!n||n.hasAttribute("disabled"))return;if(n.dataset.key){G(n.dataset.key);return}const d=n.dataset.chapter;if(d){if(d==="qinglong"&&!M())return;I=d,C();return}const l=Number(n.dataset.level);if(Number.isInteger(l)&&l>0){P(l);return}switch(n.dataset.action){case"start":case"map":C();break;case"home":j();break;case"replay":r&&P(r.id);break;case"next":r&&P(Math.min(R.length,r.id+1));break;case"sound":i=Fe(i,!i.sound),U(),r?T():j();break}}return t.addEventListener("click",Y),window.addEventListener("keydown",B),j(),{renderHome:j,renderMap:C,startLevel:P,destroy(){t.removeEventListener("click",Y),window.removeEventListener("keydown",B)}}}const ke=document.querySelector("#app");ke&&mt(ke);
