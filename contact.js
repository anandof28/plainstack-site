/* Same-page success/error feedback; the only external request is the form submission. */
(() => {
  'use strict';
  const form=document.getElementById('contact-form');
  if(!form) return;
  const status=form.querySelector('[role="status"]');
  const button=form.querySelector('button[type="submit"]');
  const topic=form.querySelector('#contact-topic');
  document.querySelectorAll('[data-contact-topic]').forEach(link=>{
    link.addEventListener('click',()=>{
      const value=link.dataset.contactTopic;
      if(topic && Array.from(topic.options).some(option=>option.value===value)){topic.value=value;}
    });
  });
  let pending=false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if(pending || !form.reportValidity()) return;
    const body=new FormData(form);
    if(String(body.get('_gotcha')||'').trim()) {status.textContent='Please try again or email talk@plainstack.tech.'; return;}
    pending=true;button.disabled=true;status.textContent='Sending your message…';
    try {
      const response=await fetch(form.action,{method:'POST',body,headers:{Accept:'application/json'},signal:AbortSignal.timeout(15000)});
      const result=await response.json();
      if(!response.ok || result.ok!==true)throw new Error('Not accepted');
      form.reset();status.textContent='Thank you. Your message has been sent to Plainstack.';
    } catch {
      status.textContent='We could not confirm delivery. Please email talk@plainstack.tech or try again.';
    } finally {pending=false;button.disabled=false;}
  });
})();
