const catalog={ro5:{name:"AquaPure RO-5",price:890000},office:{name:"AquaPure Office",price:1250000},mini:{name:"AquaPure Mini",price:390000}};
const cart={};const fmt=n=>"₮ "+new Intl.NumberFormat("mn-MN").format(n);
const drawer=document.querySelector("#cart"),overlay=document.querySelector("#overlay");
function draw(){let count=0,total=0;const entries=Object.entries(cart);entries.forEach(([id,q])=>{count+=q;total+=catalog[id].price*q});document.querySelector("#count").textContent=count;document.querySelector("#items").innerHTML=entries.length?entries.map(([id,q])=>`<p><b>${catalog[id].name}</b><br>${fmt(catalog[id].price)} × ${q} <button data-id="${id}" class="minus">−</button> <button data-id="${id}" class="plus">+</button></p>`).join(""):"Таны сагс хоосон байна.";document.querySelector("#total").textContent=fmt(total);document.querySelectorAll(".plus,.minus").forEach(b=>b.onclick=()=>{cart[b.dataset.id]+=b.className==="plus"?1:-1;if(cart[b.dataset.id]<=0)delete cart[b.dataset.id];draw()})}
document.querySelectorAll(".add").forEach(b=>b.onclick=()=>{cart[b.dataset.id]=(cart[b.dataset.id]||0)+1;draw();document.querySelector("#cart").classList.add("open");overlay.classList.add("open")});
document.querySelector("#cartOpen").onclick=()=>{drawer.classList.add("open");overlay.classList.add("open")};function close(){drawer.classList.remove("open");overlay.classList.remove("open")}document.querySelector("#close").onclick=close;overlay.onclick=close;
document.querySelector("#checkout").onclick=()=>{close();if(!window.aquaSupabase){openAuth("login");return}window.aquaSupabase.auth.getSession().then(({data})=>{if(!data.session){openAuth("login");return}document.querySelector("#contact").scrollIntoView({behavior:"smooth"});document.querySelector("#message").textContent="Захиалгаа баталгаажуулахын тулд мэдээллээ бөглөнө үү."})};
document.querySelectorAll(".filters button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".filters button").forEach(x=>x.classList.remove("active"));b.classList.add("active");document.querySelectorAll(".products article").forEach(c=>c.hidden=b.dataset.filter!=="all"&&c.dataset.category!==b.dataset.filter)});
document.querySelector("#contactForm").onsubmit=async e=>{e.preventDefault();const form=e.currentTarget;if(!form.reportValidity())return;document.querySelector("#message").textContent="";if(!window.aquaSupabase){document.querySelector("#message").textContent="Бүртгэлийн систем тохируулагдаагүй байна. Админ Supabase тохиргоог хийнэ үү.";return}const {data:{session}}=await window.aquaSupabase.auth.getSession();if(!session){openAuth("login");document.querySelector("#message").textContent="Захиалга өгөхийн тулд эхлээд нэвтэрнэ үү.";return}const fd=new FormData(form);const orderItems=Object.entries(cart).map(([id,quantity])=>({id,name:catalog[id].name,unit_price:catalog[id].price,quantity}));if(!orderItems.length){document.querySelector("#message").textContent="Эхлээд сагсандаа бүтээгдэхүүн нэмнэ үү.";return}const total=orderItems.reduce((sum,item)=>sum+item.unit_price*item.quantity,0);const {error}=await window.aquaSupabase.from("orders").insert({user_id:session.user.id,customer_name:fd.get("name"),phone:fd.get("phone"),delivery_lat:fd.get("deliveryLat"),delivery_lng:fd.get("deliveryLng"),items:orderItems,total,status:"Шинэ"});if(error){document.querySelector("#message").textContent="Захиалга хадгалахад алдаа гарлаа: "+error.message;return}document.querySelector("#message").textContent="Таны захиалга амжилттай бүртгэгдлээ! Бид удахгүй холбогдоно.";Object.keys(cart).forEach(id=>delete cart[id]);draw();form.reset()};

// Theme preference: saved on this device
const themeToggle=document.querySelector("#themeToggle");
function applyTheme(mode){
  document.body.classList.toggle("dark",mode==="night");
  themeToggle.textContent=mode==="night"?"☀️ Day":"🌙 Night";
  themeToggle.setAttribute("aria-label",mode==="night"?"Өдрийн горимд шилжих":"Шөнийн горимд шилжих");
}
let savedTheme="day";
try{savedTheme=localStorage.getItem("aquapure-theme")||"day"}catch(e){}
applyTheme(savedTheme);
themeToggle.addEventListener("click",()=>{
  const next=document.body.classList.contains("dark")?"day":"night";
  applyTheme(next);
  try{localStorage.setItem("aquapure-theme",next)}catch(e){}
});

 
// Delivery location picker (Leaflet + OpenStreetMap; no Google Maps API key)
const deliveryMapElement=document.querySelector("#deliveryMap");
if(deliveryMapElement && window.L){
  const deliveryMap=L.map(deliveryMapElement).setView([47.9184,106.9177],12);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a>"}).addTo(deliveryMap);
  let deliveryMarker=null;
  const latInput=document.querySelector("#deliveryLat");
  const lngInput=document.querySelector("#deliveryLng");
  const locationStatus=document.querySelector("#locationStatus");
  deliveryMap.on("click",event=>{
    const {lat,lng}=event.latlng;
    if(deliveryMarker){deliveryMarker.setLatLng(event.latlng)}else{deliveryMarker=L.marker(event.latlng).addTo(deliveryMap)}
    latInput.value=lat.toFixed(6);
    lngInput.value=lng.toFixed(6);
    locationStatus.textContent="Сонгосон байршил: "+lat.toFixed(6)+", "+lng.toFixed(6);
  });
  // The contact form is a front-end demo; require a map pin before showing success.
  document.querySelector("#contactForm").addEventListener("submit",event=>{
    if(!latInput.value || !lngInput.value){
      event.preventDefault();
      event.stopImmediatePropagation();
      locationStatus.textContent="Хүргэлтийн байршлаа газрын зураг дээр дарж сонгоно уу.";
      deliveryMapElement.scrollIntoView({behavior:"smooth",block:"center"});
    }
  },true);
  document.querySelector("#contactForm").addEventListener("reset",()=>{
    if(deliveryMarker){deliveryMap.removeLayer(deliveryMarker);deliveryMarker=null}
    latInput.value="";lngInput.value="";
    locationStatus.textContent="Байршил сонгоогүй байна.";
  });
  document.querySelectorAll("a[href=\"#contact\"],#checkout").forEach(control=>control.addEventListener("click",()=>setTimeout(()=>deliveryMap.invalidateSize(),350)));
}

 
// Local FAQ chatbot: no API key, backend, or external AI service required.
const aiPanel=document.querySelector("#aiChatPanel");
const aiMessages=document.querySelector("#aiChatMessages");
const aiInput=document.querySelector("#aiChatInput");
function openAiChat(){aiPanel.classList.add("open");aiPanel.setAttribute("aria-hidden","false");setTimeout(()=>aiInput.focus(),100)}
function closeAiChat(){aiPanel.classList.remove("open");aiPanel.setAttribute("aria-hidden","true")}
document.querySelector("#aiChatLauncher").addEventListener("click",openAiChat);
document.querySelector("#openAiChat").addEventListener("click",openAiChat);
document.querySelector("#closeAiChat").addEventListener("click",closeAiChat);
function addAiMessage(text,type){const el=document.createElement("div");el.className="ai-message "+type;el.textContent=text;aiMessages.appendChild(el);aiMessages.scrollTop=aiMessages.scrollHeight}
function answerAquaQuestion(question){
 const q=question.toLowerCase();
 if(/үнэ|хямд|төсөв|мөнгө|390/.test(q)) return "Манай одоогийн бүтээгдэхүүнүүдээс AquaPure Mini хамгийн боломжийн үнэтэй бөгөөд ₮390,000. AquaPure RO-5 нь ₮890,000, AquaPure Office нь ₮1,250,000. Үнэ өөрчлөгдөж болох тул захиалахаас өмнө 85122828 дугаараар лавлаарай.";
 if(/оффис|ажил|байгууллага/.test(q)) return "Оффист халуун, хүйтэн ус түгээх зориулалттай AquaPure Office (₮1,250,000)-ийг санал болгож байна. Оффисын хүний тоо болон өдөрт хэрэглэх усны хэмжээг хэлбэл илүү тохирох сонголтыг зөвлөе.";
 if(/гэр|айл|өрх|гал тогоо/.test(q)) return "Гэр ахуйн хэрэглээнд AquaPure RO-5 (₮890,000) нь 5 шатлалт урвуу осмос системтэй сонголт. Хэрэв жижиг оврын төхөөрөмж хүсвэл AquaPure Mini (₮390,000)-г үзээрэй.";
 if(/шүүлтүүр|осмос|солих|үйлчилгээ|суурилуул/.test(q)) return "AquaPure RO-5 нь 5 шатлалт урвуу осмос систем гэж танилцуулагдсан. Шүүлтүүр солих давтамж, суурилуулалтын үнэ нь усны чанар болон ашиглалтаас хамаарч болох тул 85122828 дугаараар тодруулаарай.";
 if(/захиал|хүргэлт|байршил/.test(q)) return "Захиалга өгөхдөө холбоо барих формыг бөглөж, газрын зураг дээр хүргэлтийн байршлаа сонгоорой. Одоогоор сайт хүсэлтийг demo байдлаар харуулдаг; бодит захиалгын илгээлт холбогдоогүй байна.";
 if(/mini|жижиг|аялал|зөөврийн/.test(q)) return "Овор багатай сонголт хайж байвал AquaPure Mini (₮390,000)-г санал болгож байна. Төхөөрөмжийн яг хэмжээ болон техникийн үзүүлэлтийг 85122828 дугаараар лавлана уу.";
 return "Таны асуултыг ойлгоход жаахан дутуу байна. Та гэрт хэрэглэх үү, оффист хэрэглэх үү? Мөн ойролцоогоор төсвөө хэлбэл манай бүтээгдэхүүнүүдээс санал болгоё. Шууд зөвлөгөө авах утас: 85122828.";
}
function sendAiQuestion(value){
 const question=value.trim();if(!question)return;
 addAiMessage(question,"user");
 setTimeout(()=>addAiMessage(answerAquaQuestion(question),"bot"),180);
}
document.querySelector("#aiChatForm").addEventListener("submit",event=>{event.preventDefault();sendAiQuestion(aiInput.value);aiInput.value=""});
document.querySelectorAll(".ai-quick-questions button").forEach(button=>button.addEventListener("click",()=>sendAiQuestion(button.dataset.question)));


// ===== AquaPure customer accounts and order history (Supabase Auth + DB) =====
const authModal=document.querySelector("#authModal");
const authForm=document.querySelector("#authForm");
const authMessage=document.querySelector("#authMessage");
const accountButton=document.querySelector("#accountButton");
let authMode="login";
function openAuth(mode="login"){authMode=mode;authModal.classList.add("open");authModal.setAttribute("aria-hidden","false");document.querySelector("#accountPanel").hidden=true;authForm.hidden=false;document.querySelectorAll("[data-auth-tab]").forEach(b=>b.classList.toggle("active",b.dataset.authTab===mode));document.querySelector("#authTitle").textContent=mode==="login"?"Тавтай морил":"Шинэ бүртгэл үүсгэх";document.querySelector("#authSubmit").textContent=mode==="login"?"Нэвтрэх":"Бүртгүүлэх";document.querySelector("#authNameWrap").hidden=mode==="login";authForm.elements.name.required=mode==="signup";authForm.elements.password.autocomplete=mode==="login"?"current-password":"new-password";authMessage.textContent="";}
function closeAuth(){authModal.classList.remove("open");authModal.setAttribute("aria-hidden","true")}
document.querySelector("#authClose").addEventListener("click",closeAuth);
authModal.addEventListener("click",e=>{if(e.target===authModal)closeAuth()});
document.querySelectorAll("[data-auth-tab]").forEach(b=>b.addEventListener("click",()=>openAuth(b.dataset.authTab)));
accountButton.addEventListener("click",async()=>{if(!window.aquaSupabase){openAuth("login");authMessage.textContent="Supabase тохиргоо хийгдээгүй байна.";return}const {data:{session}}=await window.aquaSupabase.auth.getSession();if(session){await showAccount(session.user);authModal.classList.add("open");authModal.setAttribute("aria-hidden","false")}else openAuth("login")});
async function showAccount(user){authForm.hidden=true;document.querySelector("#accountPanel").hidden=false;document.querySelector("#accountEmail").textContent=user.email||"";document.querySelector("#authTitle").textContent="Миний бүртгэл";accountButton.textContent="Миний account";const orders=document.querySelector("#myOrders");orders.textContent="Захиалгуудыг ачаалж байна...";const {data,error}=await window.aquaSupabase.from("orders").select("id,created_at,items,total,status").eq("user_id",user.id).order("created_at",{ascending:false});if(error){orders.textContent="Захиалгыг уншихад алдаа гарлаа.";return}orders.innerHTML=data.length?data.map(o=>{const date=new Date(o.created_at).toLocaleDateString("mn-MN");const lines=(o.items||[]).map(i=>`${i.name} × ${i.quantity}`).join(", ");return `<article class="order-item"><b>${date} · ${o.status}</b><p>${lines}</p><strong>${fmt(o.total)}</strong></article>`}).join(""):"Захиалга одоогоор алга."}
authForm.addEventListener("submit",async e=>{e.preventDefault();if(!window.aquaSupabase){authMessage.textContent="Supabase project URL болон anon key-г тохируулах шаардлагатай.";return}const fd=new FormData(authForm);const email=String(fd.get("email")).trim();const password=String(fd.get("password"));authMessage.textContent="Түр хүлээнэ үү...";let result;if(authMode==="signup"){result=await window.aquaSupabase.auth.signUp({email,password,options:{data:{full_name:String(fd.get("name")).trim()}}})}else{result=await window.aquaSupabase.auth.signInWithPassword({email,password})}if(result.error){authMessage.textContent=result.error.message;return}if(authMode==="signup"&&!result.data.session){authMessage.textContent="Бүртгэл үүслээ. Имэйлээр ирсэн баталгаажуулах холбоосыг дарна уу.";return}if(result.data.user){authMessage.textContent="Амжилттай!";await showAccount(result.data.user);accountButton.textContent="Миний account"}});
document.querySelector("#signOutButton").addEventListener("click",async()=>{if(window.aquaSupabase)await window.aquaSupabase.auth.signOut();accountButton.textContent="Нэвтрэх";authForm.reset();openAuth("login")});
if(window.aquaSupabase){window.aquaSupabase.auth.onAuthStateChange((_event,session)=>{accountButton.textContent=session?"Миний account":"Нэвтрэх"})}
