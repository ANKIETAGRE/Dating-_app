import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white">
      <div className="text-center">
        <h1 className="text-5xl font-extrabold text-[#15121d] tracking-tight mb-4">Coy</h1>
        <p className="text-lg text-[#6d6979] max-w-md mx-auto">
          Find out if your crush likes you back. If they don't, nobody ever knows.
        </p>
        <div className="mt-10">
          <Link
            href="/discover"
            className="inline-flex items-center justify-center px-8 py-4 bg-[#15121d] text-white text-base font-bold rounded-full shadow-[3px_3px_0_#15121d] hover:bg-[#d81e63] hover:shadow-[3px_3px_0_#d81e63] transition-all active:translate-[3px_3px]"
          >
            Start Discovering
          </Link>
        </div>
      </div>
    </div>
  );
}
