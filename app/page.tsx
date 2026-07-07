import CalculatorLoader from "./components/CalculatorLoader";

export default function Home() {
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-zinc-50 p-4 font-sans dark:bg-black sm:p-8">
      <CalculatorLoader />
    </main>
  );
}
