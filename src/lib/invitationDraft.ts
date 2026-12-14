export function invitationDraft(input:{origin:string;slug:string;token:string;name:string;email:string;phone:string;title:string}){
 const url=input.origin+'/site/'+encodeURIComponent(input.slug)+'?invite='+encodeURIComponent(input.token);
 const message='Bonjour '+input.name+',\n\nVous êtes invité(e) à notre mariage ! Voici votre lien personnel pour consulter les informations et répondre :\n'+url+'\n\nMerci de garder ce lien pour vous.';
 const email=input.email.trim(),phone=input.phone.replace(/[ .()-]/g,'');
 const mail=/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)?'mailto:'+encodeURIComponent(email).replace('%40','@')+'?subject='+encodeURIComponent('Invitation — '+input.title)+'&body='+encodeURIComponent(message):null;
 const sms=/^\+?\d{6,15}$/.test(phone)?'sms:'+phone+'?body='+encodeURIComponent(message):null;
 return {url,message,mail,sms};
}
