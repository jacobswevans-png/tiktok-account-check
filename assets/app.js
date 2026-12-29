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
  $("display-name").textContent=title||"@"+username;
  $("handle").textContent=username?"@"+username:"";
  $("status-title").textContent=kind==="good"?"Public profile found":kind==="private"?"Private account":kind==="bad"?"This account is banned":"Unable to verify account status";
  $("status-copy").textContent=copy;
}

function resetProfile(username){
  $("profile-details").hidden=true;
  $("bio").hidden=true;
  $("bio").textContent="";
  $("followers").textContent="—";
  $("following").textContent="—";
  $("likes").textContent="—";
  $("videos").textContent="—";
  $("avatar").replaceChildren(document.createTextNode("♪"));
  $("display-name").textContent="@"+username;
  $("handle").textContent="@"+username;
  $("profile-link").href="https://www.tiktok.com/@"+encodeURIComponent(username);
  $("profile-link").hidden=false;
}

async function getTikTokProfile(username){
  const endpoint="https://www.tiktok.com/api/user/detail/?aid=1988&uniqueId="+encodeURIComponent(username);
  const response=await fetch(endpoint,{headers:{"Accept":"application/json"}});
  if(!response.ok) throw new Error("Profile detail endpoint unavailable");
  const payload=await response.json();
  const info=payload?.userInfo;
  const user=info?.user;
  if(user?.uniqueId) return {type:"detail",user,stats:info.stats||{}};
  throw new Error("No profile details returned");
}

async function getTikTokOEmbed(username){
  const profileUrl="https://www.tiktok.com/@"+encodeURIComponent(username);
  const endpoint="https://www.tiktok.com/oembed?url="+encodeURIComponent(profileUrl);
  const response=await fetch(endpoint,{headers:{"Accept":"application/json"}});
  if(!response.ok) throw new Error("TikTok oEmbed lookup unavailable");
  const data=await response.json();
  if(data?.author_name||data?.author_url||data?.title){
    return {type:"oembed",data};
  }
  throw new Error("No public profile metadata returned");
}

function showAvatar(url){
  if(!url) return;
  const img=document.createElement("img");
  img.src=url;
  img.alt="TikTok profile picture";
  img.referrerPolicy="no-referrer";
  $("avatar").replaceChildren(img);
}

function renderDetailedProfile(profile,username){
  const {user,stats}=profile;
  const handle=user.uniqueId||username;
  $("display-name").textContent=user.nickname||handle;
  $("handle").textContent="@"+handle;
  showAvatar(user.avatarLarger||user.avatarMedium||user.avatarThumb);
  if(user.privateAccount===true||user.isPrivate===true){
    $("profile-details").hidden=true;
    $("bio").hidden=true;
    showResult("private",user.nickname||handle,"TikTok identifies this as a private account. This checker does not access private videos, restricted follower lists, or other private information.",handle);
    return;
  }
  $("followers").textContent=number(stats.followerCount);
  $("following").textContent=number(stats.followingCount);
  $("likes").textContent=number(stats.heartCount);
  $("videos").textContent=number(stats.videoCount);
  $("profile-details").hidden=false;
  if(user.signature){
    $("bio").textContent=user.signature;
    $("bio").hidden=false;
  }
  showResult("good",user.nickname||handle,"TikTok returned public profile information. This confirms the profile is reachable, but cannot establish whether another person has blocked you.",handle);
}

function renderOEmbedProfile(profile,username){
  const data=profile.data;
  const displayName=data.author_name||data.title||username;
  $("display-name").textContent=displayName;
  $("handle").textContent="@"+username;
  showAvatar(data.thumbnail_url);
  $("profile-details").hidden=true;
  $("bio").hidden=true;
  showResult("good",displayName,"TikTok's public embed service returned profile metadata. Detailed statistics and privacy status were not provided, so this result cannot confirm whether the account is private or whether anyone has blocked you.",username);
}

form.addEventListener("submit",async event=>{
  event.preventDefault();
  const username=input.value.trim().replace(/^@/,"");
  if(!/^[a-zA-Z0-9._]{2,24}$/.test(username)){
    resetProfile("");
    showResult("warn","Invalid username","Use 2–24 letters, numbers, periods or underscores.","");
    return;
  }

  button.disabled=true;
  button.querySelector("span").textContent="Checking…";
  resetProfile(username);
  showResult("warn","Looking up @"+username,"Trying TikTok's profile information services…",username);

  try{
    try{
      const profile=await getTikTokProfile(username);
      renderDetailedProfile(profile,username);
    }catch(detailError){
      const profile=await getTikTokOEmbed(username);
      renderOEmbedProfile(profile,username);
    }
  }catch(error){
    showResult("warn","Lookup unavailable","TikTok did not provide information that this website can verify. The account may be private, unavailable, renamed, deleted, restricted, or the lookup may be blocked. This is not proof of a ban. Open the profile directly on TikTok to check it.",username);
  }finally{
    button.disabled=false;
    button.querySelector("span").textContent="Check account";
  }
});