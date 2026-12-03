import {accessToken} from '../auth.js';

const endpoint = import.meta.env.VITE_NEON_RPC_URL || 'https://ep-wandering-cell-bdy7o5ks.apirest.c-8.us-east-2.aws.neon.tech/neondb/rest/v1/rpc/';
export async function rpc(name, data = {}) {
  const token = await accessToken();
  if (!token) throw new Error('Entre na sua conta para continuar.');
  const res = await fetch(endpoint + name, {method:'POST',headers:{
    Authorization:'Bearer '+token,'Content-Type':'application/json','Content-Profile':'social','Accept-Profile':'social'
  },body:JSON.stringify(data)});
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.message === 'Conta não encontrada' ? 'Não encontrei uma conta com esse e-mail.' : 'Não foi possível acessar o Flip Flop. Tente novamente.');
  }
  const body = await res.text();
  return body ? JSON.parse(body) : null;
}
