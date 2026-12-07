"use client";

import { useEffect, useState } from "react";
import { subscribeToReviews } from "@/lib/reviews";
import type { Review } from "@/types/review";

export function useReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    return subscribeToReviews(
      (data) => {
        setReviews(data);
        setError("");
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setError("Could not load reviews. Check your connection and admin permissions.");
        setLoading(false);
      },
    );
  }, [attempt]);

  function retry() {
    setError("");
    setLoading(true);
    setAttempt((n) => n + 1);
  }

  return { reviews, loading, error, retry };
}
