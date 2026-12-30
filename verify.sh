#!/bin/sh
# No credentials are displayed. Performs read-only checks from the app container.
set -eu
cd "$(dirname "$0")"
docker compose config -q
docker compose exec -T app node --input-type=module <<'JS'
import assert from "node:assert/strict"
const e=process.env
async function get(url,label,headers={}){
 const res=await fetch(url,{headers,signal:AbortSignal.timeout(15000),redirect:"error"})
 if(!res.ok)throw Error(label+" returned "+res.status)
 return res
}
const me=await (await get("http://127.0.0.1:3000/api/me","Session")).json()
assert.ok(me.production && !me.guestAI && !me.email,"Unexpected production session settings")
if(e.HOSTED_AUTH==="google") assert.ok(me.googleOnly && me.google && !me.mail && !me.verifyEmail,"Check Google learner sign-in")
else assert.ok(!me.googleOnly && me.mail && me.verifyEmail,"Check verification mail")
assert.equal(me.provider,e.GROQ_API_KEY?"Groq":"Offline")
console.log("Session, provider and email verification settings passed")
if(e.ADMIN_EMAIL)assert.ok(me.staffMfa,"Staff MFA must be enabled")
await get(e.APP_URL+"/healthz","Public HTTPS health")
await get(e.APP_URL+"/readyz","Database, storage and build readiness")
const app=await get(e.APP_URL+"/app","Application")
assert.match(app.headers.get("x-robots-tag")||"",/noindex/)
const sitemap=await (await get(e.APP_URL+"/sitemap.xml","Sitemap")).text()
assert.ok(sitemap.includes("<loc>"+e.APP_URL+"/ielts</loc>"))
const robots=await (await get(e.APP_URL+"/robots.txt","Robots")).text()
assert.ok(robots.includes(e.SEARCH_INDEX==="1"?"Sitemap: "+e.APP_URL+"/sitemap.xml":"Disallow: /"))
console.log("HTTPS, health, private shell and sitemap passed")
if(e.GROQ_API_KEY){
const models=await (await get("https://api.groq.com/openai/v1/models","Groq API",{Authorization:"Bearer "+e.GROQ_API_KEY})).json()
for (const name of ["openai/gpt-oss-20b","whisper-large-v3-turbo"])assert.ok(models.data.some(m=>m.id===name),"Check model availability for "+name)
console.log("Groq key and model listing passed. Test one real tutor answer next.")
}
console.log(me.googleOnly?"Test Google consent with an allowed account.":"Test verification and recovery mail with a real inbox.")
JS
