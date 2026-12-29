"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, FormField, Input, SelectField, Textarea } from "@/components/ui";

type QuizQuestion = {
  prompt: string;
  options: string[];
  correct: number;
};

const fresh = (): QuizQuestion => ({ prompt: "", options: ["", "", "", ""], correct: 0 });

export function QuizAuthor({ batches }: { batches: { id: string; name: string }[] }) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([fresh()]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [succeeded, setSucceeded] = useState(false);
  const router = useRouter();

  function change(index: number, value: QuizQuestion) {
    setQuestions((previous) => previous.map((question, position) => position === index ? value : question));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setSucceeded(false);
    try {
      const data = Object.fromEntries(new FormData(event.currentTarget));
      for (const key of Object.keys(data)) {
        if (key.startsWith("quizCorrectOption")) delete data[key];
      }
      const response = await fetch("/api/teacher/quizzes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, action: "publish", questions }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to publish quiz.");
      setMessage("Published. Questions and answer keys cannot be edited after publication.");
      setSucceeded(true);
      setQuestions([fresh()]);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to publish.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="grid min-w-0 gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5" onSubmit={submit}>
      <div className="grid min-w-0 gap-4 sm:grid-cols-2">
        <SelectField
          id="quiz-author-batch"
          name="batchId"
          label="Batch *"
          required
          options={batches.map((batch) => ({ value: batch.id, label: batch.name }))}
        />
        <FormField id="quiz-author-title" label="Quiz title">
          <Input id="quiz-author-title" name="title" required minLength={3} maxLength={150} />
        </FormField>
        <div className="sm:col-span-2">
          <FormField id="quiz-author-instructions" label="Instructions">
            <Textarea id="quiz-author-instructions" name="instructions" maxLength={3000} rows={3} />
          </FormField>
        </div>
        <FormField id="quiz-author-closes" label="Last day (UTC, optional)">
          <Input id="quiz-author-closes" name="closesAt" type="date" />
        </FormField>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-foreground">Questions</h3>
          <span className="text-xs text-muted-foreground">{questions.length} / 30</span>
        </div>
        {questions.map((question, index) => (
          <fieldset key={index} className="grid min-w-0 gap-3 rounded-xl border border-border p-3 sm:p-4">
            <legend className="px-1 text-sm font-semibold text-primary">Question {index + 1}</legend>
            <FormField id={`quiz-question-${index}`} label="Prompt">
              <Textarea
                id={`quiz-question-${index}`}
                value={question.prompt}
                required
                maxLength={500}
                rows={2}
                onChange={(event) => change(index, { ...question, prompt: event.target.value })}
              />
            </FormField>
            <div className="grid min-w-0 gap-3 sm:grid-cols-2">
              {question.options.map((option, optionIndex) => (
                <FormField key={optionIndex} id={`quiz-${index}-option-${optionIndex}`} label={`Option ${optionIndex + 1}`}>
                  <Input
                    id={`quiz-${index}-option-${optionIndex}`}
                    value={option}
                    required
                    maxLength={300}
                    onChange={(event) => change(index, {
                      ...question,
                      options: question.options.map((value, position) => position === optionIndex ? event.target.value : value),
                    })}
                  />
                </FormField>
              ))}
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <div className="w-full sm:max-w-xs">
                <SelectField
                  id={`quiz-${index}-correct`}
                  name={`quizCorrectOption${index}`}
                  label="Correct option"
                  value={String(question.correct)}
                  onValueChange={(value) => change(index, { ...question, correct: Number(value ?? 0) })}
                  options={question.options.map((_, optionIndex) => ({ value: String(optionIndex), label: `Option ${optionIndex + 1}` }))}
                />
              </div>
              {questions.length > 1 ? (
                <Button type="button" variant="outline" size="sm" onClick={() => setQuestions((previous) => previous.filter((_, position) => position !== index))}>
                  Remove question
                </Button>
              ) : null}
            </div>
          </fieldset>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" disabled={questions.length >= 30 || busy} onClick={() => setQuestions((previous) => [...previous, fresh()])}>
          Add question
        </Button>
        <Button type="submit" disabled={busy || !batches.length}>
          {busy ? "Publishing…" : "Publish quiz"}
        </Button>
      </div>
      {message ? <Alert role={succeeded ? "status" : "alert"} variant={succeeded ? "success" : "destructive"}>{message}</Alert> : null}
    </form>
  );
}

export function QuizTake({
  quizId,
  admissionId,
  questions,
}: {
  quizId: string;
  admissionId: string;
  questions: { prompt: string; options: string[] }[];
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!window.confirm("Submit your final answers? Only one attempt is allowed.")) return;
    setBusy(true);
    setMessage("");
    setSucceeded(false);
    try {
      const data = new FormData(event.currentTarget);
      const answers = questions.map((_, index) => Number(data.get(`q${index}`)));
      const response = await fetch("/api/student/quizzes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId, admissionId, answers }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to submit answers.");
      setMessage(`Result: ${result.correct} / ${result.total}`);
      setSucceeded(true);
      setSubmitted(true);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to submit answers.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={submit}>
      {questions.map((question, index) => (
        <fieldset key={index} className="min-w-0 rounded-xl border border-border bg-card p-4 sm:p-5" disabled={busy || submitted}>
          <legend className="max-w-full px-1 text-sm font-semibold leading-relaxed text-foreground">{index + 1}. {question.prompt}</legend>
          <div className="mt-2 grid gap-1">
            {question.options.map((option, optionIndex) => (
              <label key={optionIndex} className="flex min-w-0 cursor-pointer items-start gap-3 rounded-lg px-2 py-2.5 text-sm transition-colors hover:bg-muted/60">
                <Input className="mt-0.5 size-4 h-4 w-4 shrink-0 accent-primary" type="radio" name={`q${index}`} value={optionIndex} required />
                <span className="min-w-0 break-words leading-relaxed">{option}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={busy || submitted}>
          {busy ? "Submitting…" : submitted ? "Answers submitted" : "Submit final answers"}
        </Button>
        {message ? <Alert role={succeeded ? "status" : "alert"} variant={succeeded ? "success" : "destructive"} className="min-w-0 flex-1">{message}</Alert> : null}
      </div>
    </form>
  );
}
