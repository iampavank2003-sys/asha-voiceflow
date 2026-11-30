import { createServerFn } from '@tanstack/react-start';
import { getRequest } from '@tanstack/react-start/server';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { aiFieldList } from './asha';
export const extractText=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({text:z.string().min(1).max(20000),kind:z.enum(['cbac'])})).handler(async({data,context})=>{
 const key=process.env['LOVABLE_API_KEY'];if(!key)return {values:[] as {id:string;value:string}[],error:'Live AI is not configured. Use local demonstration extraction.'};
 const {data:blocked}=await context.supabase.from('asha_ai_access').select('blocked,message').eq('user_id',context.userId).maybeSingle();
 if(blocked?.blocked)return {values:[],error:blocked.message??'AI access is paused. Restore access before starting a new request.'};
 const {createOpenAI}=await import('@ai-sdk/openai');const {streamText,Output}=await import('ai');const {createLovableAiGatewayRunIdFetch}=await import('./ai/run-id.ts');const run=createLovableAiGatewayRunIdFetch();
 const provider=createOpenAI({apiKey:key,baseURL:'https://ai.gateway.lovable.dev/v1',headers:{'Lovable-API-Key':key,'X-Lovable-AIG-SDK':'vercel-ai-sdk'},fetch:run.fetch});
 const ids=aiFieldList();
 try {const result=streamText({model:provider.responses('openai/gpt-6.1-sol'),instructions:`Extract only explicitly stated facts from Kannada, Kannada-English or English narration into the listed ids. Preserve negation. Do not guess missing answers. Return conflicting or uncertain answers with value UNCERTAIN. Never treat an unmentioned item as No; omit it. Do not diagnose or prescribe. Return one entry per mentioned field. Use ONLY the exact enum values listed for each field.

Waist: extract 'waist' ONLY when a manually measured waist circumference is explicitly stated in centimetres, as a number only. Example: "Waist circumference is 86 centimetres" -> waist=86. Example: "Measured waist 86 cm" -> waist=86. Never estimate, calculate or infer waist from weight, height, BMI, age, sex, clothing size or any other information; if no measurement is stated, omit waist. Approximate, inch-based or conflicting figures -> UNCERTAIN.

Insurance (exact values: Government Scheme, Private Scheme, No Scheme, Not Sure):
- "government health insurance", "Ayushman Bharat card" -> Government Scheme. "private health insurance" -> Private Scheme. "no insurance", "not covered by any scheme" -> No Scheme. "I don't know if she has insurance" -> Not Sure.
- A government or private insurance statement is NEVER No Scheme, even when the scheme name is missing ("government insurance, scheme name not mentioned" -> Government Scheme, and omit 'scheme').
- Set 'scheme' only to a name that is actually spoken. Never invent one.

Tobacco (exact values: Never, Past, Sometimes, Daily):
- "never uses tobacco" -> Never. "used to chew, quit last year" -> Past. "sometimes" / "occasionally" -> Sometimes. "every day" / "daily" -> Daily.
- An explicit frequency wins: "not daily, but sometimes" -> Sometimes, NOT Never. "not daily" alone, with nothing else -> UNCERTAIN.

Alcohol (exact values: Yes only if consumed DAILY, otherwise No):
- "drinks every day" -> Yes. "no daily alcohol", "does not drink", "only sometimes" -> No. Unmentioned -> omit.

Activity (exact values: Yes or No; this is a threshold question, never output a number): Yes = at least 150 minutes of physical activity per week; No = less than 150.
- "less than 150 minutes per week", "below 150 minutes" -> No. "at least 150 minutes", "150 minutes or more" -> Yes.
- An exact amount is classified against 150 per week: "200 minutes a week" -> Yes; "20 minutes daily" (140/week) -> No; "30 minutes every day" (210/week) -> Yes.
- Never invent an exact number. Unclear or ambiguous amounts -> UNCERTAIN.

Family history (exact values: Yes or No):
- "mother has diabetes", "family history of high BP", "father has heart disease" -> Yes.
- "no family history of diabetes, BP or heart disease" -> No.
- If family history is not mentioned, omit it. Never default to No.

Symptoms (exact values: Yes or No):
- Yes only when the narration explicitly says the symptom is present; No only when it explicitly says the symptom is absent. A symptom that is not mentioned must be OMITTED, never returned as No.
- A negation applies only to the symptom it is attached to: "no tobacco and cough for three weeks" -> cough=Yes. "no cough or night sweats" -> cough=No, sweats=No.
- Cough (Yes only if it lasts MORE than two weeks): "cough for more than two weeks", "cough for three weeks", "cough for a month" -> Yes. "cough for one week", "cough for exactly two weeks" -> No. Cough mentioned with no clear duration, or an unclear duration -> UNCERTAIN.
- Ambiguous or hedged symptom statements ("maybe some skin problems") -> UNCERTAIN.

Fields: ${ids}`,messages:[{role:'user',content:data.text}],output:Output.object({schema:z.object({values:z.array(z.object({id:z.string(),value:z.string()}))})}),maxRetries:0,abortSignal:getRequest().signal,providerOptions:{openai:{forceReasoning:true,reasoningEffort:'low',reasoningSummary:'auto',store:false,include:['reasoning.encrypted_content']}}});const output=await result.output as Record<string,unknown>;const values=(output['values'] as {id:string;value:string}[])??[];return {values,error:null};}
 catch(e){let status=500;let safe='AI processing failed. Your narration is preserved; use manual entry or retry for a temporary failure.';if(e&&typeof e==='object'){if('statusCode' in e&&typeof e.statusCode==='number')status=e.statusCode;if('responseBody' in e&&typeof e.responseBody==='string'){try{const body=JSON.parse(e.responseBody);safe=body.message??body.error?.message??safe;}catch{}}}
 if([402,403,404].includes(status)){const {supabaseAdmin}=await import('@/integrations/supabase/client.server');await supabaseAdmin.from('asha_ai_access').upsert({user_id:context.userId,blocked:true,message:safe});}return {values:[],error:safe};}
});
