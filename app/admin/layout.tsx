import { auth } from '@clerk/nextjs/server';
import AdminShell from './_components/AdminShell';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Protegemos todas las rutas anidadas en /admin
  await auth.protect();

  return (
    <AdminShell>
      {children}
    </AdminShell>
  );
}
