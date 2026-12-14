import { useState, useEffect, useRef } from 'react';
import { ArrowUpRight, Instagram, Facebook, MessageCircle, Menu as MenuIcon, X, Video, Image as ImageIcon, Ruler, Hammer, Sparkles, MapPin, Phone, ChevronLeft, ChevronRight } from 'lucide-react';
const instagram='https://www.instagram.com/cavo_kitchen/';
const facebook='https://www.facebook.com/share/17uPBXbkK8/';
const whatsapp='https://wa.me/message/QMPKL7ZKLJXOH1';
const kernelMap='https://www.google.com/maps/search/?api=1&query=Kernel+Business+Mall+New+Cairo+Cairo+Egypt';
const centradaMap='https://maps.app.goo.gl/TYPK9SPJvFh9w3hm8?g_st=aw';
const projects=[
 {title:'Made for your everyday',type:'CUSTOM KITCHEN · PROJECT 01',image:'kitchen-01.jpg'},
 {title:'Stone, light & detail',type:'MATERIAL STORY · PROJECT 02',image:'kitchen-02.jpg'},
 {title:'A place to slow down',type:'A KITCHEN TO GATHER IN · PROJECT 03',image:'kitchen-03.jpg'},
 {title:'Your next kitchen',type:'PROJECT 04',image:''},
 {title:'Made around you',type:'PROJECT 05',image:''},
 {title:'A new CAVO kitchen',type:'PROJECT 06',image:''},
];
const media=import.meta.env.VITE_MEDIA_URL||''; // R2 public URL for reviews/, empty = same site
const reviews=['reviews/review-01.mp4','reviews/review-02.mp4','reviews/review-03.mp4','reviews/review-04.mp4',...Array.from({length:14},(_,i)=>`reviews/review-${String(i+5).padStart(2,'0')}.mp4`)];
const MAX_VIDEO=45*1024*1024; // Telegram bots accept up to 50 MB
function PricingForm({ar,modal,onClose}){
 const t=(en,a)=>ar?a:en;
 const [file,setFile]=useState(null); const [preview,setPreview]=useState('');
 const [progress,setProgress]=useState(null); const [status,setStatus]=useState({text:'',err:false}); const galleryRef=useRef(null); const cameraRef=useRef(null); const dialogRef=useRef(null); const busy=progress!==null;
 useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview);},[preview]);
 useEffect(()=>{ // popup: move focus in on open, give it back to the opener on close
  if(!modal)return;const prev=document.activeElement;dialogRef.current.focus();
  return()=>{if(prev&&prev.focus)prev.focus();};
 },[modal]);
 useEffect(()=>{ // popup: Esc closes (not mid-upload), Tab stays inside the dialog
  if(!modal)return;const d=dialogRef.current;
  const k=e=>{
   if(e.key==='Escape'){if(!busy)onClose();return;}
   if(e.key!=='Tab')return;
   const f=[...d.querySelectorAll('button:not([disabled]),input:not([disabled]):not([tabindex="-1"]),textarea')].filter(el=>el.offsetParent!==null);
   if(!f.length)return;const first=f[0],last=f[f.length-1],at=document.activeElement;
   if(e.shiftKey&&(at===first||at===d)){e.preventDefault();last.focus();}else if(!e.shiftKey&&at===last){e.preventDefault();first.focus();}
  };
  addEventListener('keydown',k);return()=>removeEventListener('keydown',k);
 },[modal,busy,onClose]);
 const clear=()=>{setFile(null);setPreview('');[galleryRef,cameraRef].forEach(r=>{if(r.current)r.current.value='';});};
 const pick=e=>{const f=e.target.files[0];if(!f)return clear();
  if(f.size>MAX_VIDEO){clear();return setStatus({err:true,text:t(`This video is ${(f.size/1048576).toFixed(1)} MB. The limit is 45 MB, please record a shorter clip.`,`حجم الفيديو ${(f.size/1048576).toFixed(1)} ميجابايت والحد الأقصى ٤٥ ميجابايت، من فضلك صوّر فيديو أقصر.`)});}
  setStatus({text:''});setFile(f);setPreview(URL.createObjectURL(f));};
 const submit=e=>{e.preventDefault();const form=e.currentTarget;
  if(!file)return setStatus({err:true,text:t('Please add a video of your room.','من فضلك أضف فيديو للغرفة.')});
  const xhr=new XMLHttpRequest();xhr.open('POST',`${import.meta.env.VITE_API_URL||''}/api/pricing`);
  xhr.upload.onprogress=ev=>{if(ev.lengthComputable){const p=Math.round(ev.loaded/ev.total*100);setProgress(p);setStatus({text:p<100?t(`Uploading… ${p}%`,`جاري الرفع… ${p}%`):t('Sending to our team…','جاري الإرسال إلى فريقنا…')});}};
  xhr.onload=()=>{setProgress(null);
   if(xhr.status===200){form.reset();clear();setStatus({text:t('Thank you. We received your request and will contact you soon.','شكرًا لك. استلمنا طلبك وسنتواصل معك قريبًا.')});}
   else{let m=t('Something went wrong, please try again.','حدث خطأ، من فضلك حاول مرة أخرى.');try{m=JSON.parse(xhr.responseText).error||m;}catch{}setStatus({err:true,text:m+t(' You can also reach us on WhatsApp: 0106 631 0211.',' يمكنك أيضًا التواصل معنا على واتساب: 0106 631 0211.')});}};
  xhr.timeout=180000;xhr.ontimeout=()=>{setProgress(null);setStatus({err:true,text:t('This is taking too long. Please try again, or reach us on WhatsApp: 0106 631 0211.','استغرق الأمر وقتًا طويلًا. حاول مرة أخرى أو تواصل معنا على واتساب: 0106 631 0211.')});};
  xhr.onerror=()=>{setProgress(null);setStatus({err:true,text:t('Network error. Please check your connection and try again.','خطأ في الاتصال. تأكد من الإنترنت وحاول مرة أخرى.')});};
  setProgress(0);setStatus({text:t('Uploading… 0%','جاري الرفع… ٠%')});const fd=new FormData(form);fd.set('video',file);xhr.send(fd);};
 const copy=<div className="reserve-copy"><div className="section-kicker">{t('PRELIMINARY PRICING','تسعير مبدئي')}</div><h2>{ar?<>اعرف السعر<br/><em>قبل أن نبدأ.</em></>:<>Know the price<br/><em>before we begin.</em></>}</h2><p>{t('Share your room measurements and a short video. Our team will review them and send you a preliminary price.','شارك مقاسات الغرفة وفيديو قصير، وسيراجعها فريقنا ويرسل لك سعرًا مبدئيًا.')}</p></div>;
 const form=<form className="reserve-form" onSubmit={submit}>
   <input className="sr-only" name="website" tabIndex="-1" autoComplete="off" aria-hidden="true"/><div className="form-row"><label>{t('NAME','الاسم')}<input name="name" required maxLength="100" autoComplete="name"/></label><label>{t('PHONE','الهاتف')}<input name="phone" type="tel" dir="ltr" required minLength="7" maxLength="50" autoComplete="tel"/></label></div>
   <label>{t('ADDRESS (CITY, DISTRICT, STREET)','العنوان (المدينة، الحي، الشارع)')}<textarea name="address" required maxLength="300" rows="2" autoComplete="street-address"/></label>
   <div className="pricing-pick-label">{t('WALL LENGTHS (M)','أطوال الحوائط (م)')}</div><div className="pricing-dims">{[1,2,3,4].map(n=><label key={n}>{t(`WALL ${n}`,`الحائط ${n}`)}<input name={`wall${n}`} type="number" dir="ltr" min="0.1" max="999" step="0.01" inputMode="decimal" required/></label>)}<label>{t('CEILING HEIGHT','ارتفاع السقف')}<input name="height" type="number" dir="ltr" min="0.1" max="999" step="0.01" inputMode="decimal" required/></label></div>
   <div className="pricing-pick"><span className="pricing-pick-label">{t('ROOM VIDEO (MAX 45 MB)','فيديو الغرفة (حتى ٤٥ ميجابايت)')}</span><div className="pricing-pick-row"><button type="button" className="pricing-pick-btn" onClick={()=>cameraRef.current.click()}><Video size={16}/>{t('Record a video','تسجيل فيديو')}</button><button type="button" className="pricing-pick-btn" onClick={()=>galleryRef.current.click()}><ImageIcon size={16}/>{t('Choose from gallery','اختيار من المعرض')}</button></div><input ref={cameraRef} type="file" accept="video/*" capture="environment" hidden onChange={pick}/><input ref={galleryRef} type="file" accept="video/*" hidden onChange={pick}/></div>
   {preview&&<><video className="pricing-video" src={preview} controls playsInline/><button type="button" className="under-link pricing-remove" onClick={clear}><X size={14}/>{t('Remove / re-record','حذف / إعادة التصوير')}</button></>}
   {progress!==null&&<progress className="pricing-bar" value={progress} max="100"/>}
   <p className={`form-status ${status.err?'form-error':''}`} role="status" aria-live="polite">{status.text}</p>
   <button className="button button-gold submit-button" type="submit" disabled={progress!==null}>{t('Request pricing','اطلب التسعير')} <ArrowUpRight size={16}/></button>
  </form>;
 if(!modal)return <section className="reserve section-pad" id="pricing">{copy}<div className="pricing-frame">{form}</div></section>;
 return <div className="pricing-overlay" onMouseDown={e=>{if(e.target===e.currentTarget&&!busy)onClose();}}><div className="pricing-modal" ref={dialogRef} tabIndex="-1" role="dialog" aria-modal="true" aria-label={t('Preliminary pricing','تسعير مبدئي')}><button type="button" className="pricing-close" disabled={busy} onClick={onClose} aria-label={t('Close','إغلاق')}><X size={18}/></button>{copy}{form}</div></div>;
}
function App(){
 const [popup,setPopup]=useState(false); const [showPosters,setShowPosters]=useState(false); const [lang,setLang]=useState('en'); const [menuOpen,setMenuOpen]=useState(false); const [banner,setBanner]=useState(true); const ar=lang==='ar';
 const closeMenu=()=>setMenuOpen(false);
 useEffect(()=>{ // mark the gallery card nearest the viewport center as active
  const cards=[...document.querySelectorAll('.food-card')]; let raf=0;
  const update=()=>{raf=0;const cx=innerWidth/2,cy=innerHeight/2;let best=null,min=Infinity;
   cards.forEach(c=>{const r=c.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const d=Math.hypot(r.left+r.width/2-cx,r.top+r.height/2-cy);if(d<min){min=d;best=c;}});
   cards.forEach(c=>c.classList.toggle('is-active',c===best));};
  const queue=()=>{if(!raf)raf=requestAnimationFrame(update);};
  update();addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);
  return()=>{removeEventListener('scroll',queue);removeEventListener('resize',queue);cancelAnimationFrame(raf);};
 },[]);
 const slide=(e,d)=>{const g=e.currentTarget.parentElement.querySelector('.review-grid');g.scrollBy({left:d*(ar?-1:1)*g.firstElementChild.offsetWidth*1.1,behavior:'smooth'});};
 useEffect(()=>{ // review carousel: mark the card nearest the carousel center, pause other videos
  const g=document.querySelector('.review-grid');if(!g)return;const cards=[...g.children];let raf=0;
  const update=()=>{raf=0;const r=g.getBoundingClientRect(),cx=r.left+r.width/2;let best=null,min=Infinity;
   cards.forEach(c=>{const b=c.getBoundingClientRect(),d=Math.abs(b.left+b.width/2-cx);if(d<min){min=d;best=c;}});
   cards.forEach(c=>c.classList.toggle('is-center',c===best));};
  const queue=()=>{if(!raf)raf=requestAnimationFrame(update);};
  const onPlay=e=>g.querySelectorAll('video').forEach(v=>{if(v!==e.target)v.pause();});
  update();g.addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);g.addEventListener('play',onPlay,true);
  return()=>{g.removeEventListener('scroll',queue);removeEventListener('resize',queue);g.removeEventListener('play',onPlay,true);cancelAnimationFrame(raf);};
 },[]);
 useEffect(()=>{ // load the review posters only when the reviews section gets close
  const sec=document.getElementById('reviews');if(!sec||!('IntersectionObserver' in window))return setShowPosters(true);
  const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){setShowPosters(true);io.disconnect();}},{rootMargin:'800px 0px'});
  io.observe(sec);return()=>io.disconnect();
 },[]);
 useEffect(()=>{ // page behind does not scroll while the popup is open
  if(!popup)return;document.body.style.overflow='hidden';
  return()=>{document.body.style.overflow='';};
 },[popup]);
 useEffect(()=>{ // fade/slide elements in as they scroll into view (classes added here, so no-JS visitors see everything)
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
  const groups=['.intro .section-kicker','.intro h2','.intro-copy','.food-head > div','.food-head > p','.food-grid','.menu-note','.quote-mark','.quote > p','.quote-byline','.process-steps > div','.process-instagram','.reviews .section-kicker','.reviews h2','.reviews-intro','.review-wrap','.reserve-copy','.pricing-frame','.footer-top','.branch-card','.footer-bottom'];
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting||e.boundingClientRect.top<0){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  groups.forEach(g=>document.querySelectorAll(g).forEach((el,i)=>{el.classList.add('reveal');el.style.setProperty('--d',`${Math.min(i,5)*.09}s`);io.observe(el);}));
  return()=>io.disconnect();
 },[]);
 useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dir=ar?'rtl':'ltr';},[lang,ar]);
 return <div className={`site ${ar?'site-ar':''}`} lang={lang} dir={ar?'rtl':'ltr'}>
  {banner&&<div className="announce" role="region" aria-label={ar?'إعلان':'Announcement'}><span className="announce-tag">{ar?'فرع جديد':'NEW BRANCH'}</span><p>{ar?<>كافو يفتتح قريبًا في <b>سنترادا هاب مول — الشيخ زايد</b>، الجيزة</>:<>CAVO is opening at <b>Centrada Hub Mall — Sheikh Zayed</b>, Giza</>}</p><a href={centradaMap} target="_blank" rel="noreferrer"><MapPin size={13}/>{ar?'الموقع على الخريطة':'View location'}</a><button className="announce-close" onClick={()=>setBanner(false)} aria-label={ar?'إغلاق':'Dismiss announcement'}><X size={14}/></button></div>}
  <header className="site-header"><a className="brand" href="#home" aria-label="Cavo home"><img src="/cavo-logo-336.webp" alt="CAVO Kitchen logo" width="112" height="60"/></a><button className="menu-toggle" onClick={()=>setMenuOpen(!menuOpen)} aria-label={menuOpen?'Close menu':'Open menu'}>{menuOpen?<X/>:<MenuIcon/>}</button><nav className={menuOpen?'nav nav-open':'nav'}>
   <a href="#about" onClick={closeMenu}>{ar?'عن كافو':'About'}</a><a href="#projects" onClick={closeMenu}>{ar?'مشاريعنا':'Projects'}</a><a href="#process" onClick={closeMenu}>{ar?'خطواتنا':'Our process'}</a><a href="#pricing" onClick={closeMenu}>{ar?'التسعير':'Pricing'}</a>
   <a className="social-nav" href={facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook/></a><a className="social-nav" href={instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram/></a>
   <button className="language-toggle" onClick={()=>setLang(ar?'en':'ar')} aria-label={ar?'Switch to English':'التبديل إلى العربية'}>{ar?'EN':'عربي'}</button>
   <a className="nav-cta" href={whatsapp} target="_blank" rel="noreferrer" onClick={closeMenu}>{ar?'ابدأ مشروعك':'Start your project'} <ArrowUpRight size={15}/></a>
  </nav></header>
  <main>
   <section className="hero" id="home"><img className="hero-image" src="/kitchen-01-1080.webp" srcSet="/kitchen-01-720.webp 720w, /kitchen-01-1080.webp 1080w" sizes="100vw" fetchpriority="high" decoding="async" width="1080" height="1350" alt={ar?'تصميم مطبخ مخصص حديث من كافو في القاهرة الجديدة':'Modern custom kitchen design by CAVO in New Cairo, Egypt'}/><div className="hero-shade"/><div className="hero-copy"><div className="eyebrow"><span/>{ar?'تصميم مطابخ · حرفية · تنفيذ':'KITCHEN DESIGN · CRAFT · BUILD'}</div><div className="hero-brand">CAVO</div><h1>{ar?<>مطبخ صُمم<br/>من أجل <em>حياتك.</em></>:<>A kitchen made<br/>for <em>your life.</em></>}</h1><p>{ar?'تصميم مدروس، خامات جميلة، وفريق محترف يحول الفكرة إلى مطبخ متكامل — من أول رسم حتى آخر تفصيلة.':'Thoughtful design. Beautiful materials. A skilled team to bring it all together — from the first sketch to the final handle.'}</p><div className="hero-actions"><a className="button button-gold" href={whatsapp} target="_blank" rel="noreferrer">{ar?'صمم مطبخك معنا':'Let’s design yours'} <ArrowUpRight size={16}/></a><a className="text-link" href="#projects">{ar?'استكشف أعمالنا':'Explore our work'} <ArrowUpRight size={15}/></a></div></div><div className="hero-bottom"><span>{ar?'تصميم يناسبك. تنفيذ يدوم.':'DESIGNED AROUND YOU. BUILT TO LAST.'}</span><span>{ar?'القاهرة · مصر':'CAIRO · EGYPT'}</span></div></section>
   <section className="intro section-pad" id="about"><div className="section-kicker">{ar?'طريقة أفضل لتصميم مطبخك':'A BETTER WAY TO MAKE A KITCHEN'}</div><div className="intro-grid"><h2>{ar?<>تصميم باهتمام.<br/><em>تنفيذ بإتقان.</em></>:<>Designed with care.<br/><em>Built with purpose.</em></>}</h2><div className="intro-copy"><p>{ar?'يجمع كافو بين تصميم المطابخ وتنفيذها. نستمع لاحتياجاتك ونصمم مساحة تناسب أسلوب حياتك، ثم ننفذها بعناية واهتمام بكل التفاصيل.':'CAVO brings kitchen design and construction under one roof. We listen to how you live, shape a space around your needs, then build it with care and attention to detail.'}</p></div></div></section>
   <section className="food" id="projects"><div className="food-head section-pad"><div><div className="section-kicker">{ar?'مطابخ من تنفيذنا':'SELECTED KITCHENS'}</div><h2>{ar?<>مساحات تعيش فيها.<br/><em>تفاصيل تحبها.</em></>:<>Spaces to live in.<br/><em>Details to love.</em></>}</h2></div><p>{ar?<>كل بيت له طابعه.<br/>وكل مطبخ يبدأ بالاستماع.</>:<>Every home is different.<br/>Every kitchen starts with listening.</>}</p></div><div className="food-grid">{projects.map((project,index)=><article className={`food-card food-card-${index+1}`} key={project.title}>{project.image?<img className="project-photo" src={`/${project.image.replace('.jpg','-1080.webp')}`} srcSet={`/${project.image.replace('.jpg','-720.webp')} 720w, /${project.image.replace('.jpg','-1080.webp')} 1080w`} sizes="(max-width:480px) 100vw, (max-width:800px) 50vw, 34vw" decoding="async" alt={ar?`مطبخ مخصص وخزائن حسب الطلب من كافو - مشروع ${index+1}`:`${project.title} - custom kitchen cabinetry by CAVO`} width="1080" height="1350" loading="lazy"/>:<div className="project-placeholder"><span>{ar?`مساحة لمشروع كافو ٠${index+1}`:`CAVO PROJECT 0${index+1}`}</span></div>}<div className="food-overlay"/><div className="food-label"><span>{ar?`مطبخ كافو · مشروع ٠${index+1}`:project.type}</span><h3>{ar?['مصمم لحياتك اليومية','حجر، ضوء وتفاصيل','مساحة تجمع العائلة','مطبخك القادم','مصمم حولك','مطبخ كافو جديد'][index]:project.title}</h3></div><span className="card-count">0{index+1}</span></article>)}</div><div className="menu-note"><span>{ar?'بيتك. أسلوبك. مطبخك.':'YOUR HOME. YOUR WAY OF LIVING.'}</span><a href={instagram} target="_blank" rel="noreferrer">{ar?'شاهد المزيد من التصاميم':'See more designs'} <Instagram size={15}/></a></div></section>   <section className="quote section-pad" id="process"><h2 className="sr-only">{ar?'كيف نصمم وننفذ مطابخ مخصصة':'How we design and build custom kitchens'}</h2><span className="quote-mark">“</span><p>{ar?<>من أول زيارة<br/>إلى مطبخ تحبه.</>:<>From the first visit<br/>to a kitchen that feels like yours.</>}</p><span className="quote-byline">{ar?'خطوات واضحة. تنفيذ متقن.':'A CLEAR PROCESS, BUILT AROUND YOU'}</span><div className="process-steps"><div><Ruler/><b>{ar?'٠١ · زيارة وقياس':'01 · VISIT & MEASURE'}</b><span>{ar?'نزور منزلك، نستمع لاحتياجاتك، ونقيس المساحة بدقة قبل بدء التصميم.':'We visit your home, listen to how you use the space, and take careful measurements on site.'}</span></div><div><Sparkles/><b>{ar?'٠٢ · تصميم مخصص':'02 · YOUR DESIGN'}</b><span>{ar?'نجهز تصورًا يناسب مساحتك وذوقك وميزانيتك، ونراجع التفاصيل معك ونعدلها حتى تعتمد التصميم.':'We create a tailored design for your space, style, and needs, then refine it with you until it feels right.'}</span></div><div><Ruler/><b>{ar?'٠٣ · اعتماد التفاصيل':'03 · FINAL DETAILS'}</b><span>{ar?'نثبت المقاسات ونختار الخامات والألوان والتجهيزات قبل بدء التنفيذ.':'We confirm final dimensions, materials, finishes, and fittings before the build begins.'}</span></div><div><Hammer/><b>{ar?'٠٤ · تنفيذ وتركيب':'04 · BUILD & INSTALL'}</b><span>{ar?'فريقنا ينفذ ويركب مطبخك باحتراف، مع مراجعة نهائية للتأكد من جودة كل تفصيلة.':'Our team builds and installs your kitchen professionally, then checks the finished details with you.'}</span></div></div><a className="under-link process-instagram" href={instagram} target="_blank" rel="noreferrer">{ar?'شاهد المزيد من التصاميم':'See more designs'} <Instagram size={15}/></a></section>
   <section className="reviews section-pad" id="reviews"><div className="section-kicker">{ar?'آراء وتجارب كافو':'KIND WORDS & CAVO MOMENTS'}</div><h2>{ar?<>حكايات حقيقية.<br/><em>مطابخ حقيقية.</em></>:<>Real stories.<br/><em>Real kitchens.</em></>}</h2><p className="reviews-intro">{ar?'لحظات وآراء من عملاء اختاروا كافو.':'A few moments and messages shared by the people who chose CAVO.'}</p><div className="review-wrap"><button className="review-arrow review-prev" aria-label={ar?'السابق':'Previous'} onClick={e=>slide(e,-1)}><ChevronLeft/></button><button className="review-arrow review-next" aria-label={ar?'التالي':'Next'} onClick={e=>slide(e,1)}><ChevronRight/></button><div className="review-grid">{reviews.map((video,index)=><article className="review-card" key={video}><video controls playsInline preload="none" aria-label={ar?`فيديو تجربة عميل مع مطبخ كافو المخصص ${index+1}`:`Customer review of a custom CAVO kitchen, video ${index+1}`} poster={showPosters?`/${video.replace('reviews/','posters/').replace('.mp4','.webp')}`:undefined} width="1080" height="1920"><source src={`${media}/${video}`} type="video/mp4"/>{ar?'المتصفح لا يدعم تشغيل الفيديو.':'Your browser does not support video playback.'}</video><span>{ar?`٠${index+1} · مطابخ كافو`:`${String(index+1).padStart(2,"0")} · CAVO KITCHEN`}</span></article>)}</div></div></section>
   <PricingForm ar={ar}/>
  </main>
  <footer className="footer">
   <div className="footer-top"><a className="footer-brand" href="#home"><img src="/cavo-logo-336.webp" alt="CAVO Kitchen logo" width="83" height="44" loading="lazy"/></a><nav className="footer-links" aria-label={ar?'روابط سريعة':'Footer'}><a href="#about">{ar?'عن كافو':'About'}</a><a href="#projects">{ar?'مشاريعنا':'Projects'}</a><a href="#process">{ar?'خطواتنا':'Our process'}</a><a href="#pricing">{ar?'التسعير':'Pricing'}</a><a href="#reviews">{ar?'آراء العملاء':'Reviews'}</a></nav></div>
   <div className="footer-branches">
    <a className="branch-card" href={kernelMap} target="_blank" rel="noreferrer"><MapPin/><span className="branch-label">{ar?'معرضنا':'OUR SHOWROOM'}</span><strong>{ar?'كيرنل بيزنس مول':'Kernel Business Mall'}</strong><em>{ar?'القاهرة الجديدة، القاهرة':'New Cairo, Cairo'}</em><ArrowUpRight className="branch-go"/></a>
    <a className="branch-card branch-card-new" href={centradaMap} target="_blank" rel="noreferrer"><MapPin/><span className="branch-label">{ar?'فرع جديد · قريبًا':'NEW BRANCH · OPENING SOON'}</span><strong>{ar?'سنترادا هاب مول':'Centrada Hub Mall'}</strong><em>{ar?'الشيخ زايد، الجيزة':'Sheikh Zayed, Giza'}</em><ArrowUpRight className="branch-go"/></a>
   </div>
   <div className="footer-bottom"><div className="footer-social"><a href={instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram/></a><a href={facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook/></a><a className="footer-phone" href="tel:+201066310211" dir="ltr"><Phone size={16}/>0106 631 0211</a><a className="footer-whatsapp" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={16}/>{ar?'تواصل عبر واتساب':'Chat on WhatsApp'}</a></div><small>© {new Date().getFullYear()} CAVO · {ar?'تطوير':'Built by'} ENG.Moaz · <a href="https://wa.me/201128220781" target="_blank" rel="noreferrer">{ar?'راسل معاذ على واتساب':'Message Moaz on WhatsApp'}</a></small></div>
  </footer><button type="button" className="pricing-fab" onClick={()=>setPopup(true)}>{ar?'اطلب تسعير مبدئي':'Get a free price'} <ArrowUpRight size={15}/></button>{popup&&<PricingForm ar={ar} modal onClose={()=>setPopup(false)}/>}<a className="whatsapp-float" href={whatsapp} target="_blank" rel="noreferrer" aria-label="Chat with CAVO on WhatsApp"><MessageCircle/></a>
 </div>;
}
export default App;

