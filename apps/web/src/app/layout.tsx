import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Thiệp cưới điện tử",
  description: "Thiệp cưới điện tử",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
