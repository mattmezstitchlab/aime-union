// Budget values are declarations, not bank transactions.
export const cents=v=>{if(typeof v!=='number'&&typeof v!=='string')throw Error('Montant invalide.');const n=Number(v);if(!Number.isFinite(n)||n<0||n>100000000||Math.abs(n*100-Math.round(n*100))>0.00001)throw Error('Montant positif à deux décimales maximum requis.');return Math.round(n*100)};
export function budgetAmounts(row){
 const planned=cents(row.planned),committed=cents(row.actual),paid=row.paid_amount==null?(row.paid?committed:0):cents(row.paid_amount);
 if(paid>committed)throw Error('Le montant versé dépasse le montant engagé.');
 return {planned,committed,paid,balance:committed-paid};
}
