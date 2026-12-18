import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { DEFAULT_LANG, isLang, pathFor } from '@/lib/i18n.mjs';

export async function POST(request) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  // Retour à l'accueil, dans la langue de la page quittée
  const lang = new URL(request.url).searchParams.get('langue');
  return NextResponse.redirect(new URL(pathFor('home', isLang(lang) ? lang : DEFAULT_LANG), request.url), { status: 303 });
}
