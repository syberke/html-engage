// The server looks up hosts by ID. A browser cannot supply a network destination.
export const providers = {
  google:{name:'Google Workspace / Gmail',host:'smtp.gmail.com',ports:[587,465],hint:'Google App Password'},
  sendgrid:{name:'Twilio SendGrid',host:'smtp.sendgrid.net',ports:[587,465,2525],hint:'apikey · SendGrid API key'},
  microsoft:{name:'Microsoft 365',host:'smtp.office365.com',ports:[587],hint:'SMTP AUTH · OAuth2'},
  postmark:{name:'Postmark',host:'smtp.postmarkapp.com',ports:[587,2525],hint:'Postmark SMTP token'},
  custom:{name:'SMTP',host:'',ports:[587,465],hint:'SMTP_USER · SMTP_PASS'}
};
