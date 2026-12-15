import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Private Gift Exchange",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function PrivateGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
