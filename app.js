'use strict';
const FILES_API = 'https://api.github.com/repos/MHMahdavi1391/VR/contents/files';
const RAW = 'https://raw.githubusercontent.com/MHMahdavi1391/VR/main/files/';
const I18N = {
  fa:{title:'کتابخانه VR',lead:'ابزارها و کتابخانه واقعیت مجازی برای Quest و اندروید.',hub:'هاب FRAME',brand:'هاب رسمی',search:'جستجوی فایل‌ها',count:'مورد',loading:'در حال بارگذاری…',empty:'فایلی پیدا نشد.',error:'بارگذاری کتابخانه ناموفق بود.',get:'دانلود',size:'حجم',format:'فرمت'},
  en:{title:'VR Library',lead:'Virtual reality tools and resources for Quest and Android.',hub:'FRAME Hub',brand:'Official hub',search:'Search files',count:'items',loading:'Loading…',empty:'No files found.',error:'The library could not be loaded.',get:'Download',size:'Size',format:'Format'},
  fr:{title:'Bibliothèque VR',lead:'Outils et ressources de réalité virtuelle pour Quest et Android.',hub:'Portail FRAME',brand:'Portail officiel',search:'Rechercher des fichiers',count:'éléments',loading:'Chargement…',empty:'Aucun fichier trouvé.',error:'Impossible de charger la bibliothèque.',get:'Télécharger',size:'Taille',format:'Format'},
  ru:{title:'Библиотека VR',lead:'Инструменты и материалы виртуальной реальности для Quest и Android.',hub:'Портал FRAME',brand:'Официальный портал',search:'Поиск файлов',count:'файлов',loading:'Загрузка…',empty:'Файлы не найдены.',error:'Не удалось загрузить библиотеку.',get:'Скачать',size:'Размер',format:'Формат'}
};
const supported = Object.keys(I18N);
const browserLang = (navigator.languages || [navigator.language || 'en']).map(v=>String(v).toLowerCase().split('-')[0]).find(v=>supported.includes(v)) || 'en';
let manual = localStorage.getItem('frame-language');
let STATE = {lang: supported.includes(manual) ? manual : browserLang, q:'', files:[]};
const $ = id => document.getElementById(id);
function t(){return I18N[STATE.lang] || I18N.en;}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function safeDownload(file){
  const candidate = file.download_url || (RAW + encodeURIComponent(file.name));
  try { const url = new URL(candidate, location.href); return url.protocol === 'https:' && (url.hostname === 'raw.githubusercontent.com' || url.hostname === 'github.com') ? url.href : '#'; }
  catch { return '#'; }
}
function formatSize(bytes){
  if(!Number.isFinite(bytes)) return '';
  const units=['B','KB','MB','GB']; let n=bytes, i=0;
  while(n>=1024 && i<units.length-1){n/=1024;i++;}
  return (i===0?String(n):n.toFixed(i===1?1:2))+' '+units[i];
}
function render(){
  const d=t();
  document.documentElement.lang=STATE.lang;
  document.documentElement.dir=STATE.lang==='fa'?'rtl':'ltr';
  document.title=d.title+' | FRAME Industries';
  $('t-title').textContent=d.title; $('t-lead').textContent=d.lead; $('t-hub').textContent=d.hub;
  $('brand-sub').textContent=d.brand; $('search').placeholder=d.search; $('search').setAttribute('aria-label',d.search);
  const languageSelect = $('languageSelect');
  if (languageSelect) languageSelect.value = manual || 'auto';
  const items=STATE.files.filter(f=>f.name!=='README.txt' && f.name!=='.gitkeep').filter(f=>(f.name+' '+f.name.split('.').pop()).toLowerCase().includes(STATE.q.trim().toLowerCase()));
  $('result-count').textContent=items.length?items.length+' '+d.count:'';
  const grid=$('grid'); grid.replaceChildren();
  if(!items.length){const empty=document.createElement('div');empty.className='empty';empty.textContent=d.empty;grid.append(empty);return;}
  items.forEach(file=>{
    const article=document.createElement('article');article.className='card';
    const details=document.createElement('div');
    const title=document.createElement('h3');title.textContent=file.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').trim();
    const desc=document.createElement('p');desc.className='desc';desc.textContent=file.name;
    const meta=document.createElement('div');meta.className='meta';
    const fmt=document.createElement('span');fmt.className='pill';fmt.textContent=d.format+' '+(file.name.split('.').pop()||'FILE').toUpperCase();
    const size=document.createElement('span');size.className='pill';size.textContent=d.size+' '+formatSize(file.size);
    meta.append(fmt,size);details.append(title,desc,meta);
    const link=document.createElement('a');link.className='get';link.href=safeDownload(file);link.textContent=d.get;link.setAttribute('download','');link.rel='noopener';
    if(link.href.endsWith('#')) link.setAttribute('aria-disabled','true');
    article.append(details,link);grid.append(article);
  });
}
async function loadFiles(){
  $('grid').textContent=t().loading;
  try{
    const response=await fetch(FILES_API,{headers:{Accept:'application/vnd.github+json'}});
    if(!response.ok) throw new Error('HTTP '+response.status);
    const data=await response.json();
    STATE.files=Array.isArray(data)?data.filter(x=>x.type==='file'):[];
    render();
  }catch(error){console.error('FRAME VR library:',error);$('grid').textContent=t().error;}
}
const languageSelect = $('languageSelect');
if (languageSelect) languageSelect.addEventListener('change',()=>{
  const next=languageSelect.value;
  if(next==='auto'){manual='auto';STATE.lang=browserLang;localStorage.setItem('frame-language','auto');}
  else {if(!supported.includes(next))return;STATE.lang=next;localStorage.setItem('frame-language',next);manual=next;}
  render();
});
$('search').addEventListener('input',event=>{STATE.q=event.target.value||'';render();});
render();loadFiles();