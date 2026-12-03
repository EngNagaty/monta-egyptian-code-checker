(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.EgyptAudit=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const clone=value=>JSON.parse(JSON.stringify(value));
 function canonical(value){
   if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';
   if(value&&typeof value==='object')return '{'+Object.keys(value).sort().map(key=>JSON.stringify(key)+':'+canonical(value[key])).join(',')+'}';
   return JSON.stringify(value);
 }
 async function digest(value){
   const bytes=await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonical(value)));
   return [...new Uint8Array(bytes)].map(b=>b.toString(16).padStart(2,'0')).join('');
 }
 async function verify(entries){
   if(!Array.isArray(entries))return {valid:false,index:0};
   let previous='';
   for(let i=0;i<entries.length;i++){
     const entry=entries[i];
     if(!entry||entry.sequence!==i+1||entry.previous_hash!==previous||!entry.event||typeof entry.event!=='object')return {valid:false,index:i};
     const hash=await digest({sequence:entry.sequence,previous_hash:entry.previous_hash,event:entry.event});
     if(hash!==entry.hash)return {valid:false,index:i};previous=hash;
   }return {valid:true,count:entries.length};
 }
 function createLog(initial=[],persist=()=>{}){
   const entries=clone(initial);let failure=null;
   const ready=verify(entries).then(result=>{if(!result.valid)throw Error('Audit chain integrity failure');return result;});
   let queue=ready;
   function append(event){
     const frozen=clone(event);
     queue=queue.then(async()=>{
       const entry={sequence:entries.length+1,previous_hash:entries.length?entries[entries.length-1].hash:'',event:frozen};
       entry.hash=await digest(entry);entries.push(entry);persist(clone(entries));return clone(entry);
     }).catch(error=>{failure=error;throw error;});
     return queue;
   }
   async function snapshot(){await queue;if(failure)throw failure;return clone(entries);}
   return {ready,append,snapshot};
 }
 return {createLog,verify,fingerprint:digest};
});
