import { redirect } from 'next/navigation';

export default async function InstructorPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const resolvedParams = await params;
  redirect(`/${resolvedParams.locale}/instructor/dashboard`);
}
