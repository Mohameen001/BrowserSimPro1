export default async function handler(req,res){
 if(req.method!=="POST"){res.setHeader("Allow","POST");return res.status(405).json({error:"Method not allowed"});}
 const base=process.env.RUNNER_URL?.replace(/\/+$/,""),key=process.env.RUNNER_API_KEY;
 if(!base||!key)return res.status(503).json({error:"Runner not connected. Set RUNNER_URL and RUNNER_API_KEY in Vercel environment variables."});
 try{const r=await fetch(base+"/api/jobs",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+key},body:JSON.stringify(req.body||{})});const body=await r.text();res.status(r.status).setHeader("Content-Type",r.headers.get("content-type")||"application/json");return res.send(body);}
 catch{return res.status(502).json({error:"Could not reach the Playwright runner. Check its hosting and RUNNER_URL."});}
}