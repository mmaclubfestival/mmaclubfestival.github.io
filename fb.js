/* Base partagée Firebase : même interface que l'ancienne base (collection().onSnapshot, doc().set/delete) */
(function(){
  const cfg=window.FB_CONFIG;
  if(!cfg||!cfg.apiKey||!window.firebase){window.FBDB=async()=>null;return}
  firebase.initializeApp(cfg);
  const auth=firebase.auth(),fs=firebase.firestore();
  const ready=new Promise(r=>{let done=false;auth.onAuthStateChanged(u=>{if(u){if(!done){done=true;r(u)}}else auth.signInAnonymously().catch(e=>{console.warn('auth',e);if(!done){done=true;r(null)}})})});
  const wrap=qs=>({docs:qs.docs.map(d=>({id:d.id,data:()=>d.data()}))});
  const api=Object.freeze({
    collection:c=>({onSnapshot:(f,err)=>fs.collection(c).onSnapshot(qs=>f(wrap(qs)),e=>err&&err(e))}),
    doc:p=>({set:d=>fs.doc(p).set(d),delete:()=>fs.doc(p).delete()})
  });
  window.FBDB=async()=>{const u=await ready;return u?api:null};
  window.fbUser=()=>auth.currentUser;
  window.fbLogin=async()=>{try{await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());location.reload()}catch(e){alert('Connexion impossible : '+(e.message||e))}};
  window.fbLogout=async()=>{await auth.signOut();location.reload()};
})();
