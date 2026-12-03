import { NextResponse, type NextRequest } from "next/server";

/**
 * Langues : le français reste à la racine (/voyages), l'anglais vit sous /en.
 * Les adresses sans préfixe sont réécrites (sans changer l'URL affichée) vers /fr, où se
 * trouvent les pages françaises ; /fr/… tapé à la main redirige vers l'adresse sans préfixe.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/en" || pathname.startsWith("/en/")) return;
  // Images générées (partage, icônes) : Next les sert sous /fr/…, on les laisse passer.
  if (/^\/fr\/.*(opengraph-image|twitter-image|icon|apple-icon)(-\w+)?$/.test(pathname)) return;

  const url = request.nextUrl.clone();
  if (pathname === "/fr" || pathname.startsWith("/fr/")) {
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  url.pathname = pathname === "/" ? "/fr" : `/fr${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Pas les fichiers internes de Next et de Vercel (mesure d’audience), ni les fichiers
  // publics (images, sons, favicon…).
  matcher: ["/((?!_next|_vercel|.*\\..*).*)"],
};
