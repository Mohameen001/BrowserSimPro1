const {chromium,firefox,webkit,devices}=require("playwright");
const {URL}=require("url");
const profiles={
 windows:{userAgent:"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36",viewport:{width:1365,height:768}},
 linux:{userAgent:"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36",viewport:{width:1365,height:768}},
 android:{...devices["Pixel 7"],viewport:{width:412,height:915},isMobile:true,hasTouch:true}
};
const speeds={fast:{latency:0,downloadThroughput:-1,uploadThroughput:-1},normal:{latency:100,downloadThroughput:1500000,uploadThroughput:750000},slow:{latency:400,downloadThroughput:250000,uploadThroughput:100000}};
function target(raw){
 let u;try{u=new URL(raw)}catch{throw Error("Invalid URL")};
 if(!["http:","https:"].includes(u.protocol))throw Error("Only HTTP/HTTPS targets allowed");
 const allow=(process.env.TARGET_ALLOWLIST||"").split(",").map(x=>x.trim().toLowerCase()).filter(Boolean);
 if(!allow.length||!allow.includes(u.hostname.toLowerCase()))throw Error("Target hostname is not in TARGET_ALLOWLIST");
 return u.toString();
}
async function runTest(input,log=()=>{}){
 const url=target(input.url),profile=profiles[input.os],speed=speeds[input.speed],name=input.browser;
 const engine={chrome:chromium,edge:chromium,firefox,webkit}[name];
 if(!profile||!speed||!engine)throw Error("Invalid test configuration");
 if(name==="edge"&&process.platform!=="win32")throw Error("Edge requires a Windows runner with Microsoft Edge installed");
 const proxy=process.env.PROXY_SERVER?{server:process.env.PROXY_SERVER,username:process.env.PROXY_USERNAME||undefined,password:process.env.PROXY_PASSWORD||undefined}:undefined;
 let browser;
 try{
  log("Launching "+name+" / "+input.os);
  browser=await engine.launch({headless:true,...(name==="edge"?{channel:"msedge"}:{}),...(proxy?{proxy}:{})});
  const context=await browser.newContext({userAgent:profile.userAgent,viewport:profile.viewport,isMobile:!!profile.isMobile,hasTouch:!!profile.hasTouch,deviceScaleFactor:profile.deviceScaleFactor||1});
  const page=await context.newPage();
  if(name==="chrome"||name==="edge"){
   const cdp=await context.newCDPSession(page);await cdp.send("Network.enable");await cdp.send("Network.emulateNetworkConditions",{offline:false,...speed});
  }else if(speed.latency)await context.route("**/*",async r=>{await new Promise(x=>setTimeout(x,speed.latency));await r.continue()});
  const started=Date.now();log("Navigating to "+url);
  const response=await page.goto(url,{waitUntil:"domcontentloaded",timeout:45000});
  const result={requestedUrl:url,finalUrl:page.url(),title:await page.title(),httpStatus:response?response.status():null,loadTimeMs:Date.now()-started,browser:name,profile:input.os,speed:input.speed,testedAt:new Date().toISOString()};
  await context.close();return result;
 }finally{if(browser)await browser.close()}
}
module.exports={runTest};
