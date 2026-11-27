import Link from "next/link";
import { BrandMark, BrandName } from "@/components/layout/Brand";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 py-10">
      <Link href="/" className="mb-8 flex flex-col items-center gap-3">
        <BrandMark className="bg-brand-700 size-16 text-white" />
        <BrandName className="text-brand-700 text-3xl" />
      </Link>
      {children}
    </main>
  );
}
