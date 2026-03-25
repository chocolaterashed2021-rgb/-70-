import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import ChatInterface from './components/ChatInterface';
import DocumentAuditor from './components/DocumentAuditor';
import HistoryView from './components/History';
import GoldPrices from './components/GoldPrices';
import SplashScreen from './components/SplashScreen';
import FilesView from './components/Files';
import SmartDocumentAuditorHome from './components/SmartDocumentAuditorHome';
import AuditorTool from './components/AuditorTool';
import AdvisorTool from './components/AdvisorTool';
import TradeAdvisor from './components/TradeAdvisor';
import LegalAuditorTool from './components/LegalAuditorTool';
import Login from './components/Login';
import ServicesList from './components/ServicesList';
import ServiceDetails from './components/ServiceDetails';
import Notifications from './components/Notifications';
import Profile from './components/Profile';
import Settings from './components/Settings';
import Statistics from './components/Statistics';
import GoldIntelligenceSystem from './components/GoldIntelligenceSystem';
import CustomsDeclarationSubmission from './components/CustomsDeclarationSubmission';
import { View, Audit, Chat } from './types';
import { ShieldAlert, AlertCircle } from 'lucide-react';
import { useLanguage } from './contexts/LanguageContext';
import { Toaster } from 'sonner';

// Error Boundary Component
function ErrorBoundaryContent({ error }: { error: any }) {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
      <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-xl max-w-md w-full space-y-6">
        <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto">
          <AlertCircle className="w-8 h-8 text-red-600" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-xl font-bold text-zinc-900 font-display">{t('unexpectedError')}</h2>
          <p className="text-zinc-500 text-sm">{t('errorSubtitle')}</p>
        </div>
        <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100 overflow-auto max-h-40">
          <code className="text-[10px] text-zinc-400 font-mono break-all">
            {error?.message || String(error)}
          </code>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="w-full py-3 bg-zinc-900 text-white rounded-xl font-medium hover:bg-zinc-800 transition-colors"
        >
          {t('reloadApp')}
        </button>
      </div>
    </div>
  );
}

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error: any }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return <ErrorBoundaryContent error={this.state.error} />;
    }
    return this.props.children;
  }
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [activeView, setActiveView] = useState<View>('home');
  const [viewOptions, setViewOptions] = useState<any>(null);
  const [recentAudits, setRecentAudits] = useState<Audit[]>([]);
  const [recentChats, setRecentChats] = useState<Chat[]>([]);
  const { t } = useLanguage();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Listen for Audits
  useEffect(() => {
    if (!user || !isAuthReady) return;

    const q = query(
      collection(db, 'audits'),
      where('uid', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const audits = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Audit));
      setRecentAudits(audits);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'audits');
    });

    return () => unsubscribe();
  }, [user, isAuthReady]);

  // Listen for Chats
  useEffect(() => {
    if (!user || !isAuthReady) return;

    const q = query(
      collection(db, 'chats'),
      where('uid', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const chats = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Chat));
      setRecentChats(chats);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'chats');
    });

    return () => unsubscribe();
  }, [user, isAuthReady]);

  const handleViewChange = (view: View, options?: any) => {
    setActiveView(view);
    setViewOptions(options);
  };

  const renderView = () => {
    switch (activeView) {
      case 'home':
        return <SmartDocumentAuditorHome onViewChange={handleViewChange} />;
      case 'services':
        return <ServicesList onViewChange={handleViewChange} />;
      case 'serviceDetails':
        return <ServiceDetails serviceId={viewOptions?.serviceId} onViewChange={handleViewChange} />;
      case 'dashboard':
        return <Dashboard user={user} onViewChange={handleViewChange} recentAudits={recentAudits.slice(0, 5)} />;
      case 'notifications':
        return <Notifications />;
      case 'profile':
        return <Profile user={user} />;
      case 'settings':
        return <Settings />;
      case 'statistics':
        return <Statistics />;
      case 'goldIntelligence':
        return <GoldIntelligenceSystem user={user} auditId={viewOptions?.auditId} />;
      case 'customsDeclaration':
        return <CustomsDeclarationSubmission />;
      case 'chat':
        return <ChatInterface user={user} initialPersona={viewOptions?.persona} chatId={viewOptions?.chatId} />;
      case 'audit':
        return <DocumentAuditor user={user} onAuditComplete={() => {}} auditId={viewOptions?.auditId} />;
      case 'history':
        return <HistoryView chats={recentChats} audits={recentAudits} onViewChange={handleViewChange} />;
      case 'gold':
        return <GoldPrices />;
      case 'files':
        return <FilesView audits={recentAudits} />;
      case 'auditorTool':
        return <AuditorTool />;
      case 'advisorTool':
        return <AdvisorTool userRole="user" />;
      case 'tradeAdvisor':
        return <TradeAdvisor />;
      case 'legalAuditor':
        return <LegalAuditorTool user={user} auditId={viewOptions?.auditId} />;
      default:
        return <SmartDocumentAuditorHome onViewChange={handleViewChange} />;
    }
  };

  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="w-12 h-12 border-4 border-emerald-600/20 border-t-emerald-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  return (
    <ErrorBoundary>
      <Layout activeView={activeView} onViewChange={handleViewChange} user={user}>
        {renderView()}
      </Layout>
    </ErrorBoundary>
  );
}
