import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import SpaceNav from '@/components/SpaceNav';
import AccountPanel from '@/app/(fr)/tableau-de-bord/compte/AccountPanel';
import { pathFor } from '@/lib/i18n.mjs';
import { spaceTextsFor } from '@/lib/texts/index.mjs';

export default async function SpaceAccountPage({ lang }) {
  const { account: t, deletion } = spaceTextsFor(lang);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`${pathFor('login', lang)}?suite=${pathFor('spaceAccount', lang)}`);
  const { data: isAdmin } = await supabase.rpc('is_admin');
  return (
    <div className="stack">
      <SpaceNav lang={lang} current="spaceAccount" />
      <div>
        <span className="eyebrow">{t.eyebrow}</span>
        <h1>{t.heading}</h1>
      </div>
      <AccountPanel lang={lang} t={t} deletion={deletion} email={user.email || ''} isAdmin={Boolean(isAdmin)} />
    </div>
  );
}
