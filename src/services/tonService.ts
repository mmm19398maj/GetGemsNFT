
import { TonConnectUI } from '@tonconnect/ui';

interface WalletInfo {
  address: string;
  balance?: string;
  isConnected: boolean;
  connectedAt: number;
}

class TonWalletService {
  private tonConnectUI: TonConnectUI | null = null;
  private connectedWallets: Map<string, WalletInfo> = new Map();
  private readonly STORAGE_KEY = 'ton_connected_wallets';

  initialize(tonConnectUI: TonConnectUI) {
    this.tonConnectUI = tonConnectUI;
    
    // Enhanced connection listener with proper error handling
    this.tonConnectUI.onStatusChange((wallet) => {
      if (wallet) {
        console.log('✅ Wallet connected successfully:', wallet.account.address);
        this.addConnectedWallet(wallet.account.address);
        
        // Trigger connection success callback
        this.onWalletConnected(wallet.account.address);
      } else {
        console.log('❌ Wallet disconnected');
        this.onWalletDisconnected();
      }
    });

    // Add connection error handling
    this.tonConnectUI.onModalStateChange((state) => {
      if (state.status === 'closed' && !this.tonConnectUI?.connected) {
        console.log('⚠️ Connection modal closed without connecting');
      }
    });

    console.log('🔧 TON Wallet Service initialized with enhanced configuration');
  }

  private onWalletConnected(address: string) {
    // Custom logic when wallet connects successfully
    console.log('🎉 Wallet connection successful:', address);
    
    // You can add custom logic here like:
    // - Show success notification
    // - Update UI state
    // - Track analytics
    // - Initialize user session
  }

  private onWalletDisconnected() {
    // Custom logic when wallet disconnects
    console.log('👋 Wallet disconnected');
    
    // You can add custom logic here like:
    // - Clear user session
    // - Reset UI state
    // - Show disconnection message
  }

  async connectWallet(): Promise<boolean> {
    if (!this.tonConnectUI) {
      console.error('❌ TON Connect UI not initialized');
      return false;
    }

    try {
      console.log('🔄 Opening wallet connection modal...');
      
      // Open the connection modal
      this.tonConnectUI.openModal();
      
      // Wait for connection with timeout
      return new Promise((resolve) => {
        const timeout = setTimeout(() => {
          console.log('⏰ Connection timeout');
          resolve(false);
        }, 30000); // 30 second timeout

        const unsubscribe = this.tonConnectUI!.onStatusChange((wallet) => {
          if (wallet) {
            clearTimeout(timeout);
            unsubscribe();
            console.log('✅ Connection successful!');
            resolve(true);
          }
        });
      });
    } catch (error) {
      console.error('❌ Failed to connect wallet:', error);
      return false;
    }
  }

  async disconnectWallet(): Promise<void> {
    if (!this.tonConnectUI) {
      console.error('❌ TON Connect UI not initialized');
      return;
    }

    try {
      await this.tonConnectUI.disconnect();
      this.connectedWallets.clear();
      this.saveToStorage();
      console.log('✅ Wallet disconnected successfully');
    } catch (error) {
      console.error('❌ Failed to disconnect wallet:', error);
    }
  }

  addConnectedWallet(address: string): void {
    const walletInfo: WalletInfo = {
      address,
      isConnected: true,
      connectedAt: Date.now()
    };
    
    this.connectedWallets.set(address, walletInfo);
    this.saveToStorage();
    
    console.log('💾 Wallet saved:', address);
  }

  getConnectedWallets(): WalletInfo[] {
    return Array.from(this.connectedWallets.values());
  }

  isWalletConnected(address?: string): boolean {
    if (!address) {
      return this.tonConnectUI?.connected || false;
    }
    return this.connectedWallets.has(address);
  }

  getCurrentWallet(): WalletInfo | null {
    if (!this.tonConnectUI?.connected) {
      return null;
    }

    const address = this.tonConnectUI.account?.address;
    if (!address) {
      return null;
    }

    return this.connectedWallets.get(address) || null;
  }

  private saveToStorage(): void {
    try {
      const walletsArray = Array.from(this.connectedWallets.entries());
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(walletsArray));
    } catch (error) {
      console.error('❌ Failed to save wallets to storage:', error);
    }
  }

  loadFromStorage(): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const walletsArray = JSON.parse(stored);
        this.connectedWallets = new Map(walletsArray);
        console.log('📂 Loaded wallets from storage:', this.connectedWallets.size);
      }
    } catch (error) {
      console.error('❌ Failed to load wallets from storage:', error);
    }
  }

  // Enhanced transaction methods
  async sendTransaction(to: string, amount: string, message?: string): Promise<boolean> {
    if (!this.tonConnectUI?.connected) {
      console.error('❌ Wallet not connected');
      return false;
    }

    try {
      const transaction = {
        validUntil: Math.floor(Date.now() / 1000) + 300, // 5 minutes
        messages: [
          {
            address: to,
            amount: amount,
            payload: message || ''
          }
        ]
      };

      const result = await this.tonConnectUI.sendTransaction(transaction);
      console.log('✅ Transaction sent:', result);
      return true;
    } catch (error) {
      console.error('❌ Transaction failed:', error);
      return false;
    }
  }

  // Get wallet balance (if available)
  async getBalance(): Promise<string | null> {
    if (!this.tonConnectUI?.connected) {
      return null;
    }

    try {
      // This would require additional TON SDK integration
      // For now, return placeholder
      return '0.00 TON';
    } catch (error) {
      console.error('❌ Failed to get balance:', error);
      return null;
    }
  }

  // Utility methods
  formatAddress(address: string): string {
    if (address.length <= 8) return address;
    return `${address.slice(0, 4)}...${address.slice(-4)}`;
  }

  isValidTonAddress(address: string): boolean {
    // Basic TON address validation
    return /^[0-9a-fA-F]{48}$/.test(address.replace(/[:-]/g, ''));
  }
}

export const tonWalletService = new TonWalletService();
