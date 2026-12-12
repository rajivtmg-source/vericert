import { createConnector } from "wagmi";
import { getAddress, numberToHex } from "viem";

/**
 * Minimal injected-wallet connector (MetaMask & friends).
 *
 * We implement this ourselves instead of importing `wagmi/connectors`
 * because that entry point pulls in heavy optional connector SDKs
 * (Coinbase, WalletConnect, …) with dependency issues we don't need.
 * Everything here is plain EIP-1193.
 */
function getEthereum() {
  if (typeof window === "undefined") return undefined;
  return window.ethereum;
}

export function metaMaskConnector() {
  return createConnector((config) => {
    let listenersAttached = false;

    function attach(provider) {
      if (!provider || !provider.on || listenersAttached) return;
      provider.on("accountsChanged", (accounts) => {
        if (!accounts || accounts.length === 0) {
          config.emitter.emit("disconnect");
        } else {
          config.emitter.emit("change", {
            accounts: accounts.map((a) => getAddress(a)),
          });
        }
      });
      provider.on("chainChanged", (chainId) => {
        config.emitter.emit("change", { chainId: Number(chainId) });
      });
      provider.on("disconnect", () => {
        config.emitter.emit("disconnect");
      });
      listenersAttached = true;
    }

    async function getChainId() {
      const provider = getEthereum();
      const hex = await provider.request({ method: "eth_chainId" });
      return Number(hex);
    }

    async function switchChain({ chainId }) {
      const provider = getEthereum();
      const chain = config.chains.find((c) => c.id === chainId);
      if (!chain) throw new Error(`Chain ${chainId} is not configured in this app`);
      try {
        await provider.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: numberToHex(chainId) }],
        });
      } catch (err) {
        const code = err?.code ?? err?.data?.originalError?.code;
        if (code === 4902) {
          // Chain unknown to the wallet — ask to add it, then switch.
          await provider.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: numberToHex(chainId),
                chainName: chain.name,
                nativeCurrency: chain.nativeCurrency,
                rpcUrls: chain.rpcUrls.default.http,
                blockExplorerUrls: chain.blockExplorers
                  ? [chain.blockExplorers.default.url]
                  : undefined,
              },
            ],
          });
        } else {
          throw err;
        }
      }
      return chain;
    }

    return {
      id: "vericert-injected",
      name: "MetaMask / Injected",
      type: "injected",

      async setup() {
        attach(getEthereum());
      },

      async connect({ chainId } = {}) {
        const provider = getEthereum();
        if (!provider) {
          throw new Error(
            "No injected wallet found. Install MetaMask (or another browser wallet) and refresh."
          );
        }
        attach(provider);
        const accounts = await provider.request({ method: "eth_requestAccounts" });
        let currentChainId = await getChainId();
        if (chainId && currentChainId !== chainId) {
          try {
            await switchChain({ chainId });
            currentChainId = chainId;
          } catch {
            /* user declined the network switch — stay on the current chain */
          }
        }
        return {
          accounts: accounts.map((a) => getAddress(a)),
          chainId: currentChainId,
        };
      },

      async disconnect() {
        /* injected wallets have no programmatic disconnect */
      },

      async getAccounts() {
        const provider = getEthereum();
        if (!provider) return [];
        const accounts = await provider.request({ method: "eth_accounts" });
        return accounts.map((a) => getAddress(a));
      },

      async getChainId() {
        return getChainId();
      },

      async getProvider() {
        return getEthereum();
      },

      async isAuthorized() {
        const provider = getEthereum();
        if (!provider) return false;
        const accounts = await provider.request({ method: "eth_accounts" });
        return accounts.length > 0;
      },

      async switchChain({ chainId }) {
        return switchChain({ chainId });
      },
    };
  });
}
