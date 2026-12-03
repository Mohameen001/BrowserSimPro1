export default async function handler(req,res){
 if(req.method!=="GET"){res.setHeader("Allow","GET");return res.status(405).json({error:"Method not allowed"});}
 const base=process.env.RUNNER_URL?.replace(/\/+$/,""),key=process.env.RUNNER_API_KEY,id=req.query.id;
 if(!base||!key)return res.status(503).json({error:"Runner not connected. Configure RUNNER_URL and RUNNER_API_KEY in Vercel."});
 try{const r=await fetch(base+"/api/jobs/"+encodeURIComponent(id),{headers:{Authorization:"Bearer "+key}});const body=await r.text();res.status(r.status).setHeader("Content-Type",r.headers.get("content-type")||"application/json");return res.send(body);}
 catch{return res.status(502).json({error:"Could not reach the Playwright runner."});}
}