import Link from "next/link";
import MainContainer from "@/component/Container";

export default function NotFound() {
  return (
    <MainContainer className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center">
      <section className="max-w-md text-center">
        <p className="mb-2 text-sm font-semibold text-muted-foreground">404</p>
        <h1 className="text-2xl font-bold">Page not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you are looking for does not exist.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          Return to dashboard
        </Link>
      </section>
    </MainContainer>
  );
}
