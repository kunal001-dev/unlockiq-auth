'use strict'
const $=q=>document.querySelector(q)
const params=new URLSearchParams(location.hash.slice(1))
history.replaceState(null,'',location.pathname)
const reset=params.get('type')==='recovery'
const hash=params.get('token_hash'),access=params.get('access_token')
const title=$('h1'),description=$('p'),button=$('button'),back=$('a'),password=$('input')
back.onclick=()=>{ $('footer').textContent='If UnlockIQ did not open, launch it on your Android device and sign in. You can close this page.' }
function expired(){
 title.textContent='This link is no longer valid'
 description.textContent='It may have expired or already been used. Try signing in, or request a new link from UnlockIQ.'
 button.hidden=$('label').hidden=true
 back.hidden=false
}
async function submit(){
 if(reset && password.value.length<8){description.textContent='Use at least eight characters.';return}
 button.disabled=true
 try{
  const r=await fetch('https://inxtsaauutpsznqoepfr.supabase.co/functions/v1/account-confirm',{
   method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',
   body:JSON.stringify({hash,access,type:reset?'recovery':'email',password:reset?password.value:undefined})})
  if(r.status>=500||r.status===429)throw Error()
  if(!r.ok||!(await r.json()).verified)return expired()
  title.textContent=reset?'Password updated':'Email verified successfully!'
  description.textContent=reset?'Sign in to UnlockIQ with your new password.':"Your UnlockIQ account is verified. You're ready to start your learning journey."
  $('#icon').textContent='\u2713'
  button.hidden=$('label').hidden=true
  password.value=''
  back.hidden=false
 }catch{description.textContent='Unable to reach UnlockIQ. Please retry shortly.'}
 finally{button.disabled=false}
}
if(params.has('error'))expired()
else if(hash||access){
 back.hidden=true
 button.hidden=false
 button.onclick=submit
 if(reset){
  $('label').hidden=false
  title.textContent='Reset your password'
  description.textContent='Choose a new password with at least eight characters.'
  button.textContent='Update password'
 }else{
  title.textContent='Confirm your email'
  description.textContent='Continue to verify your UnlockIQ account.'
  if(access)submit()
 }
}
