const catalog={ro5:{name:"AquaPure RO-5",price:890000},office:{name:"AquaPure Office",price:1250000},mini:{name:"AquaPure Mini",price:390000}};
const cart={};const fmt=n=>"₮ "+new Intl.NumberFormat("mn-MN").format(n);
const drawer=document.querySelector("#cart"),overlay=document.querySelector("#overlay");
function draw(){let count=0,total=0;const entries=Object.entries(cart);entries.forEach(([id,q])=>{count+=q;total+=catalog[id].price*q});document.querySelector("#count").textContent=count;document.querySelector("#items").innerHTML=entries.length?entries.map(([id,q])=>`<p><b>${catalog[id].name}</b><br>${fmt(catalog[id].price)} × ${q} <button data-id="${id}" class="minus">−</button> <button data-id="${id}" class="plus">+</button></p>`).join(""):"Таны сагс хоосон байна.";document.querySelector("#total").textContent=fmt(total);document.querySelectorAll(".plus,.minus").forEach(b=>b.onclick=()=>{cart[b.dataset.id]+=b.className==="plus"?1:-1;if(cart[b.dataset.id]<=0)delete cart[b.dataset.id];draw()})}
document.querySelectorAll(".add").forEach(b=>b.onclick=()=>{cart[b.dataset.id]=(cart[b.dataset.id]||0)+1;draw();document.querySelector("#cart").classList.add("open");overlay.classList.add("open")});
document.querySelector("#cartOpen").onclick=()=>{drawer.classList.add("open");overlay.classList.add("open")};function close(){drawer.classList.remove("open");overlay.classList.remove("open")}document.querySelector("#close").onclick=close;overlay.onclick=close;
document.querySelector("#checkout").onclick=()=>{close();document.querySelector("#contact").scrollIntoView({behavior:"smooth"});document.querySelector("#message").textContent="Захиалгын хүсэлтээ бөглөнө үү."};
document.querySelectorAll(".filters button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".filters button").forEach(x=>x.classList.remove("active"));b.classList.add("active");document.querySelectorAll(".products article").forEach(c=>c.hidden=b.dataset.filter!=="all"&&c.dataset.category!==b.dataset.filter)});
document.querySelector("#contactForm").onsubmit=e=>{e.preventDefault();if(!e.currentTarget.reportValidity())return;document.querySelector("#message").textContent="Баярлалаа! Таны хүсэлтийг хүлээн авлаа.";e.currentTarget.reset()};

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
