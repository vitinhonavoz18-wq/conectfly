import Link from "next/link";
import { PawIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-cream px-6 text-center">
      <div>
        <PawIcon className="mx-auto h-16 w-16 text-orange-500" />
        <h1 className="mt-4 font-display text-4xl font-extrabold text-blue-900">Ops! Página não encontrada</h1>
        <p className="mt-2 text-blue-950/70">Parece que esse caminho fugiu para brincar.</p>
        <Link href="/" className="mt-6 inline-block rounded-2xl bg-orange-500 px-6 py-3 font-display font-bold text-white">
          Voltar para o início
        </Link>
      </div>
    </main>
  );
}
