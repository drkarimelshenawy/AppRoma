"use strict";
const words={
 ar:{nav:"التنقل",skip:"انتقل إلى المحتوى",home:"اكتشف",apps:"التطبيقات",downloads:"التحميلات",updates:"التحديثات",support:"الدعم والمساعدة",privacy:"الخصوصية",search:"ابحث عن تطبيق...",searchBtn:"بحث",light:"الوضع النهاري",dark:"الوضع الليلي",hero:"حلول تقنية\nلحياتك اليومية",intro:"تطبيقاتنا في مكان واحد. اكتشف ما يناسبك وتابع الإصدارات الرسمية.",browse:"تصفّح التطبيقات",all:"الكل",auto:"السيارات والملاحة",finance:"المالية",productivity:"الإنتاجية",viewAll:"عرض الكل",details:"عرض التطبيق",download:"تحميل",downloadApp:"تحميل التطبيق",noLink:"لا يتوفر رابط مؤكد حاليًا",latest:"أحدث التحديثات",latestEmpty:"لا يتوفر إصدار مؤكد حاليًا.",latestHint:"جرّب تحديث الصفحة للتحقق من أحدث إصدار معتمد.",appsHint:"اكتشف جميع تطبيقات AppRoma حسب المجال.",sortDefault:"الترتيب الافتراضي",sortAZ:"الاسم (أ–ي)",sortNewest:"الأحدث إصدارًا",found:"النتائج",noResults:"لا توجد تطبيقات مطابقة.",tryAgain:"جرّب البحث باسم آخر أو تغيير التصنيف.",back:"العودة إلى التطبيقات",about:"عن التطبيق",features:"المميزات",info:"معلومات التطبيق",platform:"النظام",category:"التصنيف",version:"الإصدار",size:"الحجم",requirements:"متطلبات التشغيل",notListed:"غير معلن",releases:"الإصدارات والتحميل",releaseEmpty:"لا يتوفر إصدار مؤكد للتحميل حاليًا.",releaseHint:"جرّب تحديث الصفحة للتحقق من أحدث إصدار رسمي.",screenshots:"معاينات التطبيق",previewHint:"صور توضيحية ببيانات تجريبية. اضغط على أي صورة لتكبيرها.",previousPreview:"الصورة السابقة",nextPreview:"الصورة التالية",closePreview:"إغلاق المعاينة",openPreview:"فتح معاينة",previewCount:"معاينات",downloadHint:"اختر التطبيق والإصدار المتاح ومعمارية جهازك.",allArch:"جميع المعماريات",noArch:"لا توجد نسخ مطابقة للمعمارية المحددة.",noPublished:"تعذر تأكيد رابط تحميل رسمي حاليًا. جرّب تحديث الصفحة.",updateHint:"سجل الإصدارات المنشورة وتواريخها.",supportHint:"يمكنك مراجعة إصدارات التطبيقات والتحميل من المتجر.",supportNote:"لا يوجد بريد دعم موحّد مُعلن لـ AppRoma حاليًا.",privacyNote:"يعمل متجر AppRoma الحالي كموقع كتالوج ثابت دون تسجيل حساب.",privacyLocal:"يحتفظ المتصفح بتفضيلات اللغة والمظهر محليًا على جهازك. لا يرسل الموقع بحثك إلى خدمة خارجية.",privacyExternal:"روابط التحميلات الخارجية تخضع لسياسات الجهات التي تستضيفها.",architecture:"المعمارية",releaseDate:"تاريخ الإصدار",getVersions:"الإصدارات",android:"Android",unknownPage:"الصفحة غير موجودة",clear:"مسح البحث",downloadPage:"مركز التحميل",noVersion:"لم يُحدد إصدار منشور",source:"المصدر",published:"الإصدارات المنشورة"},
 en:{nav:"Navigation",skip:"Skip to content",home:"Discover",apps:"Apps",downloads:"Downloads",updates:"Updates",support:"Support",privacy:"Privacy",search:"Search apps...",searchBtn:"Search",light:"Light mode",dark:"Dark mode",hero:"Tech solutions\nfor everyday life.",intro:"Discover our apps in one place and stay up to date with official releases.",browse:"Explore apps",all:"All",auto:"Cars & navigation",finance:"Finance",productivity:"Productivity",viewAll:"View all",details:"View app",download:"Download",downloadApp:"Download app",noLink:"No verified download available",latest:"Latest updates",latestEmpty:"No verified release is available right now.",latestHint:"Refresh the page to check the latest official release.",appsHint:"Explore the AppRoma collection by category.",sortDefault:"Default order",sortAZ:"Name (A–Z)",sortNewest:"Latest release",found:"Results",noResults:"No matching apps.",tryAgain:"Try another search or category.",back:"Back to apps",about:"About the app",features:"Features",info:"App information",platform:"Platform",category:"Category",version:"Version",size:"Size",requirements:"Requirements",notListed:"Not announced",releases:"Releases & downloads",releaseEmpty:"No verified download is available right now.",releaseHint:"Refresh the page to check the latest official release.",screenshots:"App previews",previewHint:"Illustrative previews with sample data. Tap an image to enlarge it.",previousPreview:"Previous image",nextPreview:"Next image",closePreview:"Close preview",openPreview:"Open preview",previewCount:"previews",downloadHint:"Choose an app, available release and device architecture.",allArch:"All architectures",noArch:"No versions match this architecture.",noPublished:"An official download could not be verified. Refresh the page to try again.",updateHint:"Browse published versions and release dates.",supportHint:"Browse app releases and downloads from the store.",supportNote:"A central AppRoma support email has not been announced.",privacyNote:"AppRoma currently works as a static app catalog without account registration.",privacyLocal:"Language and appearance preferences are stored locally in your browser. The site does not send your search to an external service.",privacyExternal:"External download links are subject to the hosting provider’s own policies.",architecture:"Architecture",releaseDate:"Release date",getVersions:"Releases",android:"Android",unknownPage:"Page not found",clear:"Clear search",downloadPage:"Download center",noVersion:"No published version",source:"Source",published:"Published releases"}
};
const apps=window.APPROMA_APPS.filter(a=>a.visible!==false), byId=id=>document.getElementById(id);
const storage=(k,f)=>{try{return localStorage.getItem(k)||f}catch{return f}};
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let lang=storage("approma-lang","ar")==="en"?"en":"ar", theme=storage("approma-theme","dark")==="light"?"light":"dark";
let category="all",sort="default", query="", architecture="all";
const t=k=>words[lang][k]||k, local=x=>typeof x==="string"?x:x?.[lang]||x?.en||x?.ar||"";
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
const append=(e,...items)=>{e.append(...items.filter(Boolean));return e};
const btn=(txt,cls,action)=>{const b=h("button",cls,txt);b.type="button";b.onclick=action;return b};
const link=(txt,url,cls)=>{const a=h("a",cls,txt);a.href=url;return a};
function safeUrl(value){try{const u=new URL(value);return u.protocol==="https:"?u.href:null}catch{return null}}
function files(r){return (r.downloads||[]).filter(d=>safeUrl(d.url))}
function releases(a){const records=[...(a.releases||[])].filter(r=>files(r).length);if(a.id==="cash")return records.slice(0,1);return records.sort((a,b)=>(b.publishedAt||b.date||"").localeCompare(a.publishedAt||a.date||""))}
function allReleases(){return apps.flatMap(a=>releases(a).map(r=>({app:a,release:r}))).sort((a,b)=>(b.release.date||"").localeCompare(a.release.date||""))}
function appBy(id){return apps.find(a=>a.id===id)}
function path(){const [view="home",id=""]=location.hash.slice(1).split("/");return {view:view||"home",id}}
function visual(a){const box=h("span","app-visual "+a.id+(a.icon?"":" fallback"));box.setAttribute("aria-label",local(a.name));if(a.icon){const im=h("img");im.src=a.icon;im.alt=local(a.name);im.width=110;im.height=110;im.loading="lazy";im.onerror=()=>{box.replaceChildren(h("span","",a.monogram));box.classList.add("fallback")};box.append(im)}else{box.textContent=a.monogram}return box}
function applyPrefs(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";document.documentElement.dataset.theme=theme;
 byId("language").textContent=lang==="ar"?"EN":"عربي";byId("language").setAttribute("aria-label",lang==="ar"?"English":"العربية");
 byId("theme-icon").textContent=theme==="dark"?"☀":"☾";byId("theme").setAttribute("aria-label",t(theme==="dark"?"light":"dark"));
 byId("navigation").setAttribute("aria-label",t("nav"));byId("search").placeholder=t("search");byId("search").setAttribute("aria-label",t("search"));
 document.querySelectorAll("[data-i]").forEach(e=>e.textContent=t(e.dataset.i));document.querySelector('meta[name=theme-color]').content=theme==="dark"?"#0a101d":"#f5f7fb";
}
const navigation=[["home","⌂"],["apps","▦"],["downloads","↓"],["updates","⟳"]];
function nav(view){const n=byId("navigation");n.replaceChildren();for(const [key,glyph] of navigation){const active=key===view||(key==="apps"&&view==="app");const a=link("", "#"+key,"nav-item"+(active?" active":""));if(active)a.setAttribute("aria-current","page");const icon=h("span","nav-glyph",glyph);icon.setAttribute("aria-hidden","true");a.append(icon,h("span","nav-label",t(key)));n.append(a)}}
function heading(title,sub,extra){const top=h("div","page-top"),copy=h("div");copy.append(h("h1","page-title",title));if(sub)copy.append(h("p","",sub));return append(top,copy,extra)}
function sectionTitle(title,href){const row=h("div","section-head");return append(row,h("h2","",title),href?link(t("viewAll"),href,"section-link"):null)}
function empty(title,body,action){return append(h("div","empty"),h("h3","",title),body?h("p","",body):null,action||null)}
function chips(){const row=h("div","category-chips");row.setAttribute("role","group");row.setAttribute("aria-label",t("category"));for(const key of ["all",...new Set(apps.map(a=>a.category))]){const b=btn(t(key),"chip"+(category===key?" active":""),()=>{category=key;render()});b.setAttribute("aria-pressed",String(category===key));row.append(b)}return row}
function filtered(){const q=query.trim().toLowerCase();let list=apps.filter(a=>(category==="all"||a.category===category)&&(!q||[a.name.ar,a.name.en,a.desc.ar,a.desc.en,words.ar[a.category],words.en[a.category]].join(" ").toLowerCase().includes(q)));if(sort==="az")list.sort((a,b)=>local(a.name).localeCompare(local(b.name),lang));if(sort==="new")list.sort((a,b)=>(releases(b)[0]?.date||"").localeCompare(releases(a)[0]?.date||""));return list}
function downloadButton(a){
 const record=releases(a)[0], downloads=record?files(record):[];
 if(!downloads.length)return null;
 const dest=downloads.length===1?safeUrl(downloads[0].url):"#downloads/"+a.id;
 const button=link("",dest,"primary green-download"),icon=h("span","download-icon");icon.setAttribute("aria-hidden","true");
 button.append(icon,h("span","",t("downloadApp")));return button;
}
function appActions(a,cls){
 const actions=h("div",cls),secondary=h("div","secondary-actions");
 const download=downloadButton(a);if(download)actions.append(download);
 secondary.append(link(t("getVersions"),"#downloads/"+a.id,"outline"));
 actions.append(secondary);return actions;
}
function appCard(a){
 const details="#app/"+a.id, card=h("article","app-card"), cover=link("",details,"app-cover "+a.color);cover.setAttribute("aria-label",local(a.name));cover.append(visual(a));
 const body=h("div","app-body"), head=h("div","app-card-head"), title=h("h3","app-name");title.append(link(local(a.name),details));head.append(title,h("p","category",t(a.category)));
 const release=releases(a)[0], meta=append(h("div","card-meta"),h("span","platform",a.platforms.join(" · ")),h("span","","·"),h("span","release-status",release?"v"+release.version:t("noLink")));
 const actions=appActions(a,"card-actions");
 body.append(head,h("p","app-desc",local(a.desc)),meta,actions);card.append(cover,body);return card;
}
function cards(list){const grid=h("div","grid"+(list.length===1?" single-app":""));for(const a of list)grid.append(appCard(a));return grid}
function latestPanel(){const panel=h("div","latest-panel");const content=append(h("div"),h("h3","",t("latestEmpty")),h("p","",t("latestHint")));panel.append(content,link(t("getVersions"),"#updates","outline"));return panel}
function home(){
 const root=document.createDocumentFragment(); const hero=h("section","hero"),copy=h("div","hero-copy"),title=h("h1");const lines=t("hero").split("\n");title.append(h("span","hero-accent",lines[0]),document.createElement("br"),h("span","hero-second",lines[1]));copy.append(title,h("p","",t("intro")),link(t("browse"),"#apps","primary"));
 const art=h("div","hero-art"),crop=h("div","mark-crop"),image=h("img");image.src="assets/approma.webp";image.alt="AppRoma";image.width=420;image.height=420;crop.append(image);art.append(crop);hero.append(copy,art);root.append(hero,sectionTitle(t("apps"),"#apps"),chips(),cards(apps.filter(a=>category==="all"||a.category===category)),sectionTitle(t("latest"),"#updates"));
 const records=allReleases();if(records.length)root.append(releaseList(records.slice(0,3),false));else root.append(latestPanel());return root;
}
function selectOptions(options,value,action,label){const select=h("select","sort");select.setAttribute("aria-label",label);for(const [v,name] of options){const o=h("option","",name);o.value=v;select.append(o)}select.value=value;select.onchange=()=>action(select.value);return select}
function catalog(){const root=document.createDocumentFragment(),sorter=selectOptions([["default",t("sortDefault")],["az",t("sortAZ")],["new",t("sortNewest")]],sort,v=>{sort=v;render()},t("sortDefault"));root.append(heading(t("apps"),t("appsHint"),sorter),chips());const list=filtered();if(query)root.append(h("p","search-summary",t("found")+": "+list.length+" · "+query));root.append(list.length?cards(list):empty(t("noResults"),t("tryAgain"),btn(t("clear"),"outline",()=>{query="";category="all";byId("search").value="";render()})));return root}
function fact(name,value){return append(h("div"),h("dt","",name),h("dd","",value||t("notListed")))}
function releaseList(records,showDownloads=true){const list=h("div","release-list");for(const {app:a,release:r} of records){const row=h("article","release-row"),info=h("div","release-info");info.append(h("h3","",local(a.name)+" · v"+r.version),h("p","",[r.date,r.size,local(r.requirements)].filter(Boolean).join(" · ")));const notes=Array.isArray(r.notes)?r.notes:r.notes?.[lang];if(notes?.length){const ul=h("ul","features");notes.forEach(note=>ul.append(h("li","",note)));info.append(ul)}const actions=h("div","release-down");if(showDownloads){for(const d of files(r).filter(d=>architecture==="all"||d.arch===architecture||d.arch==="universal")){const text=[d.label||t("download"),d.arch,d.size].filter(Boolean).join(" · ");actions.append(link(text,safeUrl(d.url),"primary green-download"))}}else actions.append(link(t("getVersions"),"#downloads/"+a.id,"outline"));row.append(visual(a),info,actions);list.append(row)}return list}
let activePreview=null;
const previewAsset=src=>typeof src==="string"&&/^assets\/[a-z0-9/_-]+\.(?:webp|png|jpe?g)$/i.test(src);
function closeGalleryPreview(){if(activePreview?.open)activePreview.close();}
function openGalleryPreview(items,start,trigger){
 closeGalleryPreview();
 const modal=h("dialog","gallery-modal"),head=h("div","gallery-modal-head"),caption=h("h2","gallery-modal-caption"),count=h("span","gallery-modal-count");
 caption.id="gallery-modal-title";modal.setAttribute("aria-labelledby",caption.id);
 const close=btn("×","gallery-close",()=>modal.close());close.setAttribute("aria-label",t("closePreview"));
 const stage=h("div","gallery-modal-stage"),image=h("img","gallery-full-image"),controls=h("div","gallery-modal-controls");
 image.width=941;image.height=1672;image.decoding="async";stage.append(image);
 let index=start;
 const previous=btn(lang==="ar"?"›":"‹","gallery-arrow",()=>show(index-1)),next=btn(lang==="ar"?"‹":"›","gallery-arrow",()=>show(index+1));
 previous.setAttribute("aria-label",t("previousPreview"));next.setAttribute("aria-label",t("nextPreview"));count.setAttribute("aria-live","polite");
 head.append(caption,close);controls.append(previous,count,next);modal.append(head,stage,controls);
 function show(i){index=(i+items.length)%items.length;const item=items[index];image.src=item.src;image.alt=local(item.alt);caption.textContent=local(item.alt);count.textContent=(index+1)+" / "+items.length;}
 modal.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();const forward=e.key===(lang==="ar"?"ArrowLeft":"ArrowRight");show(index+(forward?1:-1));}});
 modal.addEventListener("click",e=>{if(e.target===modal)modal.close()});
 modal.addEventListener("close",()=>{modal.remove();if(activePreview===modal){activePreview=null;document.body.classList.remove("preview-open");if(trigger.isConnected)trigger.focus();else document.querySelectorAll(".gallery-card")[start]?.focus();}});
 document.body.append(modal);activePreview=modal;document.body.classList.add("preview-open");show(start);modal.showModal();close.focus();
}
function previewGallery(a){
 const items=(a.screenshots||[]).filter(s=>previewAsset(s.src)&&(!s.thumb||previewAsset(s.thumb)));if(!items.length)return null;
 const section=h("section","preview-section"),head=h("div","preview-head"),title=h("div"),tools=h("div","gallery-tools"),rail=h("div","gallery preview-rail");
 rail.setAttribute("aria-label",t("screenshots"));rail.tabIndex=0;
 title.append(h("h2","",t("screenshots")),h("small","preview-count",items.length+" "+t("previewCount")));
 function shift(direction){rail.scrollBy({left:(lang==="ar"?-1:1)*direction*Math.max(160,rail.clientWidth*.8),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})}
 const prev=btn(lang==="ar"?"›":"‹","gallery-arrow",()=>shift(-1)),next=btn(lang==="ar"?"‹":"›","gallery-arrow",()=>shift(1));
 prev.setAttribute("aria-label",t("previousPreview"));next.setAttribute("aria-label",t("nextPreview"));tools.append(prev,next);head.append(title,tools);
 items.forEach((item,i)=>{const tile=btn("","gallery-card",()=>openGalleryPreview(items,i,tile));tile.setAttribute("aria-label",t("openPreview")+": "+local(item.alt));const im=h("img","gallery-thumb");im.src=item.thumb||item.src;im.alt=local(item.alt);im.width=420;im.height=748;im.loading="lazy";im.decoding="async";tile.append(im,h("span","gallery-caption",local(item.alt)));rail.append(tile)});
 section.append(head,h("p","preview-hint",t("previewHint")),rail);return section;
}
function detail(a){
 const root=document.createDocumentFragment();root.append(link(t("back"),"#apps","detail-back"));
 const card=h("section","detail-hero"),cover=h("div","detail-cover "+a.color),summary=h("div","detail-summary"),title=h("div","detail-title"),actions=appActions(a,"detail-actions"),rel=releases(a)[0];title.append(h("h1","",local(a.name)),h("p","",t(a.category)+" · "+a.platforms.join(" · ")));summary.append(visual(a),title,actions);card.append(cover,summary);root.append(card);const previews=previewGallery(a);if(previews)root.append(previews);
 const cols=h("div","detail-layout"),overview=h("section","detail-panel"),features=h("ul","features"),facts=h("dl","facts");
 for(const f of a.features[lang]||[])features.append(h("li","",f));overview.append(h("h2","",t("about")),h("p","",local(a.desc)),h("h3","",t("features")),features);
 facts.append(fact(t("platform"),a.platforms.join(" · ")),fact(t("version"),rel?"v"+rel.version:null),fact(t("size"),rel?.size),fact(t("requirements"),local(rel?.requirements)));
 cols.append(overview,append(h("section","detail-panel"),h("h2","",t("info")),facts));root.append(cols);
 root.append(sectionTitle(t("releases")));const records=releases(a).map(r=>({app:a,release:r}));root.append(records.length?releaseList(records,true):empty(t("releaseEmpty"),t("releaseHint")));return root;
}
function downloadPage(id){
 const root=document.createDocumentFragment(),selected=appBy(id),all=selected?releases(selected).map(release=>({app:selected,release})):allReleases();root.append(heading(t("downloadPage"),t("downloadHint")));
 const chipsBox=h("div","category-chips");for(const a of [null,...apps]){const active=(a?.id||"")===(selected?.id||"");const c=link(a?local(a.name):t("all"),"#downloads"+(a?"/"+a.id:""),"chip"+(active?" active":""));if(active)c.setAttribute("aria-current","page");chipsBox.append(c)}root.append(chipsBox);
 const archs=[...new Set(all.flatMap(({release})=>files(release).map(d=>d.arch).filter(Boolean)))];if(archs.length){if(!archs.includes(architecture)&&architecture!=="all")architecture="all";root.append(selectOptions([["all",t("allArch")],...archs.map(x=>[x,x])],architecture,v=>{architecture=v;render()},t("architecture")))}
 if(all.length){const filtered=all.filter(({release})=>files(release).some(d=>architecture==="all"||d.arch==="universal"||d.arch===architecture));root.append(filtered.length?releaseList(filtered,true):empty(t("noArch"),null))}else{root.append(empty(t("releaseEmpty"),t("noPublished")));const rows=h("div","release-list");for(const a of selected?[selected]:apps){const row=h("article","release-row");row.append(visual(a),append(h("div","release-info"),h("h3","",local(a.name)),h("p","",t("noLink"))),link(t("details"),"#app/"+a.id,"outline"));rows.append(row)}root.append(rows)}return root;
}
function updates(){const root=document.createDocumentFragment(),records=allReleases();root.append(heading(t("updates"),t("updateHint")),records.length?releaseList(records,false):empty(t("latestEmpty"),t("latestHint")));return root}
function support(){return append(document.createDocumentFragment(),heading(t("support"),t("supportHint")),append(h("div","support-list"),link(t("apps"),"#apps",""),link(t("downloadPage"),"#downloads","")),h("p","notice",t("supportNote")))}
function privacy(){return append(h("section","privacy-text"),heading(t("privacy"),""),append(h("div","detail-panel"),h("p","",t("privacyNote")),h("p","notice",t("privacyLocal")),h("p","notice",t("privacyExternal"))))}
function render(){const {view,id}=path();nav(view);let result;switch(view){case"home":result=home();break;case"apps":result=catalog();break;case"app":result=appBy(id)?detail(appBy(id)):empty(t("unknownPage"),null,link(t("apps"),"#apps","primary"));break;case"downloads":result=downloadPage(id);break;case"updates":result=updates();break;case"support":result=support();break;case"privacy":result=privacy();break;default:result=empty(t("unknownPage"),null,link(t("apps"),"#apps","primary"))}byId("content").replaceChildren(result);document.title="AppRoma — "+(view==="app"&&appBy(id)?local(appBy(id).name):t(view));}
byId("skip-link").onclick=e=>{e.preventDefault();byId("content").focus();byId("content").scrollIntoView()};
byId("language").onclick=()=>{closeGalleryPreview();lang=lang==="ar"?"en":"ar";save("approma-lang",lang);applyPrefs();render()};
byId("theme").onclick=()=>{theme=theme==="dark"?"light":"dark";save("approma-theme",theme);applyPrefs()};
byId("search-form").onsubmit=e=>{e.preventDefault();query=byId("search").value;category="all";if(path().view==="apps")render();else location.hash="apps"};
byId("search").oninput=e=>{query=e.target.value;if(path().view==="apps"){category="all";render()}};
let previous=path().view;
window.addEventListener("hashchange",()=>{closeGalleryPreview();const now=path().view;if(now!=="apps"&&now!=="home"){query="";byId("search").value=""}if(now==="home"&&previous!=="home"){category="all";query="";byId("search").value=""}if(now!=="downloads")architecture="all";previous=now;render();window.scrollTo(0,0)});
applyPrefs();render();

// Resolve only the verified current stable version. Never flash an obsolete
// static APK while loading or on network/API failure.
(async()=>{
 const cash=appBy("cash");
 if(!cash||!window.AppRomaGitHubReleases)return;
 try{
  const records=await window.AppRomaGitHubReleases.refresh();
  cash.releases=records.slice(0,1);
  render();
 }catch{cash.releases=[];render();}
})();
