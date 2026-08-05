import { cn } from "@/lib/cn";

type CheckCircledIconProps = Readonly<{
  className?: string;
}>;

export const CheckCircledIcon = ({ className }: CheckCircledIconProps) => (
  <span aria-hidden className={cn("relative block size-4 shrink-0", className)}>
    <span className="absolute inset-[5.85%] block">
      <svg
        className="block size-full"
        fill="none"
        viewBox="0 0 14.1287 14.1287"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          clipRule="evenodd"
          d="M7.06436 0C3.16282 0 0 3.16282 0 7.06436C0 10.9658 3.16282 14.1287 7.06436 14.1287C10.9659 14.1287 14.1287 10.9658 14.1287 7.06436C14.1287 3.16282 10.9659 0 7.06436 0ZM1.01334 7.06436C1.01334 3.72247 3.72247 1.01333 7.06436 1.01333C10.4062 1.01333 13.1153 3.72247 13.1153 7.06436C13.1153 10.4062 10.4062 13.1154 7.06436 13.1154C3.72247 13.1154 1.01334 10.4062 1.01334 7.06436ZM9.90061 4.97141C10.0701 4.73052 10.0123 4.39783 9.77144 4.22831C9.53052 4.0588 9.19783 4.11667 9.02831 4.35755L6.01887 8.63413L4.77838 7.37068C4.57202 7.16051 4.23434 7.1574 4.02417 7.36377C3.81398 7.57013 3.81089 7.9078 4.01725 8.11798L5.70614 9.83814C5.81703 9.9511 5.97237 10.0089 6.13013 9.996C6.28789 9.9832 6.43177 9.90086 6.52286 9.77136L9.90061 4.97141Z"
          fill="currentColor"
          fillRule="evenodd"
        />
      </svg>
    </span>
  </span>
);
