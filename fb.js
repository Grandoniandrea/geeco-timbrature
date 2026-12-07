// Collega l'app a Firebase: accesso con email e password, database Firestore, salvataggio del PDF.
// Espone a index.html le stesse funzioni che usava nella versione Claude (db, user, downloads).
import {initializeApp,deleteApp} from 'fb/app';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut,sendPasswordResetEmail,createUserWithEmailAndPassword,updateProfile} from 'fb/auth';
import {initializeFirestore,doc,collection,getDoc,getDocs,setDoc,deleteDoc,onSnapshot} from 'fb/firestore';

const $=s=>document.querySelector(s);
const conf=window.GEECO_FIREBASE||{};
const resolveCtx=window.__geecoResolve;

// Ora dei server: legge l'intestazione Date della risposta del sito (non dipende dall'orologio del telefono).
// Il database poi rifiuta comunque le timbrature con un'ora diversa di oltre 2 minuti da quella vera.
window.geecoServerTime=async()=>{
  const t0=Date.now();
  const r=await fetch(location.pathname+'?ora='+t0,{method:'HEAD',cache:'no-store'});
  const d=Date.parse(r.headers.get('date')||'');
  if(!r.ok&&r.status!==304||!d)throw new Error('ora non disponibile');
  return d+500+(Date.now()-t0)/2;
};

function loginMsg(t,bad){const m=$('#lgMsg');m.textContent=t||'';m.classList.toggle('bad',!!bad)}
function showLogin(on){$('#login').hidden=!on;document.body.classList.toggle('locked',on)}

if(!conf.apiKey||/INSERISCI/.test(conf.apiKey)){
  showLogin(true);$('#lgForm').hidden=true;
  loginMsg('Manca la configurazione di Firebase: compila il file firebase-config.js come spiegato in LEGGIMI.md.',true);
  resolveCtx(null);
}else boot();

function boot(){
  const app=initializeApp(conf),auth=getAuth(app),fs=initializeFirestore(app,{ignoreUndefinedProperties:true});
  const err=e=>{const c=e&&e.code||'';const x=new Error(e&&e.message||c);x.code=c==='permission-denied'?'invalid_argument':c==='resource-exhausted'?'quota_exceeded':c;return x};
  const sd=s=>({id:s.id,exists:s.exists(),data:()=>s.data(),metadata:{fromCache:s.metadata.fromCache}});
  const sc=s=>({docs:s.docs.map(sd),metadata:{fromCache:s.metadata.fromCache}});
  const db={
    doc(p){const r=doc(fs,p);return{
      get:()=>getDoc(r).then(sd,e=>{throw err(e)}),
      set:d=>setDoc(r,d).catch(e=>{throw err(e)}),
      delete:()=>deleteDoc(r).catch(e=>{throw err(e)}),
      onSnapshot:(n,ko)=>onSnapshot(r,s=>n(sd(s)),e=>ko&&ko(err(e)))}},
    collection(p){const r=collection(fs,p);return{
      get:()=>getDocs(r).then(sc,e=>{throw err(e)}),
      onSnapshot:(n,ko)=>onSnapshot(r,s=>n(sc(s)),e=>ko&&ko(err(e)))}}
  };

  // Crea l'account di un'altra persona senza far uscire l'amministratore: usa una seconda istanza di Firebase.
  async function createAccount(email,password,name){
    const sec=initializeApp(conf,'crea-'+Date.now()),sa=getAuth(sec);
    try{const c=await createUserWithEmailAndPassword(sa,email,password);if(name)await updateProfile(c.user,{displayName:name}).catch(()=>{});return c.user.uid}
    catch(e){throw Object.assign(new Error(e.message),{code:e.code})}
    finally{await signOut(sa).catch(()=>{});await deleteApp(sec).catch(()=>{})}
  }
  const resetPassword=email=>sendPasswordResetEmail(auth,email).catch(e=>{throw Object.assign(new Error(e.message),{code:e.code})});

  const downloads={async save({filename,data}){
    const blob=data instanceof Blob?data:new Blob([data],{type:'application/pdf'});
    const file=new File([blob],filename,{type:blob.type||'application/pdf'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      try{await navigator.share({files:[file],title:filename});return{status:'saved',shared:true}}
      catch(e){
        if(e.name==='AbortError')throw{code:'declined'};
        if(e.name==='NotAllowedError')throw{code:'needs_tap',retry:()=>navigator.share({files:[file],title:filename})};
      }
    }
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    return{status:'saved'};
  }};

  $('#lgForm').addEventListener('submit',async ev=>{
    ev.preventDefault();const b=$('#lgGo');b.disabled=true;loginMsg('Accesso in corso…');
    try{await signInWithEmailAndPassword(auth,$('#lgEmail').value.trim(),$('#lgPass').value)}
    catch(e){const c=e.code||'';loginMsg(/invalid-credential|wrong-password|user-not-found|invalid-email/.test(c)?'Email o password sbagliate.':c==='auth/too-many-requests'?'Troppi tentativi: riprova tra qualche minuto.':c==='auth/network-request-failed'?'Nessuna connessione a internet.':'Accesso non riuscito, riprova.',true)}
    finally{b.disabled=false}
  });
  $('#lgReset').addEventListener('click',async()=>{
    const em=$('#lgEmail').value.trim();if(!em){loginMsg('Scrivi prima la tua email, poi premi di nuovo.',true);return}
    try{await sendPasswordResetEmail(auth,em);loginMsg(`Se ${em} ha un accesso, riceverà un'email per scegliere una nuova password. Controlla anche lo spam.`)}
    catch(e){loginMsg('Non riesco a inviare l\'email: controlla l\'indirizzo.',true)}
  });
  $('#lgOut').addEventListener('click',()=>signOut(auth).then(()=>location.reload()));
  $('#logout').addEventListener('click',()=>signOut(auth).then(()=>location.reload()));

  let started=false;
  onAuthStateChanged(auth,async u=>{
    if(!u){if(started)location.reload();showLogin(true);loginMsg('');$('#lgForm').hidden=false;$('#lgOut').hidden=true;return}
    if(started)return;
    loginMsg('Controllo il tuo accesso…');$('#lgForm').hidden=true;
    let isAdmin=false,isOwner=false;
    try{const a=await getDoc(doc(fs,'admins/'+u.uid));isAdmin=a.exists();isOwner=!!a.data()?.owner}catch(e){}
    if(!isAdmin){
      // Primo accesso in assoluto: chi entra per primo diventa il titolare.
      try{const o=await getDoc(doc(fs,'meta/owner'));
        if(!o.exists()){await setDoc(doc(fs,'meta/owner'),{uid:u.uid,email:u.email||'',at:Date.now()});
          await setDoc(doc(fs,'admins/'+u.uid),{owner:1,name:u.displayName||(u.email||'').split('@')[0],email:u.email||'',at:Date.now(),by:u.uid});isAdmin=isOwner=true}}
      catch(e){}
    }
    if(!isAdmin){
      let ok=false;try{ok=(await getDoc(doc(fs,'staff/'+u.uid))).exists()}catch(e){}
      if(!ok){loginMsg(`L'account ${u.email} non è ancora attivo. Chiedi all'amministratore di abilitarti.`,true);$('#lgOut').hidden=false;return}
    }
    started=true;showLogin(false);
    const name=u.displayName||(u.email||'').split('@')[0];
    const user={
      id:async()=>u.uid,canEdit:async()=>isAdmin,can:async()=>true,
      profiles:async ids=>Object.fromEntries((ids||[]).filter(i=>i===u.uid).map(i=>[i,{name}])),
      email:u.email||'',owner:isOwner,createAccount,resetPassword
    };
    resolveCtx({db,user,downloads});
  });
}
