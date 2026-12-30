const express=require('express'),fs=require('fs'),crypto=require('crypto'),sharp=require('sharp')
const app=express()
const token=()=>crypto.randomBytes(24).toString('hex')
const hosted = !!process.env.VERCEL
let key = process.env.OWNER_KEY
if (!hosted) {
  if (!key && !fs.existsSync('owner-key.txt')) fs.writeFileSync('owner-key.txt', token(), {mode:0o600})
  key ||= fs.readFileSync('owner-key.txt','utf8').trim()
  fs.mkdirSync('public/uploads',{recursive:true})
}
let data = !hosted && fs.existsSync('data.json')
  ? JSON.parse(fs.readFileSync('data.json','utf8'))
  : require('./catalog.json')
app.use(express.static('public'))
const storefront = fs.readFileSync(require('node:path').join(__dirname, 'storefront.html'), 'utf8')
app.get('/', (_, res) => res.type('html').send(storefront))
app.get('/index.html', (_, res) => res.redirect(308, '/'))
app.get('/api',(_,r)=>r.set('Cache-Control','no-store').json({...data,readOnly:hosted}))
app.get('/api/gallery',require('./gallery'))
app.use('/api',(q,r,next)=>!hosted&&key&&q.get('Authorization')==='Bearer '+key?next():r.sendStatus(401))
app.post('/api/login',(_,r)=>r.sendStatus(200))
app.post('/api/image',express.raw({type:'image/*',limit:'10mb'}),async(q,r)=>{
const path='/uploads/'+token()+'.webp'
try{await sharp(q.body,{limitInputPixels:50000000}).rotate().resize(1200,1200,{fit:'inside',withoutEnlargement:true}).webp().toFile('public'+path);r.send(path)}catch{r.sendStatus(400)}
})
app.put('/api',express.json({limit:'2mb'}),(q,r)=>{
const d=q.body
if(d)delete d.readOnly
if(typeof d?.email!=='string'||!Array.isArray(d.items)||!d.items.every(i=>i.name&&i.category&&(i.price===null||Number.isFinite(i.price)&&i.price>=0)&&/^\/((?:uploads|instagram)\/)?[\w-]+\.webp$/.test(i.image)))return r.sendStatus(400)
fs.writeFileSync('data.json.tmp',JSON.stringify(d,null,2))
fs.renameSync('data.json.tmp','data.json')
data=d;r.sendStatus(200)
})
module.exports=app
if(require.main===module)app.listen(process.env.PORT||3000,'127.0.0.1')
