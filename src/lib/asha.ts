import { z } from 'zod';

export type Person = { id: string; name: string; age: number; sex: string; house: string; family: string; mobile: string };
export type Answer = { value: string; capture: string; review: string };
export type Assessment = { id: string; beneficiaryId: string; respondent: string; consent: boolean; answers: Record<string, Answer>; transcripts: string[]; completed: boolean; updated: string };
export type Meeting = { id: string; title: string; date: string; venue: string; segments: string[]; notes: Record<string,string>; saved: boolean };
export type Store = { people: Person[]; assessments: Assessment[]; meetings: Meeting[]; audit: { id: string; at: string; action: string }[] };
export const personSchema = z.object({name:z.string().trim().min(2),age:z.coerce.number().int().min(30).max(120),sex:z.enum(['Female','Male','Other']),house:z.string().trim().min(1),family:z.string().trim().min(1),mobile:z.string().regex(/^$|^[6-9]\d{9}$/)});
export const respondents = ['Beneficiary','Husband','Wife','Son','Daughter','Family members responding together','Other family member'];
export const captureStatuses = ['Answered','Not answered','Not asked','Not captured','Not applicable'];
export const reviewStatuses = ['Unreviewed','Confirmed','Corrected','Needs confirmation'];
export type Field = { id: string; label: string; kn: string; section: string; options?: string[]; female?: boolean; number?: boolean; multiple?: boolean };
const yesNo = ['Yes','No'];
export const fields: Field[] = [
 {id:'tobacco',label:'Tobacco use',kn:'ತಂಬಾಕು ಬಳಕೆ',section:'A',options:['Never','Past','Sometimes','Daily']},
 {id:'alcohol',label:'Daily alcohol consumption',kn:'ಪ್ರತಿದಿನ ಮದ್ಯಪಾನ',section:'A',options:yesNo},
 {id:'waist',label:'Measured waist circumference (cm)',kn:'ಅಳತೆ ಮಾಡಿದ ಸೊಂಟ (ಸೆಂ.ಮೀ.)',section:'A',number:true},
 {id:'activity',label:'Physical activity (minutes per week)',kn:'ವಾರದ ದೈಹಿಕ ಚಟುವಟಿಕೆ (ನಿಮಿಷಗಳು)',section:'A',number:true},
 {id:'history',label:'Family history of high BP, diabetes or heart disease',kn:'ಕುಟುಂಬದಲ್ಲಿ ಬಿಪಿ, ಮಧುಮೇಹ ಅಥವಾ ಹೃದಯ ರೋಗ',section:'A',options:yesNo},
 ...[
 ['breath','Shortness of breath','ಉಸಿರಾಟದ ತೊಂದರೆ'],['cough','Cough lasting more than two weeks','ಎರಡು ವಾರಕ್ಕಿಂತ ಹೆಚ್ಚು ಕೆಮ್ಮು'],['sputum','Blood in sputum','ಕಫದಲ್ಲಿ ರಕ್ತ'],['weight','Unexplained weight loss','ಕಾರಣವಿಲ್ಲದ ತೂಕ ನಷ್ಟ'],['sweats','Night sweats','ರಾತ್ರಿ ಬೆವರು'],['tb','History of tuberculosis','ಕ್ಷಯರೋಗದ ಇತಿಹಾಸ'],['vision','Severe vision difficulty or blindness','ತೀವ್ರ ದೃಷ್ಟಿ ತೊಂದರೆ'],['skin','Persistent skin problem','ನಿರಂತರ ಚರ್ಮದ ಸಮಸ್ಯೆ'],['temperature','Difficulty detecting hot or cold','ಬಿಸಿ ಅಥವಾ ತಣ್ಣಗೆ ಗುರುತಿಸುವ ತೊಂದರೆ'],['holding','Difficulty holding objects','ವಸ್ತುಗಳನ್ನು ಹಿಡಿಯುವ ತೊಂದರೆ'],
 ].map(([id,label,kn])=>({id:id??'',label:label??'',kn:kn??'',section:'B',options:yesNo})),
 ...[['lump','Breast lump'],['nipple','Blood-stained nipple discharge'],['breast','Changes in breast shape or size'],['period','Bleeding between periods'],['menopause','Bleeding after menopause'],['intercourse','Bleeding after intercourse'],['discharge','Foul-smelling vaginal discharge']].map(([id,label])=>({id:id??'',label:label??'',kn:label??'',section:'B',options:yesNo,female:true})),
 {id:'fuel',label:'Cooking fuel',kn:'ಅಡುಗೆ ಇಂಧನ',section:'C',multiple:true,options:['Firewood','Crop residue','Cow dung cake','Coal','Kerosene','LPG','Induction / electric','Other']},
 {id:'exposure',label:'Environmental exposure',kn:'ಪರಿಸರದ ಹೊಗೆಗೆ ಒಡ್ಡಿಕೊಳ್ಳುವುದು',section:'C',multiple:true,options:['Smoke / gas / dust','Crop residue burning','Garbage / leaf burning','Heavy-smoke industry','Brick kiln','Glass industry','Mining','Stone cutting','None']},
 {id:'interest',label:'Little interest or pleasure in doing things',kn:'ಕೆಲಸಗಳಲ್ಲಿ ಆಸಕ್ತಿ ಅಥವಾ ಸಂತೋಷ ಕಡಿಮೆ',section:'D',options:['Not at all','Several days','More than half the days','Nearly every day']},
 {id:'mood',label:'Feeling down, depressed or hopeless',kn:'ದುಃಖ, ಖಿನ್ನತೆ ಅಥವಾ ನಿರಾಶೆ',section:'D',options:['Not at all','Several days','More than half the days','Nearly every day']},
 {id:'insurance',label:'Health insurance',kn:'ಆರೋಗ್ಯ ವಿಮೆ',section:'Additional',options:['Private Scheme','Government Scheme','No Scheme','Not sure']},
 {id:'scheme',label:'Insurance scheme name',kn:'ವಿಮಾ ಯೋಜನೆಯ ಹೆಸರು',section:'Additional'},
 {id:'disability',label:'Disability / support needs',kn:'ಅಂಗವೈಕಲ್ಯ / ಬೆಂಬಲ ಅಗತ್ಯಗಳು',section:'Additional',multiple:true,options:['Blindness or severe vision impairment','Mental health condition / support need','Speech or language difficulty','Mobility / physical disability','Acid-attack-related support need','Other','None reported']},
 {id:'referred',label:'Was the beneficiary referred?',kn:'ಫಲಾನುಭವಿಯನ್ನು ಉಲ್ಲೇಖಿಸಲಾಗಿದೆಯೇ?',section:'Referral',options:yesNo},
 {id:'facility',label:'Referral facility type / name',kn:'ಉಲ್ಲೇಖ ಸೌಲಭ್ಯ',section:'Referral'},
 {id:'referralDate',label:'Referral date',kn:'ಉಲ್ಲೇಖ ದಿನಾಂಕ',section:'Referral'},
 {id:'reason',label:'Referral reason',kn:'ಉಲ್ಲೇಖ ಕಾರಣ',section:'Referral'},
];
export function applicable(f:Field,p:Person,a:Record<string,Answer>) { if(f.female && p.sex!=='Female')return false; if(f.id==='scheme')return ['Private Scheme','Government Scheme'].includes(a['insurance']?.value??''); if(['facility','referralDate','reason'].includes(f.id))return a['referred']?.value==='Yes';return true; }
export function riskScore(p:Person,a:Record<string,Answer>) {
 const v=(k:string)=>a[k]?.value;
 const age=p.age>=60?3:p.age>=50?2:p.age>=40?1:0;
 const tobacco=v('tobacco')==='Daily'?2:['Past','Sometimes'].includes(v('tobacco')??'')?1:0;
 const waist=Number(v('waist')); const boundary=p.sex==='Female'?80:90;
 const waistScore=p.sex==='Other'||!v('waist')?0:waist>boundary+10?2:waist>boundary?1:0;
 const factors={age,tobacco,alcohol:v('alcohol')==='Yes'?1:0,waist:waistScore,activity:v('activity') && Number(v('activity'))<150?1:0,history:v('history')==='Yes'?2:0};
 return {score:Object.values(factors).reduce((x,y)=>x+y,0),factors,complete:['tobacco','alcohol','waist','activity','history'].every(k=>Boolean(v(k))) && p.sex!=='Other'};
}
export function phqScore(a:Record<string,Answer>) { const opts=['Not at all','Several days','More than half the days','Nearly every day']; const x=opts.indexOf(a['interest']?.value??'');const y=opts.indexOf(a['mood']?.value??'');return x<0||y<0?null:x+y; }
export function missingAnswers(p:Person,a:Record<string,Answer>) {return fields.filter(f=>applicable(f,p,a) && !['facility','referralDate','reason'].includes(f.id) && (!a[f.id]?.value || !['Confirmed','Corrected'].includes(a[f.id]?.review??'') || a[f.id]?.capture!=='Answered'));}
export function validNumber(id:string,value:string) {const n=Number(value); return value!=='' && Number.isFinite(n) && (id==='waist'?n>=40&&n<=200:n>=0&&n<=10080);}
export function exclusiveSelection(current:string,value:string) {const none=['None','None reported'];const set=current.split('|').filter(Boolean);if(none.includes(value))return value;if(set.includes(value))return set.filter(x=>x!==value).join('|');return [...set.filter(x=>!none.includes(x)),value].join('|');}
export function duplicates(people:Person[],p:Omit<Person,'id'>) {return people.filter(x=>normName(x.name)===normName(p.name) || Boolean(p.mobile&&x.mobile===p.mobile) || (x.house.trim().toLowerCase()===p.house.trim().toLowerCase()&&x.family.trim().toLowerCase()===p.family.trim().toLowerCase()&&x.age===p.age&&x.sex===p.sex));}
export function recommendations(a:Record<string,Answer>) {const positive=fields.filter(f=>f.section==='B'&&a[f.id]?.value==='Yes');return positive.length?['Discuss positive symptoms with the primary health centre for clinical evaluation.','Blood in sputum or severe breathlessness warrants prompt medical assessment.']:['Continue routine screening and discuss healthy activity and tobacco avoidance.'];}
export function demoExtract(text:string):Record<string,string> {
 const t=text.toLowerCase();const out:Record<string,string>={};
 if(/tobacco|ತಂಬಾಕು/.test(t)) {if(/never|no tobacco|does not use tobacco|ತಂಬಾಕು.*ಇಲ್ಲ/.test(t))out['tobacco']='Never';else if(/sometimes|ಕೆಲವೊಮ್ಮೆ/.test(t))out['tobacco']='Sometimes';else if(/daily|ಪ್ರತಿದಿನ/.test(t))out['tobacco']='Daily';else if(/past|previous/.test(t))out['tobacco']='Past';}
 if(/no daily alcohol|does not drink|ಮದ್ಯ.*ಇಲ್ಲ/.test(t))out['alcohol']='No';else if(/drinks alcohol daily/.test(t))out['alcohol']='Yes';
 const activity=t.match(/(\d+)\s*minutes (?:per |a )?week/);if(activity?.[1])out['activity']=activity[1];
 if(/no family history/.test(t))out['history']='No';else if(/family history of (?:diabetes|high bp|heart)/.test(t))out['history']='Yes';
 return out;
}
export function seedStore():Store {return {people:[{id:'demo-1',name:'Lakshmi R.',age:42,sex:'Female',house:'25',family:'F-012',mobile:''},{id:'demo-2',name:'Savitha M.',age:35,sex:'Female',house:'18',family:'F-008',mobile:''},{id:'demo-3',name:'Ramesh K.',age:56,sex:'Male',house:'32',family:'F-016',mobile:''},{id:'demo-4',name:'Manjula S.',age:61,sex:'Female',house:'14',family:'F-006',mobile:''},{id:'demo-5',name:'Geetha P.',age:48,sex:'Female',house:'25',family:'F-012',mobile:''}],assessments:[],meetings:[],audit:[]};}export const normName=(s:string)=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function households(people:Person[]) {const map=new Map<string,{house:string;family:string;members:Person[]}>();for(const p of people){const k=`${p.house.trim().toLowerCase()}|${p.family.trim().toLowerCase()}`;const g=map.get(k)??{house:p.house,family:p.family,members:[]};g.members.push(p);map.set(k,g);}return [...map.values()].sort((a,b)=>a.house.localeCompare(b.house,undefined,{numeric:true})||a.family.localeCompare(b.family));}
