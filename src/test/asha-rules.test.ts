import { describe, expect, it } from 'vitest';
import { riskScore, phqScore, demoExtract, exclusiveSelection, duplicates, validNumber, missingAnswers, fields, personSchema, type Answer, type Person } from '@/lib/asha';
const person:Person={id:'test',name:'Example',age:60,sex:'Female',house:'25',family:'12',mobile:''};
const a=(value:string):Answer=>({value,capture:'Answered',review:'Confirmed'});
describe('Prototype CBAC rules',()=>{
 it('age bands are 0, 1, 2, 3',()=>{expect([30,39,40,49,50,59,60].map(age=>riskScore({...person,age},{}).factors.age)).toEqual([0,0,1,1,2,2,3]);});
 it('tobacco never, past, sometimes and daily score 0,1,1,2',()=>{expect(['Never','Past','Sometimes','Daily'].map(v=>riskScore(person,{tobacco:a(v)}).factors.tobacco)).toEqual([0,1,1,2]);});
 it('daily alcohol contributes one point only for yes',()=>{expect(riskScore(person,{alcohol:a('No')}).factors.alcohol).toBe(0);expect(riskScore(person,{alcohol:a('Yes')}).factors.alcohol).toBe(1);});
 it('female waist boundaries are 80 and 90 cm',()=>{expect([80,81,90,91].map(v=>riskScore(person,{waist:a(String(v))}).factors.waist)).toEqual([0,1,1,2]);});
 it('male waist boundaries are 90 and 100 cm',()=>{expect([90,91,100,101].map(v=>riskScore({...person,sex:'Male'},{waist:a(String(v))}).factors.waist)).toEqual([0,1,1,2]);});
 it('activity below 150 scores one',()=>{expect(riskScore(person,{activity:a('149')}).factors.activity).toBe(1);expect(riskScore(person,{activity:a('150')}).factors.activity).toBe(0);});
 it('family history yes scores two',()=>{expect(riskScore(person,{history:a('Yes')}).factors.history).toBe(2);expect(riskScore(person,{history:a('No')}).factors.history).toBe(0);});
 it('maximum Part A is 11',()=>{expect(riskScore(person,{tobacco:a('Daily'),alcohol:a('Yes'),waist:a('101'),activity:a('100'),history:a('Yes')}).score).toBe(11);});
 it('PHQ is separate, 0–6 and unknown stays unknown',()=>{expect(phqScore({interest:a('Nearly every day'),mood:a('Nearly every day')})).toBe(6);expect(phqScore({interest:a('Not at all'),mood:a('Not at all')})).toBe(0);expect(phqScore({})).toBeNull();});
 it('none is exclusive',()=>{expect(exclusiveSelection('Mining','None')).toBe('None');expect(exclusiveSelection('None','Mining')).toBe('Mining');expect(exclusiveSelection('None reported','Other')).toBe('Other');});
 it('silence is not no and waist is never inferred',()=>{expect(demoExtract('')).toEqual({});expect(demoExtract('Her waist is 85')).not.toHaveProperty('waist');});
 it('preserves supported negation',()=>{expect(demoExtract('She does not use tobacco. No daily alcohol. No family history.')).toEqual({tobacco:'Never',alcohol:'No',history:'No'});});
 it('unreviewed answers cannot complete an assessment',()=>{expect(missingAnswers(person,{tobacco:{value:'Never',capture:'Answered',review:'Unreviewed'}}).some(f=>f.id==='tobacco')).toBe(true);});
 it('rejects invalid numbers',()=>{expect(validNumber('waist','0')).toBe(false);expect(validNumber('waist','201')).toBe(false);expect(validNumber('waist','85')).toBe(true);});
 it('searches duplicates across the entire collection',()=>{expect(duplicates([person],{...person,name:'example'})).toHaveLength(1);});
 it('uses only six registration fields and no government IDs',()=>{expect(Object.keys(personSchema.shape)).toEqual(['name','age','sex','house','family','mobile']);});
 it('excludes prohibited symptom additions',()=>{expect(fields.some(f=>/fits|mouth ulcers|opening the mouth|changes in voice|mouth patches/i.test(f.label))).toBe(false);});
});import { households } from '@/lib/asha';
describe('Households',()=>{
 it('groups people by house and family number',()=>{const g=households([person,{...person,id:'b',name:'B'},{...person,id:'c',family:'13'}]);expect(g.map(x=>x.members.length)).toEqual([2,1]);});
 it('flags duplicates ignoring case and spacing',()=>{expect(duplicates([person],{...person,name:' example. ',house:'9',family:'1'})).toHaveLength(1);});
});
