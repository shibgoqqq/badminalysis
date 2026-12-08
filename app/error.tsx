"use client";

import MainContainer from "@/component/Container";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <MainContainer className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center">
      <section className="max-w-md text-center">
        <p className="mb-2 text-sm font-semibold text-destructive">Something went wrong</p>
        <h1 className="text-2xl font-bold">Unable to load this page</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          An unexpected error occurred. Try loading the page again.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          Try again
        </button>
      </section>
    </MainContainer>
  );
}
