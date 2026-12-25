import {prisma} from "@/lib/prisma";
import type {Prisma} from "@/generated/prisma/client";
import {reportBounds,countMetric as count,percentMetric as percent,moneyMetric as money,ratioPercent,type MobileView,type ReportPeriod,type ReportSection,type MobileReport} from "@/lib/mobile-report-policy";

async function ngoSections(tx:Prisma.TransactionClient,organizationId:string,period:ReportPeriod):Promise<ReportSection[]> {
  const {day}=reportBounds(period);
  const project={organizationId};
  const activity={project,day};
  const participation={status:"PRESENT",activity:{...activity,status:"COMPLETED"}};
  const consented={organizationId,consentAt:{not:null},participation:{some:participation}};
  const ledger={organizationId,day,status:"POSTED"};
  const [projects,active,volunteers,beneficiaries,activities,completed,milestones,uniqueVolunteers,uniqueBeneficiaries,attendance,volunteerTime,donations,expenses]=await Promise.all([
    tx.ngoProject.count({where:project}),
    tx.ngoProject.count({where:{...project,status:"ACTIVE"}}),
    tx.ngoParticipant.count({where:{organizationId,kind:"VOLUNTEER",status:"ACTIVE"}}),
    tx.ngoParticipant.count({where:{organizationId,kind:"BENEFICIARY",status:"ACTIVE"}}),
    tx.ngoActivity.count({where:activity}),
    tx.ngoActivity.count({where:{...activity,status:"COMPLETED"}}),
    tx.ngoActivity.count({where:{...activity,status:"COMPLETED",kind:"MILESTONE"}}),
    tx.ngoParticipant.count({where:{...consented,kind:"VOLUNTEER"}}),
    tx.ngoParticipant.count({where:{...consented,kind:"BENEFICIARY"}}),
    tx.ngoParticipation.count({where:{...participation,participant:{organizationId,consentAt:{not:null},kind:{in:["VOLUNTEER","BENEFICIARY"]}}}}),
    tx.ngoParticipation.aggregate({where:{...participation,participant:{organizationId,consentAt:{not:null},kind:"VOLUNTEER"}},_sum:{minutes:true}}),
    tx.ngoLedgerEntry.aggregate({where:{...ledger,kind:"DONATION"},_sum:{amount:true},_count:{_all:true}}),
    tx.ngoLedgerEntry.aggregate({where:{...ledger,kind:"EXPENSE"},_sum:{amount:true},_count:{_all:true}}),
  ]);
  return [
    {key:"ngo_current",title:"NGO registered records",basis:"current",metrics:[count("projects","Project records",projects),count("active_projects","Active projects",active),count("active_volunteers","Active volunteer records",volunteers),count("active_beneficiaries","Active beneficiary records",beneficiaries)]},
    {key:"ngo_delivery",title:"Programme delivery",basis:"period",metrics:[count("activities","Activities dated in period",activities),count("completed_activities","Currently completed activities",completed),count("completed_milestones","Completed milestone activities",milestones),percent("activity_completion","Recorded activity completion",ratioPercent(completed,activities)),count("volunteer_records","Distinct consenting volunteer records",uniqueVolunteers),count("beneficiary_records","Distinct consenting beneficiary records",uniqueBeneficiaries),count("participation_entries","Present participation entries",attendance),count("volunteer_minutes","Recorded volunteer minutes",volunteerTime._sum.minutes??0)]},
    {key:"ngo_ledger",title:"Posted NGO ledger activity (not bank balance)",basis:"period",metrics:[count("donation_records","Donation entries",donations._count._all),money("donations","Recorded donations",donations._sum.amount?.toFixed(2)??"0.00"),count("expense_records","Expense entries",expenses._count._all),money("expenses","Recorded NGO expenses",expenses._sum.amount?.toFixed(2)??"0.00")]},
  ];
}

async function adminSections(tx:Prisma.TransactionClient,organizationId:string,period:ReportPeriod):Promise<ReportSection[]> {
  const {day,instant}=reportBounds(period);
  const branch={organizationId};
  const batch={branch};
  const admission={branch,batch,student:{organizationId}};
  const submitted={admission,createdAt:instant};
  const written={...submitted,exam:{batch}};
  const attendance={admission,batch,day};
  const payments={admission,status:"COMPLETED" as const,paidAt:instant};
  const [branches,batches,students,admissions,confirmed,completed,present,absent,leave,quiz,writtenTotal,graded,assignmentTotal,assignmentReviewed,fees,refunds]=await Promise.all([
    tx.branch.count({where:{...branch,status:"ACTIVE"}}),
    tx.batch.count({where:{...batch,status:"RUNNING"}}),
    tx.studentProfile.count({where:{organizationId,user:{status:"ACTIVE"}}}),
    tx.admission.count({where:{...admission,admissionDate:instant}}),
    tx.admission.count({where:{...admission,admissionDate:instant,status:"CONFIRMED"}}),
    tx.admission.count({where:{...admission,admissionDate:instant,status:"COMPLETED"}}),
    tx.attendanceRecord.count({where:{...attendance,status:"PRESENT"}}),
    tx.attendanceRecord.count({where:{...attendance,status:"ABSENT"}}),
    tx.attendanceRecord.count({where:{...attendance,status:"LEAVE"}}),
    tx.quizAttempt.aggregate({where:{...submitted,quiz:{batch}},_count:{_all:true},_sum:{correct:true,total:true}}),
    tx.writtenAttempt.count({where:written}),
    tx.writtenAttempt.count({where:{...written,marks:{not:null}}}),
    tx.learningSubmission.count({where:{...submitted,assignment:{organizationId}}}),
    tx.learningSubmission.count({where:{...submitted,assignment:{organizationId},reviewedAt:{not:null}}}),
    tx.payment.aggregate({where:payments,_sum:{amount:true},_count:{_all:true}}),
    tx.paymentRefund.aggregate({where:{payment:{admission,status:"COMPLETED"},status:"COMPLETED",processedAt:instant},_sum:{amount:true},_count:{_all:true}}),
  ]);
  return [
    {key:"education_current",title:"Education current records",basis:"current",metrics:[count("active_branches","Active branches",branches),count("running_batches","Running batches",batches),count("active_students","Active student profiles",students)]},
    {key:"education_admissions",title:"Admissions and attendance",basis:"period",metrics:[count("admissions","Admissions dated in period",admissions),count("confirmed_admissions","Currently confirmed admissions",confirmed),count("completed_admissions","Currently completed admissions",completed),count("present","Present entries",present),count("absent","Absent entries",absent),count("leave","Leave entries",leave),percent("attendance_rate","Present / (present + absent)",ratioPercent(present,present+absent))]},
    {key:"education_learning",title:"Learning and assessment",basis:"period",metrics:[count("quiz_attempts","Quiz attempts submitted",quiz._count._all),percent("quiz_correct_rate","Correct answers / total questions",ratioPercent(quiz._sum.correct??0,quiz._sum.total??0)),count("written_submissions","Written exam submissions",writtenTotal),count("graded_written","Currently graded written submissions",graded),count("pending_written","Written submissions awaiting marks",Math.max(0,writtenTotal-graded)),count("assignments","Assignment submissions",assignmentTotal),count("reviewed_assignments","Currently reviewed assignments",assignmentReviewed)]},
    {key:"education_payments",title:"Recorded completed fees and refunds (not bank balance)",basis:"period",metrics:[count("payment_records","Completed fee payment records",fees._count._all),money("fee_payments","Recorded fee payments",fees._sum.amount?.toFixed(2)??"0.00"),count("refund_records","Completed refund records",refunds._count._all),money("fee_refunds","Recorded fee refunds",refunds._sum.amount?.toFixed(2)??"0.00")]},
  ];
}

// Call only after view-specific authorization. Never expose personal records or answer text.
export async function getMobileReport(organizationId:string,view:MobileView,period:ReportPeriod):Promise<MobileReport>{
  const sections=await prisma.$transaction(async tx=>view==="ngo"?await ngoSections(tx,organizationId,period):(await Promise.all([adminSections(tx,organizationId,period),ngoSections(tx,organizationId,period)])).flat(),{isolationLevel:"RepeatableRead",timeout:20000});
  return {version:1,view,period,generatedAt:new Date().toISOString(),sections};
}
