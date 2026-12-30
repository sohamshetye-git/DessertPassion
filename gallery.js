const fallback=require('./posts.json').slice(0,6)
let cache,until=0
module.exports=async(_,res)=>{
 const token=process.env.INSTAGRAM_ACCESS_TOKEN
 if(token&&Date.now()>until){
  until=Date.now()+300000
  try{
   const response=await fetch('https://graph.instagram.com/me/media?fields=username,media_url,thumbnail_url,media_type,permalink,caption&limit=6',{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(7000)})
   const {data}=await response.json()
   const posts=data.filter(x=>x.username==='_dessert.passion'&&x.permalink.startsWith('https://www.instagram.com/')).map(x=>({url:x.permalink,image:x.media_type==='VIDEO'?x.thumbnail_url:x.media_url,alt:x.caption?.slice(0,140)||'Dessert Passion'})).filter(x=>x.image?.startsWith('https://'))
   if(!posts.length)throw Error()
   cache=posts;until=Date.now()+1800000
  }catch{cache=null;console.warn('Instagram unavailable. Check account permissions and token.')}
 }
 res.json(cache||fallback)
}
