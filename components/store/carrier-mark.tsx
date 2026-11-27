import Image from "next/image";
import { cn } from "@/lib/utils";

/** Official courier logo (files in /public/carriers), shown on a white tile so it reads on any background. */
export function CarrierMark({ name, logo, className }: { id?: string; name: string; short?: string; logo: string; className?: string }) {
  return (
    <span className={cn("inline-flex h-8 items-center rounded-md bg-white px-1.5", className)}>
      <Image src={logo} alt={name} width={120} height={32} className="h-full w-auto max-w-28 object-contain" />
    </span>
  );
}
