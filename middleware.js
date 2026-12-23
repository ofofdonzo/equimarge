import { isPrivatePath, langOfPath, pathFor } from '@/lib/i18n.mjs';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '@/lib/supabase/config';
import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';

export async function middleware(request) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Sans session, un espace privé renvoie à la page de connexion de la même langue
  const path = request.nextUrl.pathname;
  if (!user && isPrivatePath(path)) {
    const url = request.nextUrl.clone();
    url.pathname = pathFor('login', langOfPath(path));
    url.searchParams.set('suite', path);
    return NextResponse.redirect(url);
  }

  return response;
}

// Le middleware ne tourne que là où la session sert côté serveur : espaces privés et page Contact, dans chaque langue
// (le formulaire de contact préremplit l'e-mail du client connecté). Les autres pages restent statiques.
// Next.js lit cette liste au build : les adresses y sont écrites en toutes lettres (les mêmes que dans lib/i18n.mjs).
export const config = {
  matcher: ['/tableau-de-bord/:path*', '/en/dashboard/:path*', '/es/panel/:path*', '/admin/:path*', '/contact', '/en/contact', '/es/contacto'],
};
