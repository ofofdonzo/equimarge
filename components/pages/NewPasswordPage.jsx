import NewPasswordForm from '@/components/NewPasswordForm';
import { textsFor } from '@/lib/texts/index.mjs';

export default function NewPasswordPage({ lang }) {
  return (
    <div className="auth" style={{ gridTemplateColumns: 'minmax(0, 480px)', justifyContent: 'center' }}>
      <NewPasswordForm lang={lang} t={textsFor(lang).newPassword} />
    </div>
  );
}
