const $=s=>document.querySelector(s),modal=$('dialog'),escapeHTML=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const e=escapeHTML,icon=n=>'<i data-lucide="'+n+'"></i>',icons=()=>lucide.createIcons()
let limit=16,lastFilter='',data,cat='',key='',fav=JSON.parse(localStorage.favorites||'[]'),bag=JSON.parse(localStorage.bag||'{}')
const item=id=>data.items.find(x=>x.id===id),money=n=>n===null?"Price on request":e(data.currency)+n.toFixed(2)
function show(html){
 $('#panel').innerHTML=html;icons();if(!modal.open)modal.showModal();modal.scrollTop=0
}
function navigation(){
 $('nav').classList.remove('open')
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash===(location.hash||'#home')))
}
onhashchange=navigation;$('nav').onclick=navigation;navigation()
function render(){
 $('#intro').textContent=data.intro;$('#story').textContent=data.about
 $('#details').innerHTML=instagramLink+'<br>'+'<a href="mailto:'+e(data.email)+'">'+e(data.email)+'</a><br>'+e(data.phone)+'<br>'+e(data.address)
 fav=fav.filter(item);for(const id in bag)if(!item(id))delete bag[id]
 localStorage.favorites=JSON.stringify(fav);localStorage.bag=JSON.stringify(bag)
 $('#count').textContent=Object.values(bag).reduce((a,b)=>a+b,0)
 const cats=['',...new Set(data.items.map(x=>x.category))]
 if(!cats.includes(cat))cat=''
 const pics={'Theme cakes':'palette',Birthday:'cake',Anniversary:'heart',Engagement:'gem','Fruit cakes':'cherry','Chocolate cakes':'cake-slice','Fusion cakes':'cake-slice',Festive:'sparkles',Sweets:'candy','Desserts & bakes':'cookie','':'layout-grid',Cakes:'cake-slice',Cupcakes:'dessert',Pastries:'croissant',Cookies:'cookie',Tarts:'pie-chart',Brownies:'grid-2x2'}
 $('#filters').innerHTML=cats.map(c=>'<button class="'+(cat===c?'selected':'')+'">'+icon(pics[c]||'utensils')+e(c||'All Items')+'</button>').join('')
 Array.from($('#filters').children).forEach((b,i)=>b.onclick=()=>{cat=cats[i];render()})
 const active=JSON.stringify([cat,$('#query').value]);if(active!==lastFilter){lastFilter=active;limit=16}
 const list=data.items.filter(x=>(!cat||cat===x.category)&&[x.name,x.description,x.category].join(' ').toLowerCase().includes($('#query').value.trim().toLowerCase()))
 $('#matches').textContent=list.length+' '+(list.length===1?'design':'designs')
 $('#moreItems').hidden=list.length<=limit
 $('#grid').innerHTML=list.slice(0,limit).map(x=>`<article><button onclick="detail('${x.id}')"><img loading="lazy" src="${x.image}" alt="${e(x.name)}"><h3>${e(x.name)}</h3>${money(x.price)}</button><button class="pin ${fav.includes(x.id)?'saved':''}" aria-label="Favorite ${e(x.name)}" aria-pressed="${fav.includes(x.id)}" onclick="toggleFav('${x.id}')">${icon('heart')}</button></article>`).join('')||'<div>No matching desserts. <button onclick="resetMenu()">Show all</button></div>'
 icons()
}
function resetMenu(){cat='';$('#query').value='';render()}
$('#query').oninput=render
function toggleFav(id){fav=fav.includes(id)?fav.filter(i=>i!==id):[...fav,id];render()}
function detail(id){
 const x=item(id)
 show(`<img class=product src="${x.image}" alt="${e(x.name)}"><h2>${e(x.name)}</h2><p>${e(x.description)}</p>${x.post?.startsWith("https://www.instagram.com/")?'<p><a target="_blank" rel="noopener" href="'+e(x.post)+'">View original Instagram post ↗</a></p>':""}<button class=cta onclick="adjust('${id}',1)">Add to bag · ${money(x.price)}</button>`)
}
function line(x,fn,controls=''){
 return `<div class=line><img loading="lazy" src="${x.image}" alt="${e(x.name)}"><button onclick="${fn}('${x.id}')">${e(x.name)}<br>${money(x.price)}</button>${controls}</div>`
}
function favorites(){
 show('<h2>Favorites</h2>'+(fav.map(id=>line(item(id),'detail',`<button aria-label="Remove" onclick="toggleFav('${id}');favorites()">×</button>`)).join('')||'Tap the heart on a dessert to save it here.'))
}
function adjust(id,n){bag[id]=(bag[id]||0)+n;if(!bag[id])delete bag[id];render();bagView()}
function bagView(){
 const ids=Object.keys(bag),total=ids.some(id=>item(id).price===null)?null:ids.reduce((n,id)=>n+item(id).price*bag[id],0)
 const body='Hello Dessert Passion! Could you confirm availability and pricing for the following?\n'+ids.map(id=>bag[id]+' × '+item(id).name).join('\n')
 show('<h2>Your bag</h2>'+(ids.length?ids.map(id=>line(item(id),'detail',`<button aria-label="Decrease" onclick="adjust('${id}',-1)">−</button>${bag[id]}<button aria-label="Increase" onclick="adjust('${id}',1)">+</button>`)).join('')+`<h3>${total===null?"Request a quote":"Total "+money(total)}</h3><p>Copy your list and send it by Instagram DM.</p><button class=cta id=copyList>Copy list</button> ${instagramLink}${data.email?`<p>Send your list to ${e(data.email)} to confirm availability and pickup. No payment is taken here.</p><a class=cta href="mailto:${e(data.email)}?subject=Bakery%20inquiry&body=${encodeURIComponent(body)}">Open email draft</a>`:''}`:'Your bag is empty.'))
 if(ids.length) $('#copyList').onclick=async ev=>{const btn=ev.currentTarget;try{await navigator.clipboard.writeText(body);btn.textContent='Copied!'}catch{prompt('Copy this list',body)}}
}
async function api(path,method='POST',body){
 const r=await fetch('/api'+path,{method,headers:{Authorization:'Bearer '+key,'Content-Type':body?.type||'application/json'},body})
 if(!r.ok)throw Error(r.status===401?'Check your owner key.':'Could not save. Check your fields and use an image under 10 MB.')
 return r.text()
}
function form(title,fields,submit,action,extra=''){
 show('<h2>'+title+'</h2><form>'+fields+'<button class=cta>'+submit+'</button>'+extra+'<p role=alert></p></form>')
 $('form').onsubmit=async ev=>{
 ev.preventDefault();const f=ev.target,b=f.querySelector('.cta');b.disabled=true
 try{await action(Object.fromEntries(new FormData(f)))}catch(err){f.querySelector('p').textContent=err.message}finally{b.disabled=false}
 }
}
function field(name,label,value='',type='text',required=true){
 return `<label>${label}`+(type==='area'?`<textarea required name="${name}">${e(value)}</textarea>`:`<input ${required?'required':''} name="${name}" type="${type}" value="${e(value)}" ${type==='number'?'min=0 step=0.01':''} ${name==='category'?'list=cats':''}>`)+'</label>'
}
function owner(){
 if(key)return dashboard()
 form('Owner login',field('key','Owner key','','password'),'Sign in',async d=>{
 key=d.key.trim();try{await api('/login');dashboard()}catch(err){key='';throw err}
 })
}
function dashboard(){
 show('<h2>Manage bakery</h2><button class=cta onclick="edit()">Add item</button><button class=cta onclick="settings()">Site details</button><button onclick="key=\'\';modal.close()">Sign out</button>'+'<input type=search placeholder="Find an item or category" aria-label="Find an item or category" oninput="filterOwner(this.value)">'+data.items.map(x=>line(x,'edit',`<button onclick="edit('${x.id}')">Edit</button>`)).join(''))
}
async function save(next){
 await api('','PUT',JSON.stringify(next));data=next;render();dashboard()
}
function filterOwner(value){
 document.querySelectorAll('#panel .line').forEach((row,i)=>{
 const x=data.items[i];row.hidden=!(x.name+' '+x.category).toLowerCase().includes(value.toLowerCase())
 })
}
function settings(){
 form('Site details',field('email','Contact email',data.email,'email',false)+field('phone','Phone',data.phone,'tel',false)+field('address','Location',data.address,'text',false)+field('currency','Currency symbol',data.currency)+field('intro','Welcome text',data.intro,'area')+field('about','About us',data.about,'area'),'Save changes',d=>save({...data,...d}),'<button type=button onclick="dashboard()">Cancel</button>')
}
function edit(id){
 const x=item(id)||{}
 form(id?'Edit item':'New item',field('name','Item name',x.name)+field('category','Category (choose or type a new one)',x.category)+'<datalist id=cats>'+[...new Set(data.items.map(i=>i.category))].map(c=>'<option value="'+e(c)+'">').join('')+'</datalist>'+field('price','Price (leave blank for quote)',x.price,'number',false)+field('description','Description',x.description,'area')+`<label>Photo ${id?'(optional replacement)':''}<input name=photo type=file accept="image/*" ${id?'':'required'}></label>`,'Save item',async({photo,...d})=>{
 const image=photo.size?await api('/image','POST',photo):x.image
 const obj={...d,post:photo.size?undefined:x.post,image,price:d.price===""?null:Number(d.price),id:id||crypto.randomUUID()}
 await save({...data,items:id?data.items.map(i=>i.id===id?obj:i):[obj,...data.items]})
 },'<button type=button onclick="dashboard()">Cancel</button>'+(id?' <button type=button id=remove>Delete item</button>':''))
 if(id)$('#remove').onclick=async()=>{if(confirm('Delete '+x.name+'?'))try{await save({...data,items:data.items.filter(i=>i.id!==id)})}catch(err){alert(err.message)}}
}
const instagramLink='<a href="https://www.instagram.com/_dessert.passion/" target="_blank" rel="noopener">Message @_dessert.passion ↗</a>'
fetch('/api/gallery').then(r=>r.json()).then(posts=>{
 $('#feed').innerHTML=posts.map(x=>`<a target="_blank" rel="noopener" href="${e(x.url)}"><img loading="lazy" src="${e(x.image)}" alt="${e(x.alt)}"></a>`).join('')
})
fetch('/api').then(r=>r.json()).then(d=>{data=d;if(d.readOnly) $("#contact button").hidden=true;render()})
fetch('/collection.json').then(r=>r.json()).then(records=>{
 const kind=$('#kind'),look=$('#look'),browse=$('#browse')
 kind.add(new Option('All categories',''))
 for(const cat of [...new Set(records.map(x=>x.category))].sort())kind.add(new Option(cat,cat))
 kind.add(new Option('Reels','videos'))
 let size=18
 function display(){
 const matches=records.filter(x=>(!kind.value||(kind.value==='videos'?x.video:x.category===kind.value))&&[x.name,x.category,x.date].join(' ').toLowerCase().includes(look.value.trim().toLowerCase()))
 $('#found').textContent=matches.length+' posts · Select a post to open it on Instagram.'
 $('#photos').innerHTML=matches.slice(0,size).map(x=>`<a href="${e(x.post)}" target="_blank" rel="noopener">${x.image?`<img loading="lazy" src="${e(x.image)}" alt="">`:'<span>'+icon('film')+' Watch on Instagram</span>'}<strong>${e(x.name)} ↗</strong>${e(x.date||x.category)}</a>`).join('')
 $('#nextPhotos').hidden=matches.length<=size;icons()
 }
 browse.hidden=false
 browse.onclick=()=>{browse.hidden=true;$('#collection').hidden=false;display();look.focus()}
 look.oninput=kind.onchange=()=>{size=18;display()}
 $('#nextPhotos').onclick=()=>{size+=18;display()}
})
