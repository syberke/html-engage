import nodemailer from 'nodemailer';
import { timingSafeEqual,createHash } from 'node:crypto';
import { providers } from '../js/core/providers.js';

const digest=value=>createHash('sha256').update(value).digest();
export default async function smtpTest(req,res){
  res.setHeader('Cache-Control','no-store');
  const reply=(status,code)=>res.status(status).json({code});
  if(req.method!=='POST')return reply(405,'method');
  if(!req.headers['content-type']?.startsWith('application/json'))return reply(415,'request');
  const {provider,port,mode,host,sender}=req.body || {};
  if(!Object.hasOwn(providers,provider) || !['verify','send'].includes(mode))return reply(400,'request');
  const config=providers[provider], env=process.env;
  const target=config.host || env.SMTP_HOST;
  if(!target || host!==target || !config.ports.includes(port))return reply(400,'config');
  const send=mode==='send';
  let auth;
  if(send){
    if(!env.SMTP_TEST_TOKEN || !env.SMTP_FROM || !env.SMTP_TEST_TO || !env.SMTP_USER ||
      !(env.SMTP_PASS || env.SMTP_ACCESS_TOKEN) || env.SMTP_HOST!==target || sender!==env.SMTP_FROM)
      return reply(409,'credentials');
    if(!timingSafeEqual(digest(req.headers.authorization || ''),digest('Bearer '+env.SMTP_TEST_TOKEN)))
      return reply(403,'denied');
    auth=env.SMTP_ACCESS_TOKEN?{type:'OAuth2',user:env.SMTP_USER,accessToken:env.SMTP_ACCESS_TOKEN}:
      {user:env.SMTP_USER,pass:env.SMTP_PASS};
  }
  const transport=nodemailer.createTransport({
    host:target,port,secure:port===465,requireTLS:true,auth,
    connectionTimeout:5500,greetingTimeout:5500,socketTimeout:9000,
    disableFileAccess:true,disableUrlAccess:true
  });
  try {
    if(!send){
      await transport.verify();
      return reply(200,'connected');
    }
    const info=await transport.sendMail({from:env.SMTP_FROM,to:env.SMTP_TEST_TO,
      subject:'PTC Engage · SMTP test',text:'PTC Engage SMTP test.'});
    return info.accepted?.length?reply(200,'accepted'):reply(502,'failed');
  } catch(error){
    return reply(502,error.code==='EAUTH'?'auth':'failed');
  } finally {transport.close()}
}
