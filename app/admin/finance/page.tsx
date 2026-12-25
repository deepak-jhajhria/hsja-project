
import {Suspense} from "react";
import {connection} from "next/server";
import Link from "next/link";
import {requireOrganizationRole} from "@/lib/auth/permissions";
import {prisma} from "@/lib/prisma";
import {accounts,liquidAccounts,dateOnly,financialPosition} from "@/lib/finance-policy";
import {todayIndia} from "@/lib/timetable-policy";
import {financeReport} from "@/lib/finance-report";
import {FinanceForm} from "@/components/admin/finance-form";

const fmt=(d:Date)=>d.toISOString().slice(0,10);

const Note=()=> (
  <label>
    Evidence / accountant note (no sensitive identifiers)
    <textarea name="note" minLength={5} maxLength={500} required/>
  </label>
);

async function Content({
  searchParams
}:{
  searchParams:Promise<{through?:string}>
}){
  await connection();

  const p=await requireOrganizationRole(
    ["SUPER_ADMIN","CENTRAL_ADMIN"],
    ["FINANCE","NGO"]
  );

  const today=todayIndia();
  const params=await searchParams;

  const through=
    typeof params.through==="string" &&
    dateOnly(params.through) &&
    params.through<=today
      ? params.through
      : today;

  const org=p.organizationId;

  const admission={
    branch:{organizationId:org},
    student:{organizationId:org}
  };

  const [journal,lines,trial,fees,refunds,ngo]=
    await Promise.all([
      prisma.financeJournal.findMany({
        where:{organizationId:org},
        orderBy:{createdAt:"desc"},
        take:100,
        include:{
          statementLine:{
            select:{reference:true}
          }
        }
      }),

      prisma.bankStatementLine.findMany({
        where:{organizationId:org},
        orderBy:{day:"desc"},
        take:100
      }),

      financeReport(org,through),

      prisma.payment.findMany({
        where:{
          admission,
          status:"COMPLETED",
          paidAt:{not:null}
        },
        select:{
          id:true,
          receiptNumber:true,
          amount:true,
          method:true
        },
        orderBy:{paidAt:"desc"},
        take:30
      }),

      prisma.paymentRefund.findMany({
        where:{
          payment:{
            admission,
            status:"COMPLETED"
          },
          status:"COMPLETED",
          processedAt:{not:null}
        },
        select:{
          id:true,
          refundNumber:true,
          amount:true
        },
        orderBy:{processedAt:"desc"},
        take:30
      }),

      prisma.ngoLedgerEntry.findMany({
        where:{
          organizationId:org,
          status:"POSTED",
          kind:{in:["DONATION","EXPENSE"]}
        },
        select:{
          id:true,
          reference:true,
          kind:true,
          amount:true
        },
        orderBy:{day:"desc"},
        take:50
      })
    ]);

  const position=trial
    ? financialPosition(trial)
    : null;

  const bankJournals=journal.filter(
    j=>
      j.status==="POSTED" &&
      !j.statementLine &&
      (j.debit==="BANK" || j.credit==="BANK")
  );

  return (
    <section className="space-y-5">

      <h1 className="hsja-heading">
        Finance journal & bank reconciliation
      </h1>

      <p>
        Accountant-reviewed two-line journal. No automatic
        migration of existing balances, no live gateway or
        bank connection. Only approved journal entries
        appear in the trial balance. Source records remain
        unchanged. Requires both Finance and NGO grants;
        a second authorised admin must review drafts and
        bank matches.
      </p>

      <article className="hsja-card p-4 space-y-3">

        <h2 className="font-bold">
          Trial balance through date
        </h2>

        <form method="get" className="hsja-form">
          <label>
            Through (IST)
            <input
              name="through"
              type="date"
              max={today}
              defaultValue={through}
            />
          </label>

          <button className="hsja-button hsja-button-outline">
            View
          </button>
        </form>

        <p className="text-sm">
          Debits / credits are cumulative from entered
          opening balances and posted journals only.
          This is not a statutory balance sheet.
        </p>

        {trial ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th scope="col">Account</th>
                  <th scope="col">Debit ₹</th>
                  <th scope="col">Credit ₹</th>
                  <th scope="col">Net Dr (+) / Cr (−)</th>
                </tr>
              </thead>

              <tbody>
                {trial.map(r=>(
                  <tr key={r.account} className="border-b">
                    <th
                      scope="row"
                      className="text-left py-2"
                    >
                      {r.account}
                    </th>

                    <td className="text-right">
                      {r.debit}
                    </td>

                    <td className="text-right">
                      {r.credit}
                    </td>

                    <td className="text-right">
                      {r.balance}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ):(
          <p>
            Report exceeds 20,000 entries.
            Contact your accountant for a database export.
          </p>
        )}

        {position && (
          <div className="grid gap-2 sm:grid-cols-2">

            <div className="rounded-lg border p-3">
              <h3 className="font-bold">
                Recorded income & expenditure (cumulative)
              </h3>

              <p>Income ₹{position.income}</p>
              <p>Expenses ₹{position.expenses}</p>
              <p>Net surplus / deficit ₹{position.result}</p>
            </div>

            <div className="rounded-lg border p-3">
              <h3 className="font-bold">
                Indicative financial position
              </h3>

              <p>
                Asset account balances ₹{position.assets}
                {" · "}
                Liabilities ₹{position.liabilities}
              </p>

              <p>
                Opening fund ₹{position.openingFund}
                {" · "}
                Cumulative result ₹{position.result}
              </p>

              <p>
                Arithmetic difference ₹{position.difference}
              </p>
            </div>
          </div>
        )}

        <p className="text-xs">
          Classification and completeness require CA review.
          Restricted funds, depreciation, accruals and
          year-end closure are not automated.
        </p>

        <Link
          prefetch={false}
          href={`/api/admin/finance/export?month=${through.slice(0,7)}`}
          className="hsja-button hsja-button-outline"
        >
          Download posted journal CSV for selected month
        </Link>

      </article>

      <div className="grid gap-4 xl:grid-cols-2">

        <article className="hsja-card p-4 space-y-3">

          <h2 className="font-bold">
            Draft from existing fee, refund or NGO record
          </h2>

          <p className="text-sm">
            Use the source ID below. Choose the actual bank,
            cash or clearing account after reviewing evidence.
            These are proposed cash-basis classifications;
            confirm with your accountant.
          </p>

          <FinanceForm
            action="source"
            label="Create source draft"
          >

            <label>
              Source type

              <select name="kind">
                {["FEE","REFUND","DONATION","EXPENSE"].map(x=>(
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>

            <label>
              Source UUID

              <input
                name="id"
                required
                placeholder="Copy source ID from list"
              />
            </label>

            <label>
              Receipt/disbursement account

              <select name="liquid">
                {liquidAccounts.map(x=>(
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>

            <Note/>

          </FinanceForm>

          <details>

            <summary>
              Recent completed source records (IDs)
            </summary>

            <div className="max-h-72 overflow-y-auto break-all text-sm space-y-2">

              {fees.map(x=>(
                <p key={x.id}>
                  FEE · {x.receiptNumber||"No receipt"}
                  {" · "}{x.method}
                  {" · ₹"}{x.amount.toFixed(2)}
                  <br/>
                  <code>{x.id}</code>
                </p>
              ))}

              {refunds.map(x=>(
                <p key={x.id}>
                  REFUND · {x.refundNumber}
                  {" · ₹"}{x.amount.toFixed(2)}
                  <br/>
                  <code>{x.id}</code>
                </p>
              ))}

              {ngo.map(x=>(
                <p key={x.id}>
                  {x.kind} · {x.reference}
                  {" · ₹"}{x.amount.toFixed(2)}
                  <br/>
                  <code>{x.id}</code>
                </p>
              ))}

            </div>

          </details>

        </article>

        <article className="hsja-card p-4 space-y-3">

          <h2 className="font-bold">
            Manual opening balance / adjustment draft
          </h2>

          <p className="text-sm">
            Do not use this for an existing fee, refund or
            NGO ledger record. Use the source form instead
            to avoid double posting. Enter only
            evidence-backed adjustments.
          </p>

          <FinanceForm
            action="manual"
            label="Create manual draft"
          >

            <label>
              Unique external reference

              <input
                name="reference"
                maxLength={80}
                required
              />
            </label>

            <label>
              Date

              <input
                type="date"
                name="day"
                max={today}
                defaultValue={today}
                required
              />
            </label>

            <label>
              Amount INR

              <input
                name="amount"
                inputMode="decimal"
                required
              />
            </label>

            <label>
              Debit

              <select name="debit">
                {accounts.map(x=>(
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>

            <label>
              Credit

              <select
                name="credit"
                defaultValue="OPENING_FUND"
              >
                {accounts.map(x=>(
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>

            <Note/>

          </FinanceForm>

        </article>

      </div>

      <article className="hsja-card p-4 space-y-3">

        <h2 className="font-bold">
          Import canonical bank CSV
          (one organisation bank account)
        </h2>

        <p>
          Convert a statement to the exact format below.
          Use the bank&apos;s unique transaction reference,
          YYYY-MM-DD dates and plain INR amounts.
          Credit means money received by HSJA.
          No headers other than these four, no quoted values.
          Maximum 500 lines. Import creates evidence rows
          only, not payments or journals. Do not mix
          accounts or upload sample data to production.
        </p>

        <pre className="overflow-x-auto text-sm">
          date,reference,credit,debit
        </pre>

        <FinanceForm
          action="import"
          label="Import statement evidence"
        >

          <label>
            CSV text

            <textarea
              name="csv"
              rows={6}
              maxLength={100000}
              required
              placeholder="Paste converted statement including header"
            />
          </label>

        </FinanceForm>

      </article>

      <h2 className="text-xl font-bold">
        Recent journal entries (up to 100)
      </h2>

      {journal.map(j=>(
        <article
          key={j.id}
          className="hsja-card p-4 space-y-2 break-words"
        >

          <strong>
            {fmt(j.day)} · {j.status}
            {" · ₹"}{j.amount.toFixed(2)}
          </strong>

          <p>Dr {j.debit} / Cr {j.credit}</p>

          <p>Source: {j.sourceKey}</p>

          <p>{j.memo}</p>

          <p className="text-sm">
            ID: {j.id}
            {" · "}
            Matched bank reference:
            {" "}
            {j.statementLine?.reference||"None"}
          </p>

          {j.reviewNote && (
            <p>Review: {j.reviewNote}</p>
          )}

          {j.status==="DRAFT" &&
            j.makerId!==p.user.id && (

              <FinanceForm
                action="review"
                label="Review draft"
              >

                <input
                  type="hidden"
                  name="id"
                  value={j.id}
                />

                <label>
                  Decision

                  <select name="decision">
                    <option value="POSTED">
                      Approve and post
                    </option>

                    <option value="REJECTED">
                      Reject
                    </option>
                  </select>
                </label>

                <Note/>

              </FinanceForm>
            )
          }

          {j.status==="DRAFT" &&
            j.makerId===p.user.id && (
              <p>
                Another authorised administrator
                must review.
              </p>
            )
          }

          {j.status==="POSTED" &&
            !j.sourceKey.startsWith("REVERSAL:") && (

              <details>

                <summary>
                  Request correcting reversal
                </summary>

                <FinanceForm
                  action="reverse"
                  label="Create reversal draft"
                >

                  <input
                    type="hidden"
                    name="id"
                    value={j.id}
                  />

                  <Note/>

                </FinanceForm>

              </details>
            )
          }

        </article>
      ))}

      {!journal.length && (
        <p>No journals posted or drafted yet.</p>
      )}

      <h2 className="text-xl font-bold">
        Recent statement evidence (up to 100)
      </h2>

      {lines.map(l=>(
        <article
          className="hsja-card p-4 space-y-2"
          key={l.id}
        >

          <strong>
            {fmt(l.day)} · {l.direction}
            {" · ₹"}{l.amount.toFixed(2)}
          </strong>

          <p>
            {l.reference} ·
            {" "}
            {l.journalId?"Matched":"Unmatched"}
          </p>

          {l.journalId ? (

            <p className="break-all">
              Journal: {l.journalId} · {l.matchNote}
            </p>

          ):l.importerId===p.user.id ? (

            <p>
              Another authorised administrator
              must match.
            </p>

          ):(

            <FinanceForm
              action="match"
              label="Confirm one-to-one match"
            >

              <input
                type="hidden"
                name="id"
                value={l.id}
              />

              <label>
                Posted bank journal ID

                <input
                  name="journalId"
                  required
                  list="bank-journal-ids"
                />
              </label>

              <Note/>

            </FinanceForm>

          )}

        </article>
      ))}

      {!lines.length && (
        <p>No statement evidence imported.</p>
      )}

      <datalist id="bank-journal-ids">

        {bankJournals.map(j=>(
          <option key={j.id} value={j.id}>
            {fmt(j.day)}
            {" · ₹"}{j.amount.toFixed(2)}
            {" · "}{j.sourceKey}
          </option>
        ))}

      </datalist>

    </section>
  );
}

export default function Page({
  searchParams
}:{
  searchParams:Promise<{through?:string}>
}){
  return (
    <Suspense fallback={<p>Loading finance journal…</p>}>
      <Content searchParams={searchParams}/>
    </Suspense>
  );
}
