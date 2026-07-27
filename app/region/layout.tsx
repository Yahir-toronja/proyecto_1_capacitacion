import { Navbar } from "@/components/compartidos/navbar";

export default function RegionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}
