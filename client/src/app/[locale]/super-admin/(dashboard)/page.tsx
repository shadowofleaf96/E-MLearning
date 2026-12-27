import { redirect } from 'next/navigation';

export default async function SuperAdminPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const resolvedParams = await params;
  redirect(`/${resolvedParams.locale}/super-admin/dashboard`);
}
