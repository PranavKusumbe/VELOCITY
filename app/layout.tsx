import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "@fontsource-variable/inter";
import "./globals.css";
import Shell from "../components/navigation/Shell";
export const metadata = {
  title: {
    default: "VELOCITY V1 — Performance. Redefined.",
    template: "%s | VELOCITY V1",
  },
  description:
    "Explore the design, driving modes and finishes of the VELOCITY V1 electric hypercar concept.",
};
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistSans.variable + " " + GeistMono.variable}>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
