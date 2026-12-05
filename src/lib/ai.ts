export type Verdict = 'correct' | 'partial' | 'wrong'
export type CheckInput = { question:string; referenceAnswer:string; studentAnswer:string; contextNotes:string }
export type CheckResult = { verdict:Verdict; feedback_fa:string; referenceSolution:string }
/** Configure VITE_AI_ENDPOINT with a trusted server endpoint implementing this JSON contract.
 * Calls are intentionally server-side so provider secrets never ship in the browser bundle. */
export async function checkAnswer(input:CheckInput):Promise<CheckResult>{
 const endpoint=import.meta.env.VITE_AI_ENDPOINT as string|undefined
 if(endpoint){const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'checkAnswer',...input})});if(!response.ok)throw new Error('AI endpoint unavailable');const result=await response.json() as CheckResult;if(!['correct','partial','wrong'].includes(result.verdict)||!result.feedback_fa||!result.referenceSolution)throw new Error('Invalid AI response');return result}
 // Local heuristic is only a best-effort suggestion; user can always self-grade.
 const clean=(s:string)=>s.toLocaleLowerCase('fa').replace(/[\s\u200c.,،؛?!؟:()[\]{}]/g,'').trim()
 const reference=clean(input.referenceAnswer),answer=clean(input.studentAnswer)
 const verdict:Verdict=answer===reference?'correct':answer.length>0&&(reference.includes(answer)||answer.includes(reference))?'partial':'partial'
 return {verdict,feedback_fa:input.contextNotes?'این ارزیابی آفلاین و تقریبی است؛ پاسخ را با راه‌حل مرجع و جزوه مقایسه کن. برای بررسی هوشمند، سرویس هوش مصنوعی را پیکربندی کن.':'این بررسی آفلاین و تقریبی است. پاسخ را با راه‌حل مرجع مقایسه کن یا خودت آن را نمره بده.',referenceSolution:input.referenceAnswer}
}
