
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { tonWalletService } from './services/tonService';
import { referralService } from './services/referralService';

// Enhanced TON Connect initialization with proper domain
const initializeTonConnect = async () => {
  try {
    // Wait for TON Connect UI to be available
    if (typeof window !== 'undefined' && (window as any).TonConnectUI) {
      const TonConnectUI = (window as any).TonConnectUI;
      
      // Initialize with proper configuration for get-gems-nft.vercel.app
      const tonConnectUI = new TonConnectUI({
        manifestUrl: 'https://get-gems-nft.vercel.app/tonconnect-manifest.json',
        buttonRootId: null, // We'll handle the button manually
        uiPreferences: {
          theme: 'LIGHT',
          borderRadius: 'm',
          colorsSet: {
            [TonConnectUI.THEME.LIGHT]: {
              connectButton: {
                background: '#0098EA',
                foreground: '#FFFFFF'
              },
              accent: '#0098EA',
              telegramButton: '#0088CC'
            }
          }
        },
        walletsListConfiguration: {
          includeWallets: [
            {
              name: 'Tonkeeper',
              aboutUrl: 'https://tonkeeper.com',
              imageUrl: 'https://tonkeeper.com/assets/tonconnect-icon.png',
              tondns: 'tonkeeper.ton',
              platforms: ['ios', 'android', 'chrome', 'firefox'],
              universalLink: 'https://app.tonkeeper.com/ton-connect',
              deepLink: 'tonkeeper-tc://',
              bridgeUrl: 'https://bridge.tonapi.io/bridge',
              jsBridgeKey: 'tonkeeper'
            },
            {
              name: 'OpenMask',
              aboutUrl: 'https://www.openmask.app/',
              imageUrl: 'https://www.openmask.app/img/logo.png',
              platforms: ['chrome'],
              bridgeUrl: 'https://bridge.tonapi.io/bridge',
              jsBridgeKey: 'openmask'
            },
            {
              name: 'MyTonWallet',
              aboutUrl: 'https://mytonwallet.io',
              imageUrl: 'https://mytonwallet.io/icon-256.png',
              platforms: ['chrome', 'ios', 'android'],
              universalLink: 'https://connect.mytonwallet.org',
              bridgeUrl: 'https://bridge.tonapi.io/bridge',
              jsBridgeKey: 'mytonwallet'
            }
          ]
        },
        actionsConfiguration: {
          skipRedirectToWallet: 'never',
          returnStrategy: 'back',
          twaReturnUrl: 'https://get-gems-nft.vercel.app'
        }
      });

      // Initialize wallet service with enhanced configuration
      tonWalletService.initialize(tonConnectUI);
      
      console.log('✅ TON Connect initialized successfully for get-gems-nft.vercel.app');
      console.log('🔗 Manifest URL:', 'https://get-gems-nft.vercel.app/tonconnect-manifest.json');
      
      // Make tonConnectUI globally available
      (window as any).tonConnectUI = tonConnectUI;
      
      // Add connection status listener
      tonConnectUI.onStatusChange((wallet) => {
        if (wallet) {
          console.log('✅ Wallet connected:', wallet.account.address);
        } else {
          console.log('❌ Wallet disconnected');
        }
      });
      
    } else {
      console.warn('⚠️ TonConnectUI not available, retrying...');
      setTimeout(initializeTonConnect, 1000);
    }
  } catch (error) {
    console.error('❌ Failed to initialize TON Connect:', error);
    setTimeout(initializeTonConnect, 2000);
  }
};

// Initialize services
tonWalletService.loadFromStorage();
referralService.loadFromStorage();

// Initialize TON Connect when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeTonConnect);
} else {
  initializeTonConnect();
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
