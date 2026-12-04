import { createInternalNeonAuth } from '@neon/auth';

const authUrl = import.meta.env.VITE_NEON_AUTH_URL;
let session;
let client = null;
export const accessToken = () => session?.getJWTToken();
let currentUser = null;
const listeners = new Set();

function publish() { listeners.forEach((listener) => listener(currentUser)); }

export async function initAuth() {
  if (!authUrl) return { configured: false, user: null };
  session = createInternalNeonAuth(authUrl);
  client = session.adapter;
  try {
    const { data, error } = await client.getSession();
    if (error) throw error;
    currentUser = data?.user ?? null;
    publish();
    return { configured: true, user: currentUser };
  } catch (error) {
    console.error('Neon Auth session check failed', error);
    return { configured: true, user: null, error };
  }
}

export function subscribeAuth(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function signInWithGoogle() {
  if (!client) throw new Error('Neon Auth não está configurado.');
  const { error } = await client.signIn.social({ provider: 'google', callbackURL: window.location.href });
  if (error) throw error;
}

export async function signOut() {
  if (!client) return;
  if(import.meta.env.VITE_FLIPFLOP_BETA==='true'){
    const response=await fetch('/beta/sair',{method:'POST'});
    if(!response.ok)throw new Error('Não foi possível encerrar a sessão do beta.');
  }
  const { error } = await client.signOut();
  if (error) throw error;
  currentUser = null;
  publish();
}
