"use strict";
// Only the latest public, stable CashTracker APK release from its official repository.
(function(root){
 const repo="drkarimelshenawy/CashTracker";
 const api="https://api.github.com/repos/"+repo+"/releases?per_page=30";
 function parse(release){
  if(!release||release.draft||release.prerelease||typeof release.tag_name!=="string")return null;
  const match=/^v(\d+\.\d+\.\d+)$/.exec(release.tag_name);
  if(!match||!Array.isArray(release.assets)||!Number.isFinite(Date.parse(release.published_at)))return null;
  const version=match[1], name="CashTracker-"+version+".apk";
  const url="https://github.com/"+repo+"/releases/download/"+release.tag_name+"/"+name;
  const asset=release.assets.find(a=>a.name===name&&a.state==="uploaded"&&a.browser_download_url===url&&Number.isSafeInteger(a.size)&&a.size>0);
  if(!asset)return null;
  const size=(asset.size/1000000).toFixed(1)+" MB";
  return {version,date:new Date(release.published_at).toISOString().slice(0,10),publishedAt:release.published_at,size,downloads:[{label:"APK",size,url}]};
 }
 function normalize(list){
  if(!Array.isArray(list))throw Error("Invalid release response");
  const unique=new Map();
  for(const r of list){const record=parse(r);if(record&&!unique.has(record.version))unique.set(record.version,record);}
  const descendingVersion=(a,b)=>{
    const left=a.version.split(".").map(BigInt),right=b.version.split(".").map(BigInt);
    for(let i=0;i<3;i++){if(left[i]!==right[i])return left[i]>right[i]?-1:1;}
    return Date.parse(b.publishedAt)-Date.parse(a.publishedAt);
  };
  return [...unique.values()].sort(descendingVersion).slice(0,1);
 }
 async function refresh(fetcher=root.fetch){
  const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),7000);
  try {
   const response=await fetcher(api,{headers:{Accept:"application/vnd.github+json"},signal:controller.signal,cache:"no-store"});
   if(!response.ok)throw Error("Release lookup failed");
   const records=normalize(await response.json());
   if(!records.length)throw Error("No verified APK release");
   return records;
  } finally {clearTimeout(timer);}
 }
 root.AppRomaGitHubReleases={parse,normalize,refresh};
 if(typeof module!=="undefined")module.exports=root.AppRomaGitHubReleases;
})(typeof window!=="undefined"?window:globalThis);
