import "../styles/globals.css";

import type { ReactNode } from "react";

import { PromptBridge } from "../components/dashboard/PromptBridge";

export const metadata = {
  title: "FundFlow Intelligence",
  description: "AML Graph Analytics Dashboard",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans">
        <PromptBridge />
        {children}
      </body>
    </html>
  );
}

