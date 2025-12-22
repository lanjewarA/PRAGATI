import { ConnectButton } from '@rainbow-me/rainbowkit';

export const WalletConnect = () => {
  return (
    <ConnectButton.Custom>
      {({ account, chain, openChainModal, openConnectModal, authenticationStatus, mounted }) => {
        const ready = mounted && authenticationStatus !== 'loading';
        const connected = ready && account && chain && (!authenticationStatus || authenticationStatus === 'authenticated');
        if (!connected) {
          return (
            <button onClick={openConnectModal} type="button" className="inline-flex items-center px-4 py-2 border border-gray-200 bg-white hover:border-gray-400">
              Connect Wallet
            </button>
          );
        }
        if (chain?.unsupported) {
          return (
            <button onClick={openChainModal} className="inline-flex items-center px-4 py-2 border border-gray-200 bg-white hover:border-gray-400">
              Wrong network
            </button>
          );
        }
        return null;
      }}
    </ConnectButton.Custom>
  );
};

export default WalletConnect;


