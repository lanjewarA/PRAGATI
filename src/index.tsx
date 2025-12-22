import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { WagmiProvider } from 'wagmi';
import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
import '@rainbow-me/rainbowkit/styles.css';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, createConfig } from 'wagmi';
import { injected, walletConnect } from 'wagmi/connectors';
import { filecoinCalibration } from 'wagmi/chains';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
const queryClient = new QueryClient();

const projectId = (process.env.REACT_APP_WALLET_CONNECT_PROJECT_ID as string) || 'demo-project-id';
if (projectId === 'demo-project-id') {
  // Visible notice for developers during local runs
  // Set REACT_APP_WALLET_CONNECT_PROJECT_ID in .env and restart the dev server
  // to enable WalletConnect v2 (RainbowKit requirement)
  // eslint-disable-next-line no-console
  console.warn('WalletConnect projectId missing. Set REACT_APP_WALLET_CONNECT_PROJECT_ID in .env');
}

const connectors = [
  injected(),
  walletConnect({ projectId }),
];

const wagmiConfig = createConfig({
  chains: [filecoinCalibration],
  ssr: false,
  transports: {
    [filecoinCalibration.id]: http(),
  },
  connectors,
});
root.render(
  <React.StrictMode>
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          <App />
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
