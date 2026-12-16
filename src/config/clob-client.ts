// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
import 'dotenv/config';
import { Wallet, JsonRpcProvider } from 'ethers';
import { V5SignerAdapter } from '../utils/web3-utils';

const HOST = 'https://clob.polymarket.com';
const CHAIN_ID = 137;

export async function createClobClient() {
  const { ClobClient } = await import('@polymarket/clob-client');

  const privateKey = process.env.PRIVATE_KEY?.trim();
  if (!privateKey) {
    throw new Error('PRIVATE_KEY is missing');
  }

  const rpcUrl = process.env.RPC_URL?.trim();
  if (!rpcUrl) {
    throw new Error('RPC_URL is missing');
  }

  const credsRaw = process.env.POLYMARKET_API_CREDS?.trim();
  if (!credsRaw) {
    throw new Error('POLYMARKET_API_CREDS is missing');
  }

  const apiCreds = JSON.parse(credsRaw);
  const provider = new JsonRpcProvider(rpcUrl);
  const wallet = new Wallet(privateKey, provider);
  const signer = new V5SignerAdapter(wallet);

  return new ClobClient(
    HOST,
    CHAIN_ID,
    signer as any,
    apiCreds,
    2,
    process.env.FUNDER_ADDRESS,
  );
}
