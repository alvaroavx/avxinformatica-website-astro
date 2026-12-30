// Sin cookies, almacenamiento ni transporte de red. Solo dimensiones enumeradas.
const utm=new URLSearchParams(location.search)
const sources=['wmd','barriobisquertt','fundacion_queltehue']
const source=utm.get('utm_source')||''
const host=document.referrer?new URL(document.referrer).hostname:''
const channel=sources.includes(source)&&utm.get('utm_campaign')==='portfolio_avx'?'portfolio':
  utm.has('utm_campaign')||utm.has('gclid')?'campaign':
  !host?'direct':/(^|\.)(google|bing|duckduckgo)\./.test(host)?'organic':
  /(^|\.)(instagram|facebook|linkedin|tiktok|x)\.com$/.test(host)?'social':'referral'
const allowed=['contact_view','email_open','email_copy','form_start','form_accepted','form_error','page_view']
function record(event:string){
  if(!allowed.includes(event))return
  window.dispatchEvent(new CustomEvent('avx-measure',{detail:{event,channel,source:channel==='portfolio'?source:channel}}))
}
document.addEventListener('avx-contact',event=>record((event as CustomEvent).detail))
document.addEventListener('click',e=>{
  if(e.target instanceof Element && e.target.closest('a[href^="mailto:"]'))record('email_open')
})
const contact=document.querySelector('#contacto')
if(contact && 'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)){record('contact_view');observer.disconnect()}
  })
  observer.observe(contact)
}
record('page_view')
