import { REVIEW_TYPES, SHIFTS, type ReviewInput, type ReviewType, type Shift } from "@/types/review";

export interface FormValues {
  name: string;
  epfNumber: string;
  reviewType: ReviewType | "";
  shift: Shift | "";
  comment: string;
}

export type FormErrors = Partial<Record<keyof FormValues, string>>;

export const EMPTY_FORM: FormValues = {
  name: "",
  epfNumber: "",
  reviewType: "",
  shift: "",
  comment: "",
};

export const LIMITS = { name: 100, epfNumber: 15, comment: 1000 } as const;

// Letters and vowel signs from any script (including Sinhala), the zero-width
// joiner used by Sinhala conjuncts, spaces, dots, apostrophes and hyphens.
const NAME_PATTERN = /^[\p{L}\p{M}‌‍ .'’-]+$/u;
const EPF_PATTERN = /^(?=.*\d)[A-Z0-9/-]{1,15}$/;

export function normalise(values: FormValues): FormValues {
  return {
    ...values,
    name: values.name.trim().replace(/\s+/g, " "),
    epfNumber: values.epfNumber.trim().toUpperCase(),
    comment: values.comment.trim().replace(/\n{3,}/g, "\n\n"),
  };
}

export function validate(raw: FormValues): FormErrors {
  const v = normalise(raw);
  const errors: FormErrors = {};

  if (!v.name) errors.name = "Please enter your name with initials.";
  else if (v.name.length < 3) errors.name = "Name is too short.";
  else if (v.name.length > LIMITS.name) errors.name = `Use ${LIMITS.name} characters or fewer.`;
  else if (!NAME_PATTERN.test(v.name)) errors.name = "Use letters, spaces and dots only.";

  if (!v.epfNumber) errors.epfNumber = "Please enter your EPF number.";
  else if (!EPF_PATTERN.test(v.epfNumber))
    errors.epfNumber = "Enter a valid EPF number (up to 15 characters, with at least one digit).";

  if (!v.reviewType) errors.reviewType = "Please select a review type.";
  if (!v.shift) errors.shift = "Please select your shift.";

  if (!v.comment) errors.comment = "Please enter your comment.";
  else if (v.comment.length < 3) errors.comment = "Comment is too short.";
  else if (v.comment.length > LIMITS.comment)
    errors.comment = `Use ${LIMITS.comment} characters or fewer.`;

  return errors;
}

/** Returns a typed review, or null when the form is not valid. */
export function toReviewInput(raw: FormValues): ReviewInput | null {
  if (Object.keys(validate(raw)).length > 0) return null;
  const v = normalise(raw);
  const reviewType = REVIEW_TYPES.find((t) => t === v.reviewType);
  const shift = SHIFTS.find((s) => s === v.shift);
  return reviewType && shift ? { ...v, reviewType, shift } : null;
}
