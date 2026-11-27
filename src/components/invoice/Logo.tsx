import logo from "@/assets/pie-solar-logo.png.asset.json";

export function Logo({ className = "" }: { className?: string }) {
  return <img src={logo.url} alt="PIE Solar company logo" className={className} />;
}
