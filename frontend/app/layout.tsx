import type { ReactNode } from "react";

export const metadata = {
  title: "Papers Reader",
  description: "Academic literature retrieval and synthesis",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
