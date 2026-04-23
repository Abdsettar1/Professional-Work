import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import WelcomeScreen from "@/components/starnet/welcome-screen";
import Dashboard from "@/components/starnet/dashboard";
import BrowserChrome from "@/components/starnet/browser-chrome";
import AppStore from "@/components/starnet/app-store";
import { CreatorSanctum } from "@/components/creator/CreatorSanctum";
import StarField from "@/components/starnet/star-field";
import { liquidIdentity, flowEconomy, logger, initializeStarNet } from "@/lib/starnet/core";
import type { LiquidIdentityData, FlowTransaction } from "@/lib/starnet/core";
import { toast } from "sonner";

type AppView = "welcome" | "dashboard" | "browser" | "creator";

export default function Home() {
  const [currentView, setCurrentView] = useState<AppView>("welcome");
  const [identity, setIdentity] = useState<LiquidIdentityData | null>(null);
  const [transactions, setTransactions] = useState<FlowTransaction[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [isAppStoreOpen, setIsAppStoreOpen] = useState(false);

  // Initialize identity on component mount
  useEffect(() => {
    const initializeIdentity = async () => {
      try {
        const exists = await liquidIdentity.exists();
        if (exists) {
          const existingIdentity = await liquidIdentity.load();
          // Re-grant the genesis flow into the in-memory ledger on app reload
          // (ledger is non-persistent; identity.flowBalance holds the source of truth)
          try {
            await initializeStarNet(existingIdentity.id);
          } catch (e) {
            logger.log("WARN", "Home", "Re-init flow ledger failed", e);
          }
          setIdentity(existingIdentity);
          setCurrentView("dashboard");
          logger.log("INFO", "Home", "Existing identity loaded", { id: existingIdentity.id });
        }
      } catch (error) {
        logger.log("WARN", "Home", "Failed to load existing identity", error);
      }
    };

    initializeIdentity();
  }, []);

  // Load transactions when identity changes
  useEffect(() => {
    if (identity) {
      const loadTransactions = async () => {
        try {
          const txs = await flowEconomy.getTransactions(identity.id);
          setTransactions(txs);
        } catch (error) {
          logger.log("WARN", "Home", "Failed to load transactions", error);
        }
      };

      loadTransactions();
    }
  }, [identity]);

  const handleCreateIdentity = async (password: string) => {
    setIsCreating(true);
    try {
      const newIdentity = await liquidIdentity.generate();
      await liquidIdentity.save(password);
      // Grant the genesis flow into the ledger so the dashboard shows real values
      try {
        await initializeStarNet(newIdentity.id);
      } catch (e) {
        logger.log("WARN", "Home", "Failed to grant genesis flow", e);
      }
      setIdentity(newIdentity);
      setCurrentView("dashboard");
      toast.success("تم إنشاء الهوية بنجاح", {
        description: `معرف الهوية: ${newIdentity.id.substring(0, 16)}...`,
      });
      logger.log("INFO", "Home", "New identity created", { id: newIdentity.id });
    } catch (error) {
      toast.error("فشل إنشاء الهوية", {
        description: error instanceof Error ? error.message : "خطأ غير معروف",
      });
      logger.log("ERROR", "Home", "Failed to create identity", error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleNavigateToBrowser = () => {
    setCurrentView("browser");
  };

  const handleNavigateToCreator = () => {
    setCurrentView("creator");
  };

  const handleBackToDashboard = () => {
    setCurrentView("dashboard");
  };

  return (
    <div className="min-h-screen bg-[#0d0d1a] relative overflow-hidden">
      {/* Animated background */}
      <StarField />

      {/* Main content */}
      <AnimatePresence mode="wait">
        {currentView === "welcome" ? (
          <motion.div
            key="welcome"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10"
          >
            <WelcomeScreen onCreateIdentity={handleCreateIdentity} isCreating={isCreating} />
          </motion.div>
        ) : currentView === "dashboard" && identity ? (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10"
          >
            <Dashboard
              identity={identity}
              transactions={transactions}
              onNavigate={handleNavigateToBrowser}
            />
          </motion.div>
        ) : currentView === "browser" && identity ? (
          <motion.div
            key="browser"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10 min-h-screen"
          >
            <BrowserChrome
              identity={{ id: identity.id, flowBalance: identity.flowBalance }}
              onNavigate={handleNavigateToBrowser}
            >
              <div className="flex-1 flex items-center justify-center">
                <button
                  onClick={handleBackToDashboard}
                  className="px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-medium transition-colors"
                >
                  العودة إلى لوحة التحكم
                </button>
              </div>
            </BrowserChrome>
          </motion.div>
        ) : currentView === "creator" ? (
          <motion.div
            key="creator"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10"
          >
            <div className="min-h-screen flex flex-col">
              <CreatorSanctum />
              <button
                onClick={handleBackToDashboard}
                className="fixed bottom-8 right-8 px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-medium transition-colors z-50"
              >
                العودة
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* App Store Modal */}
      {identity && (
        <AppStore isOpen={isAppStoreOpen} onClose={() => setIsAppStoreOpen(false)} identityId={identity.id} />
      )}
    </div>
  );
}
