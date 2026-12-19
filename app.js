'use strict';
const KEY='whisky-diary-v1';
const $=id=>document.getElementById(id);
const uid=()=>globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`;
const valid=x=>x&&typeof x==='object'&&typeof x.name==='string'&&x.name.trim()&&['todo','done'].includes(x.status);
function normalize(x){return {id:String(x.id||uid()),name:String(x.name).slice(0,120),brand:String(x.brand||'').slice(0,100),region:String(x.region||'').slice(0,100),status:x.status,rating:Math.max(0,Math.min(5,Number(x.rating)||0)),favorite:!!x.favorite,notes:String(x.notes||'').slice(0,3000)}}
function load(){try{const x=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(x)?x.filter(valid).map(normalize):[]}catch{return []}}
const catalog=Array.isArray(window.WHISKY_CATALOG)?window.WHISKY_CATALOG:[];
const previous=load();
const byId=new Map(previous.map(x=>[x.id,x]));
let items=catalog.map(c=>{
 const old=byId.get(c.id);
 return {...normalize({id:c.id,name:c.name,brand:c.distillery,region:[c.country,c.region].filter(Boolean).join(' / '),status:'todo'}),...old,catalogId:c.id};
});
items.push(...previous.filter(x=>!catalog.some(c=>c.id===x.id)));
let tab='todo',editing=null,rating=0;
function save(){try{localStorage.setItem(KEY,JSON.stringify(items))}catch{alert('Não foi possível salvar. Verifique o armazenamento do navegador.')}}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
function render(){ $('doneCount').textContent=items.filter(x=>x.status==='done').length;$('todoCount').textContent=items.filter(x=>x.status==='todo').length;$('favCount').textContent=items.filter(x=>x.favorite).length;$('tabTodo').classList.toggle('active',tab==='todo');$('tabDone').classList.toggle('active',tab==='done');$('tabFav').classList.toggle('active',tab==='fav');$('sectionTitle').textContent=tab==='todo'?'A degustar':tab==='done'?'Degustados':'Favoritos';$('sectionHint').textContent=tab==='todo'?'Sua próxima descoberta começa aqui.':tab==='done'?'Os sabores que já fazem parte da sua história.':'Seus rótulos preferidos, degustados ou ainda na lista.';const q=$('search').value.toLocaleLowerCase('pt-BR').trim();const list=items.filter(x=>(tab==='fav'?x.favorite:x.status===tab)&&[x.name,x.brand,x.region,x.notes].some(v=>v.toLocaleLowerCase('pt-BR').includes(q))).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));const root=$('cards');root.replaceChildren();if(!list.length){root.append(el('div','empty',q?'Nenhum whisky encontrado.':'Nenhum whisky nesta categoria.'));return}for(const x of list){const c=el('article','card');if(x.catalogId){const image=el('img','bottle');image.src='images/'+x.catalogId+'.webp';image.alt='Ilustração da garrafa de '+x.name;image.loading='lazy';c.append(image)}c.append(el('div','tag',x.favorite?'♥ Favorito':x.status==='done'?'Degustado':'Na lista'));c.append(el('h3','',x.name));c.append(el('p','meta',[x.brand,x.region].filter(Boolean).join(' • ')||'Sem informações adicionais'));const source=catalog.find(a=>a.id===x.catalogId);
if(source){c.append(el('p','meta',source.category||''));if(source.description)c.append(el('p','notes',source.description));if(source.profile)c.append(el('p','notes','Perfil: '+source.profile));}
if(x.notes)c.append(el('p','notes','Minhas observações: '+x.notes));const b=el('div','bottom');b.append(el('span','stars','★'.repeat(x.rating)+'☆'.repeat(5-x.rating)));const btn=el('button','', 'Editar / avaliar');btn.type='button';btn.addEventListener('click',()=>openEditor(x.id));b.append(btn);c.append(b);if(x.catalogId){const more=el('button','details-button','Ver detalhes');more.type='button';more.addEventListener('click',()=>window.showWhiskyDetails(x.catalogId));c.append(more)}root.append(c)}}
function drawRating(){const r=$('rating');r.replaceChildren();for(let i=1;i<=5;i++){const b=el('button',i<=rating?'selected':'','★');b.type='button';b.setAttribute('aria-label',`${i} estrela${i>1?'s':''}`);b.setAttribute('aria-pressed',String(i===rating));b.addEventListener('click',()=>{rating=rating===i?0:i;drawRating()});r.append(b)}}
function openEditor(id=null){editing=id;const x=items.find(a=>a.id===id);const f=$('form');f.reset();f.elements.name.value=x?.name||'';f.elements.brand.value=x?.brand||'';f.elements.region.value=x?.region||'';f.elements.status.value=x?.status||(tab==='fav'?'todo':tab);f.elements.favorite.checked=!!x?.favorite;f.elements.notes.value=x?.notes||'';rating=x?.rating||0;drawRating();$('dialogTitle').textContent=x?'Editar whisky':'Adicionar whisky';$('editor').showModal()}
$('form').addEventListener('submit',e=>{e.preventDefault();const f=e.currentTarget;const name=f.elements.name.value.trim();if(!editing||!items.some(a=>a.id===editing)||!name)return;const x={id:editing||uid(),catalogId:items.find(a=>a.id===editing)?.catalogId,name,brand:f.elements.brand.value.trim(),region:f.elements.region.value.trim(),status:f.elements.status.value,rating,favorite:f.elements.favorite.checked,notes:f.elements.notes.value.trim()};items=items.map(a=>a.id===editing?x:a);tab=x.status;save();$('editor').close();render()});

$('closeBtn').addEventListener('click',()=>$('editor').close());$('tabTodo').addEventListener('click',()=>goList('todo'));$('tabDone').addEventListener('click',()=>goList('done'));$('tabFav').addEventListener('click',()=>goList('fav'));$('search').addEventListener('input',render);
$('exportBtn').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(items,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='meus-whiskies.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
$('importInput').addEventListener('change',async e=>{const file=e.target.files?.[0];if(!file)return;try{const data=JSON.parse(await file.text());if(!Array.isArray(data)||!data.every(valid))throw Error('Formato inválido');if(!confirm('Substituir todos os registros atuais pelos dados importados?'))return;items=data.map(normalize);save();render()}catch{alert('Arquivo inválido. Importe um JSON exportado pelo aplicativo.')}finally{e.target.value=''}});render();

if(!localStorage.getItem(KEY))save();

// Navegação estilo aplicativo: capa fixa e listas com rolagem independente.
const routes={todo:'a-degustar',done:'degustados',fav:'favoritos'};
function showRoute(){
 const slug=location.hash.replace(/^#/, '');
 const target=Object.keys(routes).find(k=>routes[k]===slug);
 const listing=Boolean(target);
 document.getElementById('homeView').hidden=listing;
 document.getElementById('listView').hidden=!listing;
 document.body.classList.toggle('show-list',listing);
 if(listing){tab=target;render();document.getElementById('listView').scrollTop=0;}
}
function goList(which){location.hash=routes[which];showRoute();}
document.getElementById('backHome').addEventListener('click',()=>{history.pushState(null,'',location.pathname+location.search);showRoute()});
window.addEventListener('hashchange',showRoute);
window.addEventListener('popstate',showRoute);
showRoute();
