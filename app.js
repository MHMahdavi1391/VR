'use strict';
const FILES_API='https://api.github.com/repos/MHMahdavi1391/VR/contents/files';
const RAW='https://raw.githubusercontent.com/MHMahdavi1391/VR/main/files/';
const I18N={
 fa:{title:'کتابخانه واقعیت مجازی',lead:'ابزارها و فایل‌های کاربردی برای Meta Quest و اندروید.',hub:'هاب FRAME',brand:'کتابخانه رسمی',search:'جستجو در کتابخانه',count:'فایل',loading:'در حال بارگذاری کتابخانه…',empty:'فایلی با این مشخصات پیدا نشد.',error:'بارگذاری کتابخانه ناموفق بود.',get:'دانلود',size:'حجم',format:'فرمت',library:'کتابخانه',hint:'ابزارها و دریافت‌ها'},
 en:{title:'Virtual Reality Library',lead:'Tools and useful downloads for Meta Quest and Android.',hub:'FRAME Hub',brand:'Official library',search:'Search the library',count:'files',loading:'Loading library…',empty:'No matching files found.',error:'The library could not be loaded.',get:'Download',size:'Size',format:'Format',library:'Library',hint:'Tools and downloads'},
 fr:{title:'Bibliothèque de réalité virtuelle',lead:'Outils et téléchargements utiles pour Meta Quest et Android.',hub:'Portail FRAME',brand:'Bibliothèque officielle',search:'Rechercher dans la bibliothèque',count:'fichiers',loading:'Chargement…',empty:'Aucun fichier correspondant.',error:'Impossible de charger la bibliothèque.',get:'Télécharger',size:'Taille',format:'Format',library:'Bibliothèque',hint:'Outils et téléchargements'},
 ru:{title:'Библиотека виртуальной реальности',lead:'Инструменты и полезные файлы для Meta Quest и Android.',hub:'Портал FRAME',brand:'Официальная библиотека',search:'Поиск в библиотеке',count:'файлов',loading:'Загрузка библиотеки…',empty:'Подходящие файлы не найдены.',error:'Не удалось загрузить библиотеку.',get:'Скачать',size:'Размер',format:'Формат',library:'Библиотека',hint:'Инструменты и загрузки'}
};
const LANGS=Object.keys(I18N);
const browserLang=(navigator.languages||[navigator.language||'en']).map(v=>String(v).toLowerCase().split('-')[0]).find(v=>LANGS.includes(v))||'en';
let manual='';try{manual=localStorage.getItem('frame-language')||'';}catch(_){}
const STATE={lang:LANGS.includes(manual)?manual:browserLang,q:'',files:[]};
const $=id=>document.getElementById(id);
function t(){return I18N[STATE.lang]||I18N.en;}
function formatSize(bytes){if(!Number.isFinite(bytes))return '';const units=['B','KB','MB','GB'];let n=bytes,i=0;while(n>=1024&&i<units.length-1){n/=1024;i++;}return (i===0?String(n):n.toFixed(i===1?1:2))+' '+units[i];}
function fileType(name){const ext=(name.split('.').pop()||'file').toLowerCase();const icons={apk:'fa-brands fa-android',exe:'fa-brands fa-windows',zip:'fa-solid fa-file-zipper',rar:'fa-solid fa-file-zipper',pdf:'fa-solid fa-file-pdf',json:'fa-solid fa-code',msi:'fa-brands fa-windows'};return {ext,icon:icons[ext]||'fa-regular fa-file',className:['apk','exe','zip','rar'].includes(ext)?ext:''};}
function safeDownload(file){const candidate=file.download_url||(RAW+encodeURIComponent(file.name));try{const url=new URL(candidate,location.href);return url.protocol==='https:'&&(url.hostname==='raw.githubusercontent.com'||url.hostname==='github.com')?url.href:'#';}catch(_){return '#';}}
function render(){
 const d=t();document.documentElement.lang=STATE.lang;document.documentElement.dir=STATE.lang==='fa'?'rtl':'ltr';document.title=d.title+' | FRAME VR';
 $('t-title').textContent=d.title;$('t-lead').textContent=d.lead;$('t-hub').textContent=d.hub;$('brand-sub').textContent=d.brand;$('search').placeholder=d.search;$('search').setAttribute('aria-label',d.search);$('library-label').textContent=d.library;$('library-hint').textContent=d.hint;
 const select=$('languageSelect');if(select)select.value=manual||'auto';
 const items=STATE.files.filter(f=>!['README.txt','.gitkeep'].includes(f.name)).filter(f=>(f.name+' '+f.name.split('.').pop()).toLowerCase().includes(STATE.q.trim().toLowerCase()));
 $('result-count').textContent=items.length?items.length+' '+d.count:'';const grid=$('grid');grid.replaceChildren();
 if(!items.length){const empty=document.createElement('div');empty.className='empty';empty.textContent=STATE.files.length?d.empty:d.loading;grid.append(empty);return;}
 items.forEach(file=>{
  const type=fileType(file.name),article=document.createElement('article');article.className='card';
  const icon=document.createElement('div');icon.className='file-icon '+type.className;const glyph=document.createElement('i');glyph.className=type.icon;icon.append(glyph);
  const details=document.createElement('div');details.className='file-details';const title=document.createElement('h3');title.textContent=file.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').trim();const desc=document.createElement('p');desc.className='desc';desc.textContent=file.name;
  const meta=document.createElement('div');meta.className='meta';const fmt=document.createElement('span');fmt.className='pill';fmt.textContent=d.format+' · '+type.ext.toUpperCase();const size=document.createElement('span');size.className='pill';size.textContent=d.size+' · '+formatSize(file.size);meta.append(fmt,size);details.append(title,desc,meta);
  const link=document.createElement('a');link.className='get';link.href=safeDownload(file);link.innerHTML='<i class="fa-solid fa-download"></i><span>'+d.get+'</span>';link.rel='noopener';link.setAttribute('download','');if(link.href.endsWith('#'))link.setAttribute('aria-disabled','true');
  article.append(icon,details,link);grid.append(article);
 });
}
async function loadFiles(){try{const response=await fetch(FILES_API,{headers:{Accept:'application/vnd.github+json'}});if(!response.ok)throw new Error('HTTP '+response.status);const data=await response.json();STATE.files=Array.isArray(data)?data.filter(x=>x.type==='file'):[];render();}catch(error){console.error('FRAME VR library:',error);$('grid').textContent=t().error;}}
$('languageSelect').addEventListener('change',()=>{const value=$('languageSelect').value;manual=value==='auto'?'':value;try{if(manual)localStorage.setItem('frame-language',manual);else localStorage.removeItem('frame-language');}catch(_){}STATE.lang=manual||browserLang;render();});
$('search').addEventListener('input',event=>{STATE.q=event.target.value||'';render();});
render();loadFiles();
