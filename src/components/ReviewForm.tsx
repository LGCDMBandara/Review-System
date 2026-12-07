"use client";

import { CircleAlert, Eraser, LoaderCircle, Send } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import FormField from "@/components/FormField";
import SetupNotice from "@/components/SetupNotice";
import SuccessModal from "@/components/SuccessModal";
import { isFirebaseConfigured } from "@/lib/firebase";
import { submitReview } from "@/lib/reviews";
import {
  EMPTY_FORM,
  LIMITS,
  toReviewInput,
  validate,
  type FormErrors,
  type FormValues,
} from "@/lib/validation";
import { REVIEW_TYPES, SHIFTS, SHIFT_LABELS } from "@/types/review";

export default function ReviewForm() {
  const [values, setValues] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [slow, setSlow] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [success, setSuccess] = useState(false);

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((errs) => ({ ...errs, [name]: undefined }));
  }

  function handleClear() {
    setValues(EMPTY_FORM);
    setErrors({});
    setSubmitError("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setSubmitError("");

    const found = validate(values);
    setErrors(found);
    const input = toReviewInput(values);
    if (!input) {
      const first = Object.keys(found)[0];
      if (first) document.getElementById(first)?.focus();
      return;
    }
    if (!navigator.onLine) {
      setSubmitError("You are offline. Reconnect to the internet and try again.");
      return;
    }

    setSubmitting(true);
    // Firestore keeps retrying on a weak connection, so tell the user to wait
    // rather than reporting a failure and risking a duplicate submission.
    const slowTimer = window.setTimeout(() => setSlow(true), 10_000);
    try {
      await submitReview(input);
      setValues(EMPTY_FORM);
      setSuccess(true);
    } catch (err) {
      console.error(err);
      setSubmitError("Your review could not be submitted. Please try again.");
    } finally {
      window.clearTimeout(slowTimer);
      setSlow(false);
      setSubmitting(false);
    }
  }

  const props = (id: keyof FormValues) => ({
    id,
    name: id,
    value: values[id],
    onChange: handleChange,
    className: "field",
    "aria-invalid": Boolean(errors[id]),
    "aria-describedby": errors[id] ? `${id}-error` : undefined,
  });

  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="card space-y-5 p-5 sm:p-8">
        {!isFirebaseConfigured && <SetupNotice />}

        <fieldset disabled={submitting} className="space-y-5">
          <FormField id="name" label="Name with Initials" sinhala="මුලකුරු සමඟ නම" error={errors.name}>
            <input {...props("name")} type="text" maxLength={LIMITS.name} autoComplete="name" placeholder="e.g. W. A. S. Perera" />
          </FormField>

          <FormField id="epfNumber" label="EPF Number" sinhala="සේවක අර්ථසාධක අරමුදල් අංකය" error={errors.epfNumber}>
            <input {...props("epfNumber")} type="text" maxLength={LIMITS.epfNumber} autoComplete="off" placeholder="e.g. 12345" />
          </FormField>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField id="reviewType" label="Review Type" sinhala="සමාලෝචන වර්ගය" error={errors.reviewType}>
              <select {...props("reviewType")}>
                <option value="" disabled>Select type</option>
                {REVIEW_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </FormField>

            <FormField id="shift" label="Shift Type" sinhala="සේවා මුරය" error={errors.shift}>
              <select {...props("shift")}>
                <option value="" disabled>Select shift</option>
                {SHIFTS.map((s) => (
                  <option key={s} value={s}>{SHIFT_LABELS[s]}</option>
                ))}
              </select>
            </FormField>
          </div>

          <FormField
            id="comment"
            label="Comment"
            sinhala="අදහස"
            error={errors.comment}
            hint={`${values.comment.length} / ${LIMITS.comment}`}
          >
            <textarea {...props("comment")} rows={5} maxLength={LIMITS.comment} placeholder="Write your comment in English or Sinhala" />
          </FormField>
        </fieldset>

        {submitError && (
          <p role="alert" className="flex gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
            <CircleAlert className="size-5 shrink-0" aria-hidden /> {submitError}
          </p>
        )}
        {slow && (
          <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
            The connection is slow. Please keep this page open.
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" className="btn btn-secondary" onClick={handleClear} disabled={submitting}>
            <Eraser className="size-4" aria-hidden /> Clear
          </button>
          <button type="submit" className="btn btn-primary sm:min-w-44" disabled={submitting || !isFirebaseConfigured}>
            {submitting ? (
              <>
                <LoaderCircle className="size-4 animate-spin" aria-hidden /> Submitting…
              </>
            ) : (
              <>
                <Send className="size-4" aria-hidden /> Submit
              </>
            )}
          </button>
        </div>
      </form>

      {success && <SuccessModal onClose={() => setSuccess(false)} />}
    </>
  );
}
