import {lstat,mkdtemp,rename,rm} from 'node:fs/promises';
import {dirname,join} from 'node:path';

/** Use the learner-approved Vietnamese voice and a clearer dedicated voice for Korean listening. */
export const speechProfiles={
 vi:{engine:'edge',voice:'vi-VN-HoaiMyNeural',rate:'-5%',pitch:'-2Hz',volume:'-5%'},
 ko:{engine:'say',voice:'Yuna',rate:150},
 koListening:{engine:'edge',voice:'ko-KR-SunHiNeural',rate:'-8%',pitch:'+0Hz',volume:'+0%'},
};
export function profileFor(lang,listening=false){
 const code=lang.split('-')[0].toLowerCase();
 return code==='ko'&&listening?speechProfiles.koListening:speechProfiles[code];
}
export const profileKey=profile=>JSON.stringify({version:1,...profile});
export function needsGeneration(exists,savedProfile,profile){
 if(!exists)return true;
 if(savedProfile===profileKey(profile))return false;
 // Files made by the previous generator have no sidecar. Only its exact voice settings are safe to reuse.
 if(!savedProfile&&profile.engine==='say'&&((profile.voice==='Yuna'&&profile.rate===150)||(profile.voice==='Linh'&&profile.rate===170)))return false;
 return true;
}
/** Never delete or partially overwrite the last playable file when a network/encoder request fails. */
export async function replaceSpeechFile(target,produce){
 const work=await mkdtemp(join(dirname(target),'.speech-'));
 try{
  const staged=join(work,'audio.m4a');await produce(staged,work);
  const info=await lstat(staged);
  if(!info.isFile()||info.size===0||info.nlink!==1)throw new Error('Generated speech must be a nonempty regular file');
  await rename(staged,target);
 }finally{await rm(work,{recursive:true,force:true});}
}
