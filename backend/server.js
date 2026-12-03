const express=require("express"),cors=require("cors"),crypto=require("crypto");
const {runTest}=require("./runner");
const app=express(),jobs=new Map();
app.use(express.json({limit:"32kb"}));
app.use(cors({origin:process.env.FRONTEND_ORIGIN||true}));
function auth(req,res,next){
 const expected=process.env.API_KEY||"",given=(req.headers.authorization||"").replace(/^Bearer\\s+/i,"");
 const a=Buffer.from(given),b=Buffer.from(expected);
 if(!expected)return res.status(503).json({error:"API_KEY is not configured"});
 if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return res.status(401).json({error:"Invalid API key"});
 next();
}
app.get("/health",(_,res)=>res.json({ok:true,service:"BrowserSim Pro runner"}));
app.post("/api/jobs",auth,async(req,res)=>{
 const id=crypto.randomUUID(),job={id,status:"queued",logs:[],result:null,error:null,createdAt:new Date().toISOString()};
 jobs.set(id,job);while(jobs.size>100)jobs.delete(jobs.keys().next().value);
 res.status(202).json({id,status:job.status});
 const log=m=>{job.logs.push({at:new Date().toISOString(),message:String(m).slice(0,500)});if(job.logs.length>200)job.logs.shift()};
 job.status="running";
 try{job.result=await runTest(req.body||{},log);job.status="completed";log("Test completed")}
 catch(e){job.status="failed";job.error=e.message;log("Test failed: "+e.message)}
 job.finishedAt=new Date().toISOString();
});
app.get("/api/jobs/:id",auth,(req,res)=>{
 const job=jobs.get(req.params.id);
 if(!job)return res.status(404).json({error:"Job not found; in-memory job history clears on restart"});
 res.json(job);
});
app.listen(Number(process.env.PORT||3000),()=>console.log("BrowserSim runner listening"));
