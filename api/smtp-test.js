import nodemailer from 'nodemailer';
import { timingSafeEqual,createHash } from 'node:crypto';
import { providers } from '../js/core/providers.js';

const digest=value=>createHash('sha256').update(value).digest();
const clean=(s,max=256)=>typeof s==='string' && s.length>0 && s.length<=max && !/[\x00-\x1f\x7f]/.test(s);
const mailbox=s=>clean(s,254) && /^[a-zA-Z0-9._+%-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(s);

export default async function smtpTest(req,res){
  res.setHeader('Cache-Control','no-store');
  const reply=(status,code)=>res.status(status).json({code});
  if(req.method!=='POST')return reply(405,'method');
  if(req.headers['content-type']?.split(';')[0]!=='application/json')return reply(415,'request');
  const {provider,port,mode,host,sender,name,replyTo,credentials,recipient}=req.body || {};
  if(typeof provider!=='string'||!Object.hasOwn(providers,provider)||!['verify','send'].includes(mode))
    return reply(400,'request');
  const config=providers[provider],env=process.env;
  const target=config.host||env.SMTP_HOST;
  const custom=provider==='custom';
  const serverPort=custom && port===Number(env.SMTP_PORT) && port>0 && port<=65535;
  if(!target || host!==target || !Number.isInteger(port) || !(config.ports.includes(port)||serverPort))
    return reply(400,'config');
  const authorized=()=>env.SMTP_TEST_TOKEN && timingSafeEqual(digest(req.headers.authorization||''),digest('Bearer '+env.SMTP_TEST_TOKEN));
  const send=mode==='send';
  let auth,to;
  if(send){
    if(!mailbox(sender)||(replyTo&&!mailbox(replyTo))||(name&&!clean(name,100)))return reply(400,'request');
    if(credentials){
      // No application secrets or third-party recipients in self-test mode.
      if(custom&&!authorized())return reply(403,'denied');
      if(recipient!==sender)return reply(400,'recipient');
      const {user,secret,type}=credentials;
      if(!clean(user)||!clean(secret,8192)||!['password','oauth2'].includes(type))return reply(400,'credentials');
      if(provider==='sendgrid'&&(user!=='apikey'||type!=='password'))return reply(400,'credentials');
      if(['google','microsoft'].includes(provider)&&user.toLowerCase()!==sender.toLowerCase())return reply(400,'sender');
      auth=type==='oauth2'?{type:'OAuth2',user,accessToken:secret}:{user,pass:secret};
      to=sender;
    }else{
      if(!env.SMTP_TEST_TOKEN||!env.SMTP_USER||!(env.SMTP_PASS||env.SMTP_ACCESS_TOKEN)||
        env.SMTP_HOST!==target||sender!==env.SMTP_FROM||!mailbox(env.SMTP_TEST_TO))return reply(409,'credentials');
      if(!authorized())return reply(403,'denied');
      if(recipient && recipient!==env.SMTP_TEST_TO)return reply(400,'recipient');
      to=env.SMTP_TEST_TO;
      auth=env.SMTP_ACCESS_TOKEN?{type:'OAuth2',user:env.SMTP_USER,accessToken:env.SMTP_ACCESS_TOKEN}:{user:env.SMTP_USER,pass:env.SMTP_PASS};
    }
  }
  const transport=nodemailer.createTransport({
    host:target,port,secure:port===465,requireTLS:true,auth,
    connectionTimeout:5500,greetingTimeout:5500,socketTimeout:9000,
    disableFileAccess:true,disableUrlAccess:true
  });
  try{
    if(!send){await transport.verify();return reply(200,'connected')}
    const info=await transport.sendMail({from:{name:name||'PTC Engage',address:sender},to,
      replyTo:replyTo||undefined,subject:'PTC Engage · SMTP test',text:'PTC Engage SMTP test.'});
    return info.accepted?.length?reply(200,'accepted'):reply(502,'failed');
  }catch(error){
    return reply(502,error.code==='EAUTH'?'auth':'failed');
  }finally{transport.close()}
}
