import { NavbarEmpresas } from "@/components/unete/NavbarEmpresas";
import { FooterEmpresas } from "@/components/unete/FooterEmpresas";

export default function UneteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <NavbarEmpresas />
      <main className="flex-1">{children}</main>
      <FooterEmpresas />
    </>
  );
}
