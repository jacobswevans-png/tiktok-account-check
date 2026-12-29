const form=document.getElementById("lookup-form");
const input=document.getElementById("username");
const button=document.getElementById("check-button");
const result=document.getElementById("result");
const $=id=>document.getElementById(id);
const number=value=>{const n=Number(value||0);return n.toLocaleString("en-GB");};
function showResult(kind,title,copy,username){
  result.hidden=false;
  $("result-chip").className="status-chip "+kind;
  $("result-chip").textContent=kind==="good"?"PROFILE FOUND":kind==="private"?"PRIVATE ACCOUNT":kind==="bad"?"OFFICIAL BAN NOTICE":"UNCONFIRMED";
  $("display-name").textContent=title==="Profile lookup"?"@"+username:title;
  $("handle").textContent="@"+username;
  $("status-title").textContent=kind==="good"?"Public profile found":kind==="private"?"Private account":kind==="bad"?"This account is banned":"Unable to verify account status";
  $("status-copy").textContent=copy;
}
form.addEventListener("submit",async event=>{
  event.preventDefault();
  const username=input.value.trim().replace(/^@/,"");
  if(!/^[a-zA-Z0-9._]{2,24}$/.test(username)){
    result.hidden=false;showResult("warn","Invalid username","Use 2–24 letters, numbers, periods or underscores.","");return;
  }
  button.disabled=true;button.querySelector("span").textContent="Checking…";
  result.hidden=false;$("profile-details").hidden=true;$("bio").hidden=true;
  $("avatar").textContent="♪";$("avatar").innerHTML="♪";
  $("profile-link").href="https://www.tiktok.com/@"+encodeURIComponent(username);
  $("profile-link").hidden=false;
  showResult("warn","Looking up @"+username,"Checking whether TikTok makes public profile information available…",username);
  try{
    const endpoint="https://www.tiktok.com/api/user/detail/?aid=1988&uniqueId="+encodeURIComponent(username);
    const response=await fetch(endpoint,{method:"GET",headers:{"Accept":"application/json"}});
    if(!response.ok) throw new Error("TikTok did not allow this public lookup.");
    const payload=await response.json();
    const info=payload?.userInfo;
    const user=info?.user;
    if(user?.uniqueId){
      $("display-name").textContent=user.nickname||user.uniqueId;
      $("handle").textContent="@"+user.uniqueId;
      if(user.avatarLarger){$("avatar").innerHTML="";const img=document.createElement("img");img.src=user.avatarLarger;img.alt="Profile picture";$("avatar").appendChild(img);}
      const isPrivate=user.privateAccount===true||user.isPrivate===true;
      if(isPrivate){
        $("profile-details").hidden=true;
        $("bio").hidden=true;
        showResult("private",user.nickname||user.uniqueId,"TikTok identifies this as a private account. The checker can confirm the profile is reachable, but it cannot access private videos, restricted follower lists, or other private information.",username);
      }else{
        const stats=info.stats||{};
        $("followers").textContent=number(stats.followerCount);
        $("following").textContent=number(stats.followingCount);
        $("likes").textContent=number(stats.heartCount);
        $("videos").textContent=number(stats.videoCount);
        $("profile-details").hidden=false;
        if(user.signature){$("bio").textContent=user.signature;$("bio").hidden=false;}
        showResult("good",user.nickname||user.uniqueId,"The public profile was returned by TikTok. This means the profile is currently reachable; it does not prove whether another person has blocked you.",username);
      }
    }else{
      showResult("warn","Profile not confirmed","TikTok did not return a public profile. This does not prove the account is banned: it may be unavailable, restricted, renamed, deleted, or blocked from public lookup.",username);
    }
  }catch(error){
    showResult("warn","Lookup unavailable","TikTok may block browser-based requests or require additional access. No ban conclusion can be made from this result. Open the profile on TikTok to check it directly.",username);
  }finally{
    button.disabled=false;button.querySelector("span").textContent="Check account";
  }
});