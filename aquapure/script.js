const catalog={ro5:{name:"AquaPure RO-5",price:890000},office:{name:"AquaPure Office",price:1250000},mini:{name:"AquaPure Mini",price:390000}};
const CART_STORAGE_KEY="aquapure_saved_cart_v1";
const cart={};
try{const saved=JSON.parse(localStorage.getItem(CART_STORAGE_KEY)||"{}");if(saved&&typeof saved==="object"&&!Array.isArray(saved)){Object.entries(saved).forEach(([id,q])=>{if(Number.isInteger(q)&&q>0&&q<=99)cart[id]=q})}}catch(error){console.warn("Saved cart could not be read:",error)}
const saveCart=()=>{try{localStorage.setItem(CART_STORAGE_KEY,JSON.stringify(cart))}catch(error){console.warn("Cart could not be saved:",error)}};
const fmt=n=>"₮ "+new Intl.NumberFormat("mn-MN").format(n);
const drawer=document.querySelector("#cart"),overlay=document.querySelector("#overlay");
function draw(){let count=0,total=0;const entries=Object.entries(cart);entries.forEach(([id,q])=>{count+=q;if(catalog[id])total+=catalog[id].price*q});document.querySelector("#count").textContent=count;document.querySelector("#items").innerHTML=entries.length?entries.map(([id,q])=>catalog[id]?`<p><b>${catalog[id].name}</b><br>${fmt(catalog[id].price)} × ${q} <button data-id="${id}" class="minus">−</button> <button data-id="${id}" class="plus">+</button></p>`:`<p><b>Бараа ачаалж байна...</b> × ${q}</p>`).join(""):"Таны сагс хоосон байна.";document.querySelector("#total").textContent=fmt(total);document.querySelectorAll(".plus,.minus").forEach(b=>b.onclick=()=>{cart[b.dataset.id]+=b.className==="plus"?1:-1;if(cart[b.dataset.id]<=0)delete cart[b.dataset.id];saveCart();draw()})}
document.querySelectorAll(".add").forEach(b=>b.onclick=()=>{cart[b.dataset.id]=(cart[b.dataset.id]||0)+1;saveCart();draw();document.querySelector("#cart").classList.add("open");overlay.classList.add("open")});
document.querySelector("#cartOpen").onclick=()=>{drawer.classList.add("open");overlay.classList.add("open")};function close(){drawer.classList.remove("open");overlay.classList.remove("open")}document.querySelector("#close").onclick=close;overlay.onclick=close;
document.querySelector("#checkout").onclick=()=>{close();if(!window.aquaSupabase){openAuth("login");return}window.aquaSupabase.auth.getSession().then(({data})=>{if(!data.session){openAuth("login");return}document.querySelector("#contact").scrollIntoView({behavior:"smooth"});document.querySelector("#message").textContent="Захиалгаа баталгаажуулахын тулд мэдээллээ бөглөнө үү."})};
document.querySelectorAll(".filters button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".filters button").forEach(x=>x.classList.remove("active"));b.classList.add("active");document.querySelectorAll(".products article").forEach(c=>c.hidden=b.dataset.filter!=="all"&&c.dataset.category!==b.dataset.filter)});

// Products managed from the admin dashboard
async function loadProducts(){
  if(!window.aquaSupabase)return;
  const {data,error}=await window.aquaSupabase.from("products").select("id,name,description,price,category,image_url,stock,created_at,is_new,discount_percent,sales_count").order("created_at",{ascending:false});
  if(error){console.error("Products load error:",error.message);return}
  const {data:reviewRows,error:reviewError}=await window.aquaSupabase.from("product_reviews").select("id,product_id,user_id,rating,comment,created_at").order("created_at",{ascending:false});
  if(reviewError)console.warn("Product reviews load error:",reviewError.message);
  const reviewsByProduct={};
  (reviewRows||[]).forEach(review=>{(reviewsByProduct[review.product_id]??=[]).push(review)});
  const hero=document.querySelector("#heroProductVisual");
  if(hero&&data&&data.length){
    const latest=data[0];
    const float=hero.querySelector("#heroProductFloat");
    if(float){
      float.replaceChildren();
      const tag=document.createElement("span");tag.className="hero-product-tag";tag.textContent="ШИНЭ БАРАА";
      const details=document.createElement("span");details.className="hero-product-details";details.textContent=latest.name+" · "+fmt(Number(latest.price)||0);
      float.append(tag,details);
    }
    const oldHeroBadge=hero.querySelector(".hero-product-new-badge");
    if(oldHeroBadge)oldHeroBadge.remove();
    if(latest.is_new===true){
      const heroBadge=document.createElement("span");
      heroBadge.className="hero-product-new-badge";
      heroBadge.textContent="NEW";
      hero.append(heroBadge);
    }
    const oldImage=hero.querySelector(".hero-product-image");
    if(oldImage)oldImage.remove();
    if(latest.image_url){
      const image=document.createElement("img");
      image.className="hero-product-image";
      image.src=latest.image_url;
      image.alt=latest.name;
      image.onerror=()=>{image.remove()};
      hero.append(image);
      hero.classList.add("has-featured-product");
    }else{
      hero.classList.remove("has-featured-product");
    }
  }
  const grid=document.querySelector("#productGrid");
  const saleGrid=document.querySelector("#saleProductGrid");
  const saleSection=document.querySelector("#saleSection");
  [grid,saleGrid].forEach(target=>{if(target)target.replaceChildren()});
  const makeCard=product=>{
    const id="db_"+product.id;
    const originalPrice=Number(product.price)||0;
    const discount=Math.max(0,Math.min(90,Number(product.discount_percent)||0));
    const salePrice=Math.round(originalPrice*(100-discount)/100);
    catalog[id]={name:product.name,price:discount>0?salePrice:originalPrice};
    const card=document.createElement("article");card.dataset.dynamicProduct="true";card.dataset.category=product.category||"home";
    const art=document.createElement("div");art.className="product-art";
    if(product.image_url){const img=document.createElement("img");img.src=product.image_url;img.alt=product.name;img.loading="lazy";img.onerror=()=>{img.remove();art.textContent="💧"};art.append(img)}else{art.textContent="💧"}
    const label=document.createElement("label");label.textContent=product.category==="office"?"ОФФИС":product.category==="compact"?"ОВОР БАГАТАЙ":"ГЭР АХУЙ";
    if(product.is_new===true&&product.created_at){
      const ageDays=(Date.now()-new Date(product.created_at).getTime())/86400000;
      if(Number.isFinite(ageDays)&&ageDays>=0&&ageDays<=7){
        card.classList.add("is-new-product");
        const newBadge=document.createElement("span");newBadge.className="product-new-badge";newBadge.textContent="NEW";
        card.append(newBadge);
      }
    }
    const title=document.createElement("h3");title.textContent=product.name;
    const desc=document.createElement("p");desc.textContent=product.description||"";
    const price=document.createElement("strong");price.textContent=fmt(discount>0?salePrice:originalPrice);
    let oldPrice=null;
    if(discount>0){card.classList.add("sale-product-card");oldPrice=document.createElement("del");oldPrice.textContent=fmt(originalPrice);const badge=document.createElement("span");badge.className="sale-discount-badge";badge.textContent="-"+discount+"%";card.append(badge);price.classList.add("sale-price");}
    const stats=document.createElement("div");stats.className="product-social-stats";
    const reviews=reviewsByProduct[product.id]||[];
    const average=reviews.length?reviews.reduce((sum,item)=>sum+Number(item.rating||0),0)/reviews.length:0;
    const ratingLine=document.createElement("p");ratingLine.className="product-rating-summary";ratingLine.textContent=reviews.length?"★ "+average.toFixed(1)+" · "+reviews.length+" үнэлгээ":"☆ Одоогоор үнэлгээгүй";
    const salesLine=document.createElement("p");salesLine.className="product-sales-count";salesLine.textContent="Борлуулсан: "+(Number(product.sales_count)||0)+" ширхэг";
    stats.append(ratingLine,salesLine);
    const reviewList=document.createElement("div");reviewList.className="product-review-list";
    reviews.slice(0,3).forEach(review=>{const item=document.createElement("div");item.className="product-review-item";const head=document.createElement("strong");head.textContent="★".repeat(Number(review.rating)||0)+"☆".repeat(5-(Number(review.rating)||0))+" · Хэрэглэгч";const body=document.createElement("p");body.textContent=review.comment||"Үнэлгээ үлдээсэн.";const date=document.createElement("small");date.textContent=new Date(review.created_at).toLocaleDateString("mn-MN");item.append(head,body,date);reviewList.append(item)});
    const reviewToggle=document.createElement("button");reviewToggle.type="button";reviewToggle.className="product-review-toggle";reviewToggle.textContent="Үнэлгээ өгөх";
    const reviewForm=document.createElement("form");reviewForm.className="product-review-form";reviewForm.hidden=true;
    const ratingSelect=document.createElement("select");ratingSelect.name="rating";ratingSelect.setAttribute("aria-label","Үнэлгээ");[5,4,3,2,1].forEach(value=>{const option=document.createElement("option");option.value=String(value);option.textContent="★".repeat(value)+" ("+value+"/5)";ratingSelect.append(option)});
    const commentInput=document.createElement("textarea");commentInput.name="comment";commentInput.maxLength=500;commentInput.rows=2;commentInput.placeholder="Сэтгэгдлээ бичнэ үү (заавал биш)";
    const reviewSubmit=document.createElement("button");reviewSubmit.type="submit";reviewSubmit.textContent="Үнэлгээ илгээх";
    const reviewMessage=document.createElement("small");reviewMessage.className="product-review-message";
    reviewForm.append(ratingSelect,commentInput,reviewSubmit,reviewMessage);
    reviewToggle.addEventListener("click",async()=>{const {data:{session}}=await window.aquaSupabase.auth.getSession();if(!session){openAuth("login");return}reviewForm.hidden=!reviewForm.hidden});
    reviewForm.addEventListener("submit",async event=>{event.preventDefault();const {data:{session}}=await window.aquaSupabase.auth.getSession();if(!session){openAuth("login");return}reviewSubmit.disabled=true;reviewMessage.textContent="Илгээж байна...";const {error:saveError}=await window.aquaSupabase.from("product_reviews").upsert({product_id:product.id,user_id:session.user.id,rating:Number(ratingSelect.value),comment:commentInput.value.trim()},{onConflict:"product_id,user_id"});reviewSubmit.disabled=false;if(saveError){reviewMessage.textContent=saveError.message.includes("row-level security")?"Зөвхөн төлбөр баталгаажсан худалдан авагч үнэлгээ өгөх боломжтой.":"Үнэлгээ хадгалахад алдаа гарлаа: "+saveError.message;return}reviewMessage.textContent="Үнэлгээ амжилттай хадгалагдлаа!";await loadProducts()});
    const stock=document.createElement("p");stock.className="product-stock";
    if(product.stock===null||product.stock===undefined){stock.textContent="Үлдэгдэл: тодорхойгүй"}
    else if(Number(product.stock)===0){stock.textContent="Дууссан";stock.classList.add("out-of-stock")}
    else{stock.textContent="Үлдэгдэл: "+product.stock+" ширхэг";if(Number(product.stock)<=5)stock.classList.add("low-stock")}
    const add=document.createElement("button");add.className="add";add.dataset.id=id;
    const unavailable=product.stock!==null&&product.stock!==undefined&&Number(product.stock)<=0;
    add.textContent=unavailable?"Бараа дууссан":"Сагсанд нэмэх +";add.disabled=unavailable;
    add.addEventListener("click",()=>{cart[id]=(cart[id]||0)+1;draw();drawer.classList.add("open");overlay.classList.add("open")});
    card.append(art,label,title,desc,price,stats,reviewList,reviewToggle,reviewForm,stock,add);if(oldPrice)card.insertBefore(oldPrice,price);return card;
  };
  (data||[]).forEach(product=>{
    const card=makeCard(product);
    if(grid)grid.append(card);
    if(Number(product.discount_percent)>0&&saleGrid)saleGrid.append(makeCard(product));
  });
  if(saleSection)saleSection.hidden=!saleGrid||saleGrid.children.length===0;
  draw();
  const active=document.querySelector(".filters button.active")?.dataset.filter||"all";
  document.querySelectorAll("#productGrid article,#saleProductGrid article").forEach(card=>card.hidden=active!=="all"&&card.dataset.category!==active);
}
async function loadAdminProducts(){
  const list=document.querySelector("#adminProductList");if(!list||!window.aquaSupabase)return;
  list.textContent="Бараануудыг ачаалж байна...";
  const {data,error}=await window.aquaSupabase.from("products").select("id,name,price,category,stock,discount_percent").order("created_at",{ascending:false});
  if(error){list.textContent="Бараа уншихад алдаа: "+error.message;return}
  list.replaceChildren();
  if(!data.length){list.textContent="Одоогоор админаас нэмсэн бараа алга.";return}
  data.forEach(product=>{
    const row=document.createElement("div");row.className="admin-product-row";
    const info=document.createElement("span");info.textContent=product.name+" · "+fmt(Number(product.price)||0);
    const stockEditor=document.createElement("div");stockEditor.className="admin-stock-editor";
    const stockInput=document.createElement("input");stockInput.type="number";stockInput.min="0";stockInput.step="1";stockInput.placeholder="Тоо ширхэг";stockInput.value=product.stock??"";
    stockInput.setAttribute("aria-label",product.name+" үлдэгдэл");
    const saveStock=document.createElement("button");saveStock.type="button";saveStock.textContent="Үлдэгдэл хадгалах";
    saveStock.addEventListener("click",async()=>{
      if(stockInput.value.trim()===""||!Number.isInteger(Number(stockInput.value))||Number(stockInput.value)<0){alert("Үлдэгдлийг 0 буюу түүнээс их бүхэл тоогоор оруулна уу.");return}
      saveStock.disabled=true;saveStock.textContent="Хадгалж байна...";
      const {error:stockError}=await window.aquaSupabase.from("products").update({stock:Number(stockInput.value)}).eq("id",product.id);
      if(stockError){alert("Үлдэгдэл хадгалахад алдаа: "+stockError.message);saveStock.disabled=false;saveStock.textContent="Үлдэгдэл хадгалах";return}
      await loadProducts();await loadAdminProducts();
    });
    stockEditor.append(stockInput,saveStock);
    const discountEditor=document.createElement("div");discountEditor.className="admin-stock-editor admin-sale-editor";
    const saleLabel=document.createElement("label");saleLabel.className="admin-sale-label";saleLabel.textContent="SALE хямдрал (%)";
    const discountInput=document.createElement("input");discountInput.type="number";discountInput.min="0";discountInput.max="90";discountInput.step="1";discountInput.value=product.discount_percent??0;discountInput.setAttribute("aria-label",product.name+" SALE хямдралын хувь");
    const saleStatus=document.createElement("span");saleStatus.className="admin-sale-status";saleStatus.textContent=Number(product.discount_percent)>0?"SALE идэвхтэй · -"+product.discount_percent+"%":"SALE идэвхгүй";
    saleStatus.classList.toggle("active",Number(product.discount_percent)>0);
    const saveDiscount=document.createElement("button");saveDiscount.type="button";saveDiscount.className="admin-sale-action";saveDiscount.textContent=Number(product.discount_percent)>0?"SALE шинэчлэх":"SALE зарлах";
    saveDiscount.addEventListener("click",async()=>{
      const value=Number(discountInput.value);
      if(!Number.isInteger(value)||value<0||value>90){alert("SALE хямдралын хувийг 0–90 хооронд бүхэл тоогоор оруулна уу.");return}
      saveDiscount.disabled=true;saveDiscount.textContent="Хадгалж байна...";
      const {error:discountError}=await window.aquaSupabase.from("products").update({discount_percent:value}).eq("id",product.id);
      if(discountError){alert("SALE тохируулахад алдаа: "+discountError.message);saveDiscount.disabled=false;saveDiscount.textContent=Number(product.discount_percent)>0?"SALE шинэчлэх":"SALE зарлах";return}
      await loadProducts();await loadAdminProducts();
    });
    discountEditor.append(saleLabel,discountInput,saleStatus,saveDiscount);
    const remove=document.createElement("button");remove.type="button";remove.textContent="Устгах";remove.addEventListener("click",async()=>{
      if(!confirm(product.name+" барааг устгах уу?"))return;
      const {error:deleteError}=await window.aquaSupabase.from("products").delete().eq("id",product.id);
      if(deleteError){alert("Устгахад алдаа: "+deleteError.message);return}
      await loadProducts();await loadAdminProducts();
    });
    row.append(info,stockEditor,discountEditor,remove);list.append(row);
  });
}
const adminProductForm=document.querySelector("#adminProductForm");
if(adminProductForm)adminProductForm.addEventListener("submit",async event=>{
  event.preventDefault();
  const submit=adminProductForm.querySelector("button[type=submit]"),message=document.querySelector("#adminProductMessage");
  if(!window.aquaSupabase){message.textContent="Supabase холболт олдсонгүй.";return}
  const {data:{session}}=await window.aquaSupabase.auth.getSession();
  if(!session){message.textContent="Эхлээд админ эрхээр нэвтэрнэ үү.";return}
  const fd=new FormData(adminProductForm);
  const imageFile=fd.get("product_image");
  const stockValue=String(fd.get("stock")??"").trim();
  const payload={name:String(fd.get("name")).trim(),description:String(fd.get("description")).trim(),price:Number(fd.get("price")),category:String(fd.get("category")),image_url:"",stock:stockValue===""?null:Number(stockValue),is_new:true,discount_percent:Number(fd.get("discount_percent")||0)};
  if(!payload.name||!Number.isFinite(payload.price)||payload.price<0|| (payload.stock!==null&&(!Number.isInteger(payload.stock)||payload.stock<0))||!Number.isInteger(payload.discount_percent)||payload.discount_percent<0||payload.discount_percent>90){message.textContent="Барааны нэр, үнэ болон үлдэгдлийг зөв оруулна уу.";return}
  if(imageFile&&imageFile.size>5*1024*1024){message.textContent="Зургийн хэмжээ 5 MB-аас бага байх ёстой.";return}
  submit.disabled=true;
  if(imageFile&&imageFile.size){
    message.textContent="Зургийг байршуулж байна...";
    const ext=(imageFile.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"");
    const imagePath=Date.now()+"-"+crypto.randomUUID()+"."+ext;
    const {error:uploadError}=await window.aquaSupabase.storage.from("product-images").upload(imagePath,imageFile,{cacheControl:"3600",upsert:false,contentType:imageFile.type});
    if(uploadError){submit.disabled=false;message.textContent="Зураг байршуулахад алдаа гарлаа: "+uploadError.message;return}
    payload.image_url=window.aquaSupabase.storage.from("product-images").getPublicUrl(imagePath).data.publicUrl;
  }
  message.textContent="Бараа хадгалж байна...";
  const {error}=await window.aquaSupabase.from("products").insert(payload);
  submit.disabled=false;
  if(error){message.textContent="Хадгалахад алдаа гарлаа: "+error.message;return}
  message.textContent="Шинэ бараа амжилттай нэмэгдлээ!";
  adminProductForm.reset();await loadProducts();await loadAdminProducts();
});

document.querySelector("#contactForm").onsubmit=async e=>{e.preventDefault();const form=e.currentTarget;if(!form.reportValidity())return;document.querySelector("#message").textContent="";if(!window.aquaSupabase){document.querySelector("#message").textContent="Бүртгэлийн систем тохируулагдаагүй байна. Админ Supabase тохиргоог хийнэ үү.";return}const {data:{session}}=await window.aquaSupabase.auth.getSession();if(!session){openAuth("login");document.querySelector("#message").textContent="Захиалга өгөхийн тулд эхлээд нэвтэрнэ үү.";return}const fd=new FormData(form);const orderItems=Object.entries(cart).map(([id,quantity])=>({id,name:catalog[id].name,unit_price:catalog[id].price,quantity}));if(!orderItems.length){document.querySelector("#message").textContent="Эхлээд сагсандаа бүтээгдэхүүн нэмнэ үү.";return}const total=orderItems.reduce((sum,item)=>sum+item.unit_price*item.quantity,0);const {data:createdOrder,error}=await window.aquaSupabase.from("orders").insert({user_id:session.user.id,customer_name:fd.get("name"),phone:fd.get("phone"),delivery_address:fd.get("delivery_address").trim(),delivery_lat:fd.get("deliveryLat")||null,delivery_lng:fd.get("deliveryLng")||null,items:orderItems,total,status:"Төлбөр хүлээгдэж байна"}).select("id").single();if(error){document.querySelector("#message").textContent="Захиалга хадгалахад алдаа гарлаа: "+error.message;return}const message=document.querySelector("#message");message.innerHTML="";const success=document.createElement("strong");success.textContent="Таны захиалга бүртгэгдлээ!";const details=document.createElement("div");details.className="bank-payment-instructions";const amount=document.createElement("p");amount.textContent="Төлөх дүн: "+fmt(total);const reference=document.createElement("p");reference.textContent="Захиалгын дугаар: AquaPure #"+createdOrder.id;details.append(amount,reference);if(fd.get("payment_method")==="qpay_demo"){const demo=document.createElement("div");demo.className="qpay-demo-panel";demo.innerHTML="<strong>QPay · DEMO</strong><div class=\"qpay-demo-code\" aria-hidden=\"true\"></div><p>Энэ бол туршилтын QR дүрслэл. Бодит төлбөр хийгдэхгүй, банкны апп-аар уншуулах боломжгүй.</p><small>QPay мерчант API холбогдоогүй тул захиалга төлбөр хүлээгдэж байна гэсэн төлөвтэй үлдэнэ.</small>";details.append(demo)}else{const bank=document.createElement("div");bank.innerHTML="<h4>🏦 M банкны дансаар төлөх</h4><p>Данс эзэмшигч: <b>ENKH-ERDENE SHINEBAYR</b></p><p>Дансны дугаар: <b>290039008000909894</b></p>";const note=document.createElement("small");note.textContent="Шилжүүлэг хийсний дараа админ төлбөрийг шалгаж баталгаажуулна.";const copy=document.createElement("button");copy.type="button";copy.textContent="Дансны дугаар хуулах";copy.addEventListener("click",()=>{navigator.clipboard?.writeText("290039008000909894").then(()=>{copy.textContent="Хуулагдлаа ✓"}).catch(()=>{copy.textContent="Данс: 290039008000909894"})});details.append(bank,note,copy)}message.append(success,details);Object.keys(cart).forEach(id=>delete cart[id]);saveCart();draw();form.reset()};

// Theme preference
const themeToggle=document.querySelector("#themeToggle");
function applyTheme(mode){document.body.classList.toggle("dark",mode==="night");themeToggle.textContent=mode==="night"?"☀️ Day":"🌙 Night";themeToggle.setAttribute("aria-label",mode==="night"?"Өдрийн горимд шилжих":"Шөнийн горимд шилжих")}
let savedTheme="day";try{savedTheme=localStorage.getItem("aquapure-theme")||"day"}catch(e){}applyTheme(savedTheme);
themeToggle.addEventListener("click",()=>{const next=document.body.classList.contains("dark")?"day":"night";applyTheme(next);try{localStorage.setItem("aquapure-theme",next)}catch(e){}});

// Delivery location picker
const deliveryMapElement=document.querySelector("#deliveryMap");
if(deliveryMapElement&&window.L){const deliveryMap=L.map(deliveryMapElement).setView([47.9184,106.9177],12);L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a>"}).addTo(deliveryMap);let deliveryMarker=null;const latInput=document.querySelector("#deliveryLat"),lngInput=document.querySelector("#deliveryLng"),locationStatus=document.querySelector("#locationStatus");deliveryMap.on("click",event=>{const {lat,lng}=event.latlng;if(deliveryMarker){deliveryMarker.setLatLng(event.latlng)}else{deliveryMarker=L.marker(event.latlng).addTo(deliveryMap)}latInput.value=lat.toFixed(6);lngInput.value=lng.toFixed(6);locationStatus.textContent="Сонгосон байршил: "+lat.toFixed(6)+", "+lng.toFixed(6)});document.querySelector("#contactForm").addEventListener("submit",event=>{const addressInput=document.querySelector("#deliveryAddress");if(!addressInput.value.trim()){event.preventDefault();event.stopImmediatePropagation();locationStatus.textContent="Хүргэлтийн хаягаа бичнэ үү.";addressInput.focus();addressInput.scrollIntoView({behavior:"smooth",block:"center"})}},true);document.querySelector("#contactForm").addEventListener("reset",()=>{if(deliveryMarker){deliveryMap.removeLayer(deliveryMarker);deliveryMarker=null}latInput.value="";lngInput.value="";locationStatus.textContent="Байршил сонгоогүй байна."});document.querySelectorAll('a[href="#contact"],#checkout').forEach(control=>control.addEventListener("click",()=>setTimeout(()=>deliveryMap.invalidateSize(),350)))}

// Local FAQ chatbot
const aiPanel=document.querySelector("#aiChatPanel"),aiMessages=document.querySelector("#aiChatMessages"),aiInput=document.querySelector("#aiChatInput");
function openAiChat(){aiPanel.classList.add("open");aiPanel.setAttribute("aria-hidden","false");setTimeout(()=>aiInput.focus(),100)}
function closeAiChat(){aiPanel.classList.remove("open");aiPanel.setAttribute("aria-hidden","true")}
document.querySelector("#aiChatLauncher").addEventListener("click",openAiChat);document.querySelector("#openAiChat").addEventListener("click",openAiChat);document.querySelector("#closeAiChat").addEventListener("click",closeAiChat);
function addAiMessage(text,type){const el=document.createElement("div");el.className="ai-message "+type;el.textContent=text;aiMessages.appendChild(el);aiMessages.scrollTop=aiMessages.scrollHeight}
function answerAquaQuestion(question){const q=question.toLowerCase();if(/үнэ|хямд|төсөв|мөнгө|390/.test(q))return "Манай одоогийн бүтээгдэхүүнүүдээс AquaPure Mini хамгийн боломжийн үнэтэй бөгөөд ₮390,000. AquaPure RO-5 нь ₮890,000, AquaPure Office нь ₮1,250,000. Үнэ өөрчлөгдөж болох тул захиалахаас өмнө 85122828 дугаараар лавлаарай.";if(/оффис|ажил|байгууллага/.test(q))return "Оффист халуун, хүйтэн ус түгээх зориулалттай AquaPure Office (₮1,250,000)-ийг санал болгож байна. Оффисын хүний тоо болон өдөрт хэрэглэх усны хэмжээг хэлбэл илүү тохирох сонголтыг зөвлөе.";if(/гэр|айл|өрх|гал тогоо/.test(q))return "Гэр ахуйн хэрэглээнд AquaPure RO-5 (₮890,000) нь 5 шатлалт урвуу осмос системтэй сонголт. Хэрэв жижиг оврын төхөөрөмж хүсвэл AquaPure Mini (₮390,000)-г үзээрэй.";if(/шүүлтүүр|осмос|солих|үйлчилгээ|суурилуул/.test(q))return "AquaPure RO-5 нь 5 шатлалт урвуу осмос систем гэж танилцуулагдсан. Шүүлтүүр солих давтамж, суурилуулалтын үнэ нь усны чанар болон ашиглалтаас хамаарч болох тул 85122828 дугаараар тодруулаарай.";if(/захиал|хүргэлт|байршил/.test(q))return "Захиалга өгөхдөө холбоо барих формыг бөглөж, газрын зураг дээр хүргэлтийн байршлаа сонгоорой. Одоо захиалга бүртгүүлэхийн тулд хэрэглэгчээр нэвтрэх шаардлагатай.";if(/mini|жижиг|аялал|зөөврийн/.test(q))return "Овор багатай сонголт хайж байвал AquaPure Mini (₮390,000)-г санал болгож байна. Төхөөрөмжийн яг хэмжээ болон техникийн үзүүлэлтийг 85122828 дугаараар лавлана уу.";return "Таны асуултыг ойлгоход жаахан дутуу байна. Та гэрт хэрэглэх үү, оффист хэрэглэх үү? Мөн ойролцоогоор төсвөө хэлбэл манай бүтээгдэхүүнүүдээс санал болгоё. Шууд зөвлөгөө авах утас: 85122828."}
function sendAiQuestion(value){const question=value.trim();if(!question)return;addAiMessage(question,"user");setTimeout(()=>addAiMessage(answerAquaQuestion(question),"bot"),180)}
document.querySelector("#aiChatForm").addEventListener("submit",event=>{event.preventDefault();sendAiQuestion(aiInput.value);aiInput.value=""});document.querySelectorAll(".ai-quick-questions button").forEach(button=>button.addEventListener("click",()=>sendAiQuestion(button.dataset.question)));

// Customer accounts, password recovery and order history
const authModal=document.querySelector("#authModal"),authForm=document.querySelector("#authForm"),authMessage=document.querySelector("#authMessage"),accountButton=document.querySelector("#accountButton"),forgotPassword=document.querySelector("#forgotPassword");
let authMode="login";
function openAuth(mode="login"){
  authMode=mode;authModal.classList.add("open");authModal.setAttribute("aria-hidden","false");
  document.querySelector("#accountPanel").hidden=true;authForm.hidden=false;
  document.querySelectorAll("[data-auth-tab]").forEach(b=>b.hidden=mode==="reset");
  document.querySelectorAll("[data-auth-tab]").forEach(b=>b.classList.toggle("active",b.dataset.authTab===mode));
  document.querySelector("#authTitle").textContent=mode==="login"?"Тавтай морил":mode==="signup"?"Шинэ бүртгэл үүсгэх":"Шинэ нууц үг тохируулах";
  document.querySelector("#authSubmit").textContent=mode==="login"?"Нэвтрэх":mode==="signup"?"Бүртгүүлэх":"Нууц үг хадгалах";
  document.querySelector("#authNameWrap").hidden=mode!=="signup";
  authForm.elements.name.required=mode==="signup";
  authForm.elements.email.required=mode!=="reset";
  authForm.elements.email.readOnly=mode==="reset";
  authForm.elements.password.autocomplete=mode==="login"?"current-password":"new-password";
  forgotPassword.hidden=mode!=="login";
  authMessage.textContent="";
}
function closeAuth(){authModal.classList.remove("open");authModal.setAttribute("aria-hidden","true")}
document.querySelector("#authClose").addEventListener("click",closeAuth);
authModal.addEventListener("click",e=>{if(e.target===authModal)closeAuth()});
document.querySelectorAll("[data-auth-tab]").forEach(b=>b.addEventListener("click",()=>openAuth(b.dataset.authTab)));
accountButton.addEventListener("click",async()=>{
  if(accountButton.dataset.busy==="true")return;
  accountButton.dataset.busy="true";
  accountButton.disabled=true;
  try{
    if(!window.aquaSupabase){openAuth("login");authMessage.textContent="Supabase тохиргоо хийгдээгүй байна.";return}
    authModal.classList.add("open");
    authModal.setAttribute("aria-hidden","false");
    authForm.hidden=true;
    document.querySelector("#accountPanel").hidden=false;
    document.querySelector("#authTitle").textContent="Миний бүртгэл";
    document.querySelector("#accountEmail").textContent="Ачаалж байна...";
    document.querySelector("#myOrders").textContent="Захиалгуудыг ачаалж байна...";
    const {data,error}=await window.aquaSupabase.auth.getSession();
    if(error)throw error;
    if(data.session){await showAccount(data.session.user)}
    else{openAuth("login")}
  }catch(error){
    openAuth("login");
    authMessage.textContent="Бүртгэлийн мэдээлэл авахад алдаа гарлаа: "+(error.message||"Тодорхойгүй алдаа");
  }finally{
    accountButton.disabled=false;
    delete accountButton.dataset.busy;
  }
});
async function showAccount(user){
  authForm.hidden=true;document.querySelector("#accountPanel").hidden=false;
  document.querySelector("#accountEmail").textContent=user.email||"";
  document.querySelector("#authTitle").textContent="Миний бүртгэл";
  accountButton.textContent="Миний account";
  const {data:adminRecord,error:adminCheckError}=await window.aquaSupabase.from("admin_users").select("user_id").eq("user_id",user.id).maybeSingle();
  if(!adminCheckError&&adminRecord){
    closeAuth();
    document.querySelector("#adminDashboard").hidden=false;
    document.querySelector("#adminWelcome").textContent=(user.email||"Админ")+" · Нийт хэрэглэгчийн захиалгууд";
    document.querySelector("#adminDashboard").scrollIntoView({behavior:"smooth",block:"start"});
    await loadAdminOrders();
    await loadAdminProducts();
    return;
  }
  document.querySelector("#adminDashboard").hidden=true;
  const orders=document.querySelector("#myOrders");orders.textContent="Захиалгуудыг ачаалж байна...";
  const {data,error}=await window.aquaSupabase.from("orders").select("id,created_at,items,total,status,customer_hidden").eq("user_id",user.id).eq("customer_hidden",false).order("created_at",{ascending:false});
  if(error){orders.textContent="Захиалгыг уншихад алдаа гарлаа: "+error.message}
  else if(!data.length){orders.textContent="Захиалга одоогоор алга."}
  else{
    const paidOrdersForReminder=data.filter(order=>order.status==="Төлөгдсөн");
    const reminderSection=document.querySelector("#filterReminderSection");
    if(reminderSection){
      const latestPaid=paidOrdersForReminder[0];
      if(latestPaid){
        const cycleDays=30;
        const startDate=new Date(latestPaid.created_at);
        const dueDate=new Date(startDate.getTime()+cycleDays*24*60*60*1000);
        const daysLeft=Math.ceil((dueDate.getTime()-Date.now())/(24*60*60*1000));
        const remaining=Math.max(0,Math.min(cycleDays,daysLeft));
        const daysText=document.querySelector("#filterDaysLeft");
        const message=document.querySelector("#filterReminderText");
        const bar=document.querySelector("#filterProgressBar");
        if(daysLeft>0){
          message.textContent="Шүүлтүүрээ солих хугацаа хүртэл "+remaining+" хоног үлдлээ. Манайхаар шүүлтүүрээ солиулбал 10%-ийн хөнгөлөлт эдэлнэ.";
          daysText.textContent=remaining+" хоног";
        }else{
          message.textContent="Шүүлтүүр солих хугацаа болсон байна. Манайхаар солиулбал 10%-ийн хөнгөлөлт эдэлнэ.";
          daysText.textContent="Хугацаа болсон";
        }
        if(bar)bar.style.width=((cycleDays-remaining)/cycleDays*100)+"%";
        reminderSection.hidden=false;
        reminderSection.classList.toggle("is-due",daysLeft<=0);
      }else{
        reminderSection.hidden=true;
      }
    }
    const paidSection=document.querySelector("#paidOrdersSection"),paidList=document.querySelector("#paidOrdersList");
    const paidOrders=data.filter(order=>order.status==="Төлөгдсөн");
    if(paidSection&&paidList){
      paidSection.hidden=paidOrders.length===0;paidList.replaceChildren();
      paidOrders.forEach(order=>{
      const card=document.createElement("article");card.className="order-item paid-order-card";
      const title=document.createElement("b");title.textContent="Захиалга #"+order.id;card.append(title);
      const date=document.createElement("p");date.textContent=new Date(order.created_at).toLocaleString("mn-MN");card.append(date);
      const products=document.createElement("p");products.textContent=(order.items||[]).map(item=>(item.name||"Бүтээгдэхүүн")+" × "+item.quantity).join(", ");card.append(products);
      const total=document.createElement("strong");total.textContent="Төлсөн: "+fmt(order.total);card.append(total);
      const status=document.createElement("p");status.className="customer-order-status";status.textContent="✓ Төлбөр баталгаажсан";card.append(status);
        paidList.append(card);
      });
    }
    orders.replaceChildren();
    data.forEach(o=>{
      const card=document.createElement("article");card.className="order-item customer-order-card";
      const header=document.createElement("div");header.className="customer-order-card-head";
      const heading=document.createElement("b");heading.textContent="Захиалга #"+o.id+" · "+new Date(o.created_at).toLocaleString("mn-MN");header.append(heading);
      if(String(o.status||"").trim().replace(/\s+/g," ")==="Цуцалсан"){
        const hide=document.createElement("button");hide.type="button";hide.className="customer-hide-order";hide.textContent="×";hide.title="Энэ захиалгыг жагсаалтаас арилгах";hide.setAttribute("aria-label","Цуцалсан захиалгыг жагсаалтаас арилгах");
        hide.addEventListener("click",async()=>{
          if(!window.confirm("Цуцалсан захиалгыг таны жагсаалтаас арилгах уу?"))return;
          hide.disabled=true;
          const {data:hiddenOrder,error:hideError}=await window.aquaSupabase.from("orders").update({customer_hidden:true}).eq("id",o.id).eq("user_id",user.id).eq("status","Цуцалсан").select("id").maybeSingle();
          if(hideError){alert("Жагсаалтаас арилгахад алдаа гарлаа: "+hideError.message);hide.disabled=false;return}
          if(!hiddenOrder){alert("Захиалгыг нуух эрх олдсонгүй. Дахин нэвтэрч оролдоно уу.");hide.disabled=false;return}
          card.remove();
        });
        header.append(hide);
      }
      card.append(header);
      const status=document.createElement("p");status.className="customer-order-status";status.textContent="Төлөв: "+(o.status||"Шинэ");card.append(status);
      const products=document.createElement("div");products.className="customer-order-products";
      (o.items||[]).forEach(item=>{
        const row=document.createElement("div");row.className="customer-order-product";
        const name=document.createElement("span");name.textContent=(item.name||"Бүтээгдэхүүн")+" × "+item.quantity;
        const price=document.createElement("strong");price.textContent=fmt((Number(item.unit_price)||0)*(Number(item.quantity)||0));
        row.append(name,price);products.append(row);
      });
      card.append(products);
      const total=document.createElement("strong");total.className="customer-order-total";total.textContent="Нийт төлсөн/төлөх дүн: "+fmt(o.total);card.append(total);
      const normalizedStatus=String(o.status||"").trim().replace(/\\s+/g," ");
      if(["Шинэ","Төлбөр хүлээгдэж байна"].includes(normalizedStatus)){
        const cancel=document.createElement("button");cancel.type="button";cancel.className="customer-cancel-order";cancel.textContent="Захиалга цуцлах";
        cancel.addEventListener("click",async()=>{
          if(!window.confirm("Энэ захиалгыг цуцлахдаа итгэлтэй байна уу?"))return;
          cancel.disabled=true;cancel.textContent="Цуцалж байна...";
          const {error:cancelError}=await window.aquaSupabase.from("orders").update({status:"Цуцалсан"}).eq("id",o.id).eq("user_id",user.id).in("status",["Шинэ","Төлбөр хүлээгдэж байна"]);
          if(cancelError){alert("Захиалга цуцлахад алдаа гарлаа: "+cancelError.message);cancel.disabled=false;cancel.textContent="Захиалга цуцлах";return}
          await showAccount(user);
        });
        card.append(cancel);
      }
      orders.append(card);
    });
  }
}
async function setAdminOrderStatus(orderId,status){
  const action=status==="Цуцалсан"?"цуцлах":"шинэчлэх";
  if(status==="Цуцалсан"&&!window.confirm("#"+orderId+" захиалгыг цуцлах уу?"))return;
  const {error}=await window.aquaSupabase.from("orders").update({status}).eq("id",orderId);
  if(error){window.alert("Захиалгын төлөв өөрчлөхөд алдаа гарлаа: "+error.message);return}
  await loadAdminOrders();
  await loadProducts();
}
async function loadAdminOrders(){
  const countEl=document.querySelector("#adminOrderCount"),list=document.querySelector("#adminOrders");
  countEl.textContent="…";list.textContent="Бүх захиалгыг ачаалж байна...";
  const {data:allOrders,error}=await window.aquaSupabase.from("orders").select("id,created_at,customer_name,phone,delivery_lat,delivery_lng,items,total,status,admin_hidden").eq("admin_hidden",false).order("created_at",{ascending:false});
  if(error){countEl.textContent="—";list.textContent="Захиалга уншихад алдаа гарлаа: "+error.message;return}
  countEl.textContent=String(allOrders.length);list.replaceChildren();
  if(!allOrders.length){list.textContent="Одоогоор захиалга байхгүй.";return}
  allOrders.forEach(order=>{
    const card=document.createElement("article");card.className="admin-order";
    const heading=document.createElement("div");heading.className="admin-order-heading";
    const id=document.createElement("strong");id.textContent="#"+order.id;
    const status=document.createElement("span");status.textContent=order.status||"Шинэ";
    heading.append(id,status);card.append(heading);
    const customer=document.createElement("p");customer.textContent=(order.customer_name||"Нэргүй")+" · "+(order.phone||"Утасгүй");card.append(customer);
    const address=document.createElement("div");address.className="admin-order-address";
    if(order.delivery_address){const typed=document.createElement("p");typed.textContent="Хүргэлтийн хаяг: "+order.delivery_address;address.append(typed)}
    if(order.delivery_lat!=null&&order.delivery_lng!=null){
      const coords=document.createElement("p");coords.textContent="Газрын зургийн координат: "+Number(order.delivery_lat).toFixed(6)+", "+Number(order.delivery_lng).toFixed(6);address.append(coords);
      const mapLink=document.createElement("a");mapLink.href="https://www.google.com/maps?q="+encodeURIComponent(order.delivery_lat+","+order.delivery_lng);mapLink.target="_blank";mapLink.rel="noopener noreferrer";mapLink.textContent="Газрын зураг дээр харах ↗";address.append(mapLink);
    }
    if(!order.delivery_address&&!(order.delivery_lat!=null&&order.delivery_lng!=null))address.textContent="Хүргэлтийн хаяг оруулаагүй.";
    card.append(address);
    const items=document.createElement("p");items.textContent=(order.items||[]).map(item=>(item.name||"Бүтээгдэхүүн")+" × "+item.quantity).join(", ");card.append(items);
    const footer=document.createElement("div");footer.className="admin-order-footer";
    const total=document.createElement("strong");total.textContent=fmt(Number(order.total)||0);
    const date=document.createElement("time");date.textContent=new Date(order.created_at).toLocaleString("mn-MN");
    footer.append(total,date);card.append(footer);
    if(order.status==="Төлбөр хүлээгдэж байна"){
      const paid=document.createElement("button");paid.type="button";paid.className="admin-paid-order";paid.textContent="Төлбөр баталгаажуулах";paid.addEventListener("click",()=>setAdminOrderStatus(order.id,"Төлөгдсөн"));card.append(paid);
    }
    if(order.status!=="Цуцалсан"&&order.status!=="Төлөгдсөн"){
      const cancel=document.createElement("button");cancel.type="button";cancel.className="admin-cancel-order";cancel.textContent="Захиалга цуцлах";cancel.addEventListener("click",()=>setAdminOrderStatus(order.id,"Цуцалсан"));card.append(cancel);
    }else if(order.status==="Цуцалсан"){
      const canceled=document.createElement("p");canceled.className="admin-canceled-label";canceled.textContent="Энэ захиалга цуцлагдсан.";card.append(canceled);
      const hide=document.createElement("button");hide.type="button";hide.className="admin-hide-cancelled";hide.textContent="×";hide.title="Админы жагсаалтаас арилгах";hide.setAttribute("aria-label","Цуцалсан захиалгыг админы жагсаалтаас арилгах");
      hide.addEventListener("click",async()=>{
        if(!window.confirm("#"+order.id+" цуцлагдсан захиалгыг админы жагсаалтаас арилгах уу?"))return;
        hide.disabled=true;
        const {data:hidden,error:hideError}=await window.aquaSupabase.from("orders").update({admin_hidden:true}).eq("id",order.id).eq("status","Цуцалсан").select("id").maybeSingle();
        if(hideError){alert("Захиалгыг арилгахад алдаа: "+hideError.message);hide.disabled=false;return}
        if(!hidden){alert("Захиалгыг арилгаж чадсангүй. Дахин ачаална уу.");hide.disabled=false;return}
        card.remove();
        countEl.textContent=String(Math.max(0,Number(countEl.textContent)-1));
      });
      heading.append(hide);
    }
    list.append(card);
  });
}
document.querySelector("#adminRefresh").addEventListener("click",loadAdminOrders);
forgotPassword.addEventListener("click",async()=>{
  if(!window.aquaSupabase){authMessage.textContent="Supabase тохиргоо хийгдээгүй байна.";return}
  const email=authForm.elements.email.value.trim();
  if(!email){authMessage.textContent="Эхлээд имэйл хаягаа оруулна уу.";authForm.elements.email.focus();return}
  authMessage.textContent="Сэргээх холбоос илгээж байна...";
  const redirectTo=window.location.origin+window.location.pathname;
  const {error}=await window.aquaSupabase.auth.resetPasswordForEmail(email,{redirectTo});
  authMessage.textContent=error?("Алдаа: "+error.message):"Нууц үг сэргээх холбоосыг имэйл рүү илгээлээ. Inbox болон Spam хавтсаа шалгана уу.";
});
authForm.addEventListener("submit",async e=>{
  e.preventDefault();
  if(!window.aquaSupabase){authMessage.textContent="Supabase тохиргоо хийгдээгүй байна.";return}
  const fd=new FormData(authForm),email=String(fd.get("email")).trim(),password=String(fd.get("password"));
  authMessage.textContent="Түр хүлээнэ үү...";
  let result;
  if(authMode==="signup"){
    result=await window.aquaSupabase.auth.signUp({email,password,options:{data:{full_name:String(fd.get("name")).trim()},emailRedirectTo:window.location.origin+window.location.pathname}});
  }else if(authMode==="reset"){
    result=await window.aquaSupabase.auth.updateUser({password});
  }else{
    result=await window.aquaSupabase.auth.signInWithPassword({email,password});
  }
  if(result.error){authMessage.textContent=result.error.message;return}
  if(authMode==="signup"&&!result.data.session){authMessage.textContent="Бүртгэл үүслээ. Имэйлээр ирсэн баталгаажуулах холбоосыг дарна уу.";return}
  if(authMode==="reset"){authMessage.textContent="Нууц үг амжилттай шинэчлэгдлээ. Одоо шинэ нууц үгээрээ нэвтэрнэ үү.";authForm.reset();openAuth("login");authMessage.textContent="Нууц үг шинэчлэгдлээ. Шинэ нууц үгээрээ нэвтэрнэ үү.";return}
  if(result.data.user){authMessage.textContent="Амжилттай!";await showAccount(result.data.user);accountButton.textContent="Миний account"}
});
async function signOutAccount(){
  if(window.aquaSupabase)await window.aquaSupabase.auth.signOut();
  accountButton.textContent="Нэвтрэх";
  document.querySelector("#adminDashboard").hidden=true;
  document.querySelector("#accountPanel").hidden=true;
  authForm.reset();closeAuth();openAuth("login");
}
document.querySelector("#signOutButton").addEventListener("click",signOutAccount);
document.querySelector("#adminSignOutButton").addEventListener("click",signOutAccount);
if(window.aquaSupabase){
  loadProducts();
  window.aquaSupabase.auth.onAuthStateChange((_event,session)=>{
    accountButton.textContent=session?"Миний account":"Нэвтрэх";
    if(_event==="PASSWORD_RECOVERY"){openAuth("reset");authForm.elements.email.value=session?.user?.email||""}
  })
}
