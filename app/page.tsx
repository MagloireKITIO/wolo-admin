import { redirect } from 'next/navigation';

/**
 * Page d'accueil - Redirige vers /login
 */
export default function Home() {
  redirect('/login');
}
