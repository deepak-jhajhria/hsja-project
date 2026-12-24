import {z} from "zod";
export const questionSchema=z.object({prompt:z.string().trim().min(3).max(500),options:z.array(z.string().trim().min(1).max(300)).min(2).max(6),correct:z.number().int().min(0)}).refine(q=>q.correct<q.options.length&&new Set(q.options).size===q.options.length,"Invalid answer or duplicate choices");
export const questionsSchema=z.array(questionSchema).min(1).max(30);
export type Question=z.infer<typeof questionSchema>;
export function gradeQuiz(questions:Question[],answers:number[]){if(answers.length!==questions.length||answers.some((a,i)=>!Number.isInteger(a)||a<0||a>=questions[i].options.length))return null;return {correct:answers.reduce((n,a,i)=>n+Number(a===questions[i].correct),0),total:questions.length};}
