import { Spinner } from "@/components/ui/spinner";

interface LoaderProps {
  text?: string;
  className?: string;
  color?: string;
  spinnerSize?: string;
}

export function Loader({
  text = "Loading...",
  className,
  color = "text-blue-500",
  spinnerSize = "size-6",
}: LoaderProps) {
  return (
    <div className={`${className} flex items-center gap-2`}>
      <Spinner className={`${spinnerSize} ${color}`} />
      {text}
    </div>
  );
}
