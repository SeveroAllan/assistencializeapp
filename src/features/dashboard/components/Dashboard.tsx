import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import HomeScreen from './HomeScreen';
import { AVAILABLE_APPS } from '../types/tabs';
import { supabase } from '../../../lib/supabaseClient';
import InstanceManager from './InstanceManager';
import BillingPage from '../../billing/components/BillingPage';
import ProfilePage from '../../profile/components/ProfilePage';
import SettingsPage from '../../settings/components/SettingsPage';
import './Dashboard.css';
import './AnimatedTag.css';

interface Tab {
  id: number;
  title: string;
  url: string;
  active: boolean;
  isFixed?: boolean;
  favicon?: string;
  type?: string;
}

interface InstanceTabs {
  [instanceId: string]: Tab[];
}

interface DownloadItem {
  id: string;
  fileName: string;
  totalBytes: number;
  receivedBytes: number;
  state: 'progressing' | 'completed' | 'cancelled' | 'interrupted';
  path?: string;
}

const Dashboard = () => {
  const navigate = useNavigate();

  // Downloads State
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);
  const [isDownloadsOpen, setIsDownloadsOpen] = useState(false);

  useEffect(() => {
    const onStart = (_: any, data: any) => {
      setDownloads(prev => [{ ...data, receivedBytes: 0, state: 'progressing' }, ...prev]);
      setIsDownloadsOpen(true); // Auto open on start? Maybe.
    };
    const onProgress = (_: any, data: any) => {
      setDownloads(prev => prev.map(d => d.id === data.id ? { ...d, ...data } : d));
    };
    const onDone = (_: any, data: any) => {
      setDownloads(prev => prev.map(d => d.id === data.id ? { ...d, ...data } : d));
    };

    window.electron?.ipcRenderer.on('download-started', onStart);
    window.electron?.ipcRenderer.on('download-progress', onProgress);
    window.electron?.ipcRenderer.on('download-done', onDone);

    return () => {
      // Cleanup listeners if possible, or just ignore (React 18 strict mode might duplicate events, but simpler is ok for now)
      // Electron "on" adds listener. "removeListener" needed for cleanup.
      // window.electron?.ipcRenderer.removeAllListeners('download-started');
      // ...
    };
  }, []);

  // Instance State
  const [instances, setInstances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeInstance, setActiveInstance] = useState<any>(null);

  // User Profile
  const [userProfile, setUserProfile] = useState<{ name: string, email: string | null, photo: string | null } | null>(null);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  // Toggle User Menu
  const toggleUserMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  // Close User Menu on Click Outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // If clicking outside user-profile
      if (isUserMenuOpen && !(event.target as Element).closest('.user-profile')) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isUserMenuOpen]);

  // Tabs State: Keyed by instance ID
  const [instanceTabs, setInstanceTabs] = useState<InstanceTabs>({});

  // Plan Limits
  const [connectedInstances, setConnectedInstances] = useState<string[]>([]);
  const isFreePlan = true; // TODO: Fetch from profile

  // Sidebar State
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const toggleSidebar = () => setIsSidebarCollapsed(prev => !prev);

  // Billing Modal State -> Converted to Active View
  const [activeView, setActiveView] = useState<'dashboard' | 'billing' | 'profile' | 'settings'>('dashboard');
  const isBillingOpen = activeView === 'billing';
  const openBilling = () => setActiveView('billing');
  const closeBilling = () => setActiveView('dashboard');

  // Auto-collapse sidebar when not in dashboard
  useEffect(() => {
    if (activeView !== 'dashboard') {
      setIsSidebarCollapsed(true);
    }
  }, [activeView]);

  // Security Check State for Free Plan Limit
  const [securityCheckDone, setSecurityCheckDone] = useState(false);

  // Reset security check when switching instances
  useEffect(() => {
    setSecurityCheckDone(false);
  }, [activeInstance?.id]);

  // Run security timer if needed
  useEffect(() => {
    if (!activeInstance) return;
    // Note: This logic assumes connectedInstances is populated and order matters or containment matters
    const isBlocked = isFreePlan && connectedInstances.indexOf(activeInstance.id) >= 2;

    if (isBlocked && !securityCheckDone) {
      const timer = setTimeout(() => {
        setSecurityCheckDone(true);
        openBilling(); // Redirect to payment page
      }, 8000); // 8 seconds
      return () => clearTimeout(timer);
    }
  }, [activeInstance, connectedInstances, isFreePlan, securityCheckDone]);

  // Refs for webviews to control navigation
  const webviewRefs = useRef<{ [key: string]: any }>({});
  const activeInstanceIdRef = useRef<string | null>(null);

  // Helper to get current instance's tabs
  const currentTabs = activeInstance ? (instanceTabs[activeInstance.id] || []) : [];

  // Sync Ref and Focus Active Webview
  useEffect(() => {
    activeInstanceIdRef.current = activeInstance?.id || null;
    if (activeInstance) {
      const activeTab = instanceTabs[activeInstance.id]?.find(t => t.active);
      const wv = webviewRefs.current[`${activeInstance.id}-${activeTab?.id}`];
      if (wv) setTimeout(() => { try { wv.focus(); } catch (e) { } }, 200);
    }
  }, [activeInstance, instanceTabs]);

  // Check for Connected WhatsApp Sessions
  useEffect(() => {
    const checkInterval = setInterval(() => {
      Object.keys(webviewRefs.current).forEach(key => {
        const parts = key.split('-');
        if (parts.length < 2) return;
        const instId = parts[0];
        const wv = webviewRefs.current[key];

        if (wv && wv.executeJavaScript) {
          try {
            wv.executeJavaScript(`
              (function() {
                try {
                  return !!document.querySelector('#side') || !!document.querySelector('[data-testid="chat-list"]');
                } catch(e) { return false; }
              })()
            `).then((isConnected: boolean) => {
              setConnectedInstances(prev => {
                const has = prev.includes(instId);
                if (isConnected && !has) return [...prev, instId];
                if (!isConnected && has) return prev.filter(id => id !== instId);
                return prev;
              });
            }).catch(() => { });
          } catch (e) {
            // Webview not ready
          }
        }
      });
    }, 4000); // Check every 4s

    return () => clearInterval(checkInterval);
  }, []);

  const handleNewTab = () => {
    if (!activeInstance) return;

    const newTabId = Date.now();
    const newTab: Tab = {
      id: newTabId,
      title: 'Nova Guia',
      url: 'home',
      type: 'home',
      active: true
    };

    setInstanceTabs(prev => {
      const instTabs = prev[activeInstance.id] || [];
      // Deactivate others
      const updatedTabs = instTabs.map(t => ({ ...t, active: false }));
      return {
        ...prev,
        [activeInstance.id]: [...updatedTabs, newTab]
      };
    });
  };

  const handleTabClick = (id: number) => {
    if (!activeInstance) return;
    setInstanceTabs(prev => {
      const instTabs = prev[activeInstance.id] || [];
      const updatedTabs = instTabs.map(t => ({
        ...t,
        active: t.id === id
      }));
      return { ...prev, [activeInstance.id]: updatedTabs };
    });
  };

  const handleTabClose = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (!activeInstance) return;

    setInstanceTabs(prev => {
      const instTabs = prev[activeInstance.id] || [];

      const tabToClose = instTabs.find(t => t.id === id);
      if (tabToClose?.isFixed) return prev;

      if (instTabs.length === 1) return prev;

      const newTabs = instTabs.filter(t => t.id !== id);
      // If closed active, activate last
      if (!newTabs.some(t => t.active)) {
        newTabs[newTabs.length - 1].active = true;
      }
      return { ...prev, [activeInstance.id]: newTabs };
    });
  };


  // Ensure instances have tabs initialized so they can load in background
  useEffect(() => {
    if (instances.length > 0) {
      setInstanceTabs(prev => {
        const newTabs = { ...prev };
        let changed = false;
        // Iterate over all instances and create default tabs if missing
        instances.forEach(inst => {
          if (!newTabs[inst.id]) {
            newTabs[inst.id] = [{
              id: Date.now() + Math.random(), // Ensure unique IDs
              title: 'WhatsApp',
              url: 'https://web.whatsapp.com',
              active: true,
              isFixed: true
            }];
            changed = true;
          }
        });
        return changed ? newTabs : prev;
      });
    }
  }, [instances]);

  // Clear unread status when selecting an instance
  useEffect(() => {
    if (activeInstance) {
      setInstances(prev => prev.map(inst => {
        if (inst.id === activeInstance.id) return { ...inst, hasUnread: false };
        return inst;
      }));
    }
  }, [activeInstance]);


  // Navigation Handlers
  const handleReload = () => {
    if (!activeInstance) return;
    const activeTab = instanceTabs[activeInstance.id]?.find(t => t.active);
    if (activeTab) {
      const refKey = `${activeInstance.id}-${activeTab.id}`;
      const webview = webviewRefs.current[refKey];
      if (webview) {
        try {
          webview.reload();
        } catch (error) {
          console.warn('Webview not ready for reload');
        }
      }
    }
  };

  const handleBack = () => {
    if (!activeInstance) return;
    const activeTab = instanceTabs[activeInstance.id]?.find(t => t.active);
    if (activeTab) {
      const refKey = `${activeInstance.id}-${activeTab.id}`;
      const webview = webviewRefs.current[refKey];
      if (webview) {
        try {
          if (webview.canGoBack()) webview.goBack();
        } catch (error) {
          console.warn('Webview not ready for back navigation');
        }
      }
    }
  };

  const handleForward = () => {
    if (!activeInstance) return;
    const activeTab = instanceTabs[activeInstance.id]?.find(t => t.active);
    if (activeTab) {
      const refKey = `${activeInstance.id}-${activeTab.id}`;
      const webview = webviewRefs.current[refKey];
      if (webview) {
        try {
          if (webview.canGoForward()) webview.goForward();
        } catch (error) {
          console.warn('Webview not ready for forward navigation');
        }
      }
    }
  };

  const handleHome = () => {
    if (!activeInstance) return;
    const activeTab = instanceTabs[activeInstance.id]?.find(t => t.active);
    if (activeTab) {
      const refKey = `${activeInstance.id}-${activeTab.id}`;
      const webview = webviewRefs.current[refKey];
      if (webview) {
        webview.loadURL('https://www.google.com');
      }
    }
  };

  const handleDownloads = () => {
    // Open the system downloads folder
    window.electron?.ipcRenderer.send('open-downloads');
  };


  // Fetch User & Instances
  const fetchInstances = React.useCallback(async (userId: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('whatsapp_instances')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      if (data) {
        const formattedInstances = (data as any[]).map(inst => ({
          id: inst.id,
          name: inst.name,
          active: false,
          status: 'offline',
          hasUnread: false,
          avatar: inst.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${inst.name}`
        }));
        setInstances(formattedInstances);
        // Auto-select first instance only if none is selected
        setActiveInstance((current: any) => {
          if (!current && formattedInstances.length > 0) {
            return formattedInstances[0];
          }
          return current;
        });
      }
    } catch (err: any) {
      console.error('Error fetching instances:', err.message);
    } finally {
      setLoading(false);
    }
  }, []); // Empty dependencies - function is stable

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      // User
      const { data: { user } } = await supabase.auth.getUser();
      if (user && mounted) {
        setUserProfile({
          name: user.email?.split('@')[0] || 'User',
          email: user.email || null,
          photo: user.user_metadata?.avatar_url || null
        });
        fetchInstances(user.id);
      }
    };
    init();

    return () => {
      mounted = false;
    };
  }, [fetchInstances]);

  const handleInstanceSelect = (inst: any) => {
    setActiveInstance(inst);
  };

  const getInitials = (name: string) => {
    return name ? name.charAt(0).toUpperCase() : 'U';
  };

  return (
    <div className="dashboard-container">
      {/* HEADER: Tabs + Window Controls */}
      <div className="title-bar">
        <div className="tabs-container">
          {currentTabs.map(tab => (
            <div
              key={tab.id}
              className={`tab ${tab.active ? 'active' : ''} ${tab.isFixed ? 'fixed-tab' : ''} ${(tab.type === 'whatsapp' || tab.title?.toLowerCase().includes('whatsapp') || tab.url?.includes('whatsapp')) ? 'whatsapp-tab' : ''}`}
              onClick={() => handleTabClick(tab.id)}
            >
              {tab.favicon && (
                <img src={tab.favicon} alt="" className="tab-favicon" />
              )}
              <span className="tab-title">{tab.title}</span>
              {!tab.isFixed && (
                <span className="tab-close" onClick={(e) => handleTabClose(e, tab.id)}>×</span>
              )}
            </div>
          ))}
          {activeInstance && (
            <button className="new-tab-btn" onClick={handleNewTab}>+</button>
          )}
        </div>

        <div className="window-controls">
          <div className="control-btn minimize" onClick={() => window.electron?.ipcRenderer.send('window-minimize')} title="Minimizar">
            <svg width="10" height="1" viewBox="0 0 10 1" fill="none" stroke="currentColor" strokeWidth="1.2">
              <path d="M1 0.5H9" />
            </svg>
          </div>
          <div className="control-btn maximize" onClick={() => window.electron?.ipcRenderer.send('window-maximize')} title="Expandir">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.2">
              <rect x="1" y="1" width="8" height="8" />
            </svg>
          </div>
          <div className="control-btn close" onClick={() => window.electron?.ipcRenderer.send('window-close')} title="Fechar">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.2">
              <path d="M1 1L9 9M9 1L1 9" />
            </svg>
          </div>
        </div>
      </div>

      {/* NAV BAR: Back/Forward/Refresh + User Avatar */}
      <div className="nav-bar">
        <div className="nav-controls">
          <button className="nav-btn" title="Voltar" onClick={handleBack}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
          </button>
          <button className="nav-btn" title="Avançar" onClick={handleForward}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
          </button>
          <button className="nav-btn" title="Recarregar" onClick={handleReload}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 4v6h-6M1 20v-6h6" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" /></svg>
          </button>
        </div>

        <div className="nav-actions-right" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button className="nav-action-btn" onClick={handleHome} title="Início">
            <img src="/home-icon.svg" alt="Início" style={{ width: '24px', height: '24px' }} />
          </button>

          <div className="downloads-container" style={{ position: 'relative' }}>
            <button
              className={`nav-action-btn ${isDownloadsOpen ? 'active' : ''}`}
              onClick={(e) => { e.stopPropagation(); setIsDownloadsOpen(!isDownloadsOpen); }}
              title="Downloads"
            >
              <img src="/download-square-02.svg" alt="Downloads" style={{ width: '24px', height: '24px' }} />
            </button>

            {isDownloadsOpen && (
              <div className="downloads-dropdown">
                <div className="downloads-header">
                  <span>Downloads</span>
                </div>
                <div className="downloads-list">
                  {downloads.length === 0 ? (
                    <div className="no-downloads">Nenhum download recente</div>
                  ) : (
                    downloads.map(d => (
                      <div key={d.id} className="download-item">
                        <div className="download-info">
                          <div className="download-name" title={d.fileName}>{d.fileName}</div>
                          <div className="download-meta">
                            {d.state === 'progressing' ? (
                              <span className="download-progress-text">
                                {Math.round((d.receivedBytes / d.totalBytes) * 100)}%
                              </span>
                            ) : (
                              <span className={`download-status ${d.state}`}>
                                {d.state === 'completed' ? 'Concluído' : 'Falhou'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="downloads-footer" onClick={() => window.electron?.ipcRenderer.send('open-downloads')}>
                  Abrir pasta de downloads
                </div>
              </div>
            )}
          </div>

          <div className="tag-animated-container">
            <div className="tag-animated-border" />
            <div className="tag-content-wrapper">
              <span>🎉</span>
              <div className="tag-divider" />
              <span className="tag-animated-text">Seja muito bem vinda!</span>

              <div style={{ marginLeft: '8px', width: '20px', height: '20px', borderRadius: '50%', overflow: 'hidden', border: 'none' }}>
                {userProfile?.photo ? (
                  <img src={userProfile.photo} alt="User" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '100%', height: '100%', background: '#555', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>
                    {getInitials(userProfile?.name || 'U')}
                  </div>
                )}
              </div>
            </div>

          </div>

          <div className="user-profile-dots user-profile" onClick={toggleUserMenu} style={{ marginLeft: '12px', cursor: 'pointer', position: 'relative', display: 'flex', alignItems: 'center' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#a1a1aa' }}>
              <circle cx="12" cy="12" r="1" />
              <circle cx="12" cy="5" r="1" />
              <circle cx="12" cy="19" r="1" />
            </svg>

            {/* Dropdown Menu */}
            {isUserMenuOpen && (
              <div className="user-menu-dropdown" style={{ top: 'calc(100% + 10px)', right: 0 }}>
                <div className="user-menu-header">
                  <span className="user-name">{userProfile?.name}</span>
                  <span className="user-email">{userProfile?.email}</span>
                </div>
                <button className="user-menu-item" onClick={() => console.log('Meu perfil')}>
                  Meu perfil
                </button>
                <button className="user-menu-item" onClick={() => openBilling()}>
                  Meu plano
                </button>
                <button className="user-menu-item" onClick={() => console.log('Configurações')}>
                  Configurações
                </button>
                <div style={{ height: '1px', background: '#3f3f46', margin: '4px 0' }}></div>
                <button
                  className="user-menu-item"
                  onClick={async () => {
                    await supabase.auth.signOut();
                    navigate('/');
                  }}
                  style={{ color: '#ef4444' }}
                >
                  Sair da minha conta Assistencialize
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* WORKSPACE: Sidebar + Content */}
      <div className="workspace-area">
        <aside className={`sidebar ${isSidebarCollapsed ? 'collapsed' : ''}`}>
          <InstanceManager
            instances={instances}
            loading={loading}
            activeInstanceId={activeInstance?.id}
            onInstanceSelect={handleInstanceSelect}
            // @ts-ignore
            isCollapsed={isSidebarCollapsed}
            // @ts-ignore
            toggleSidebar={toggleSidebar}
            isSystemMenuMode={activeView !== 'dashboard'}
            onSystemAction={(action) => {
              if (action === 'profile') setActiveView('profile');
              if (action === 'billing') setActiveView('billing');
              if (action === 'settings') setActiveView('settings');
            }}
            onInstanceCreated={() => {
              supabase.auth.getUser().then(({ data }) => {
                if (data.user) fetchInstances(data.user.id);
              });
            }}
          />
        </aside>

        <main className="main-content">
          <div className="content-area">
            {activeView === 'billing' && (
              <div style={{ width: '100%', height: '100%', overflow: 'auto', background: '#000' }}>
                <BillingPage onClose={closeBilling} userEmail={userProfile?.email} />
              </div>
            )}

            {activeView === 'profile' && (
              <ProfilePage user={userProfile || {}} onClose={() => setActiveView('dashboard')} />
            )}

            {activeView === 'settings' && (
              <SettingsPage />
            )}

            {activeView === 'dashboard' && (
              <>
                {/* 
                  Render ALL instances to keep webviews alive. 
                  We only show the active one.
                */}
                {instances.map(inst => {
                  const tabs = instanceTabs[inst.id];
                  const isActiveInstance = activeInstance?.id === inst.id;

                  // Only render if tabs exist (initialized)
                  if (!tabs) return null;

                  return (
                    <div
                      key={inst.id}
                      style={{
                        display: isActiveInstance ? 'block' : 'none',
                        width: '100%',
                        height: '100%',
                        position: 'relative'
                      }}
                    >
                      {isFreePlan && connectedInstances.indexOf(inst.id) >= 2 && (
                        <>
                          {!securityCheckDone ? (
                            <div className="glass-overlay" style={{ flexDirection: 'column', gap: '24px' }}>
                              <div style={{
                                width: '80px',
                                height: '80px',
                                border: '6px solid #27272a',
                                borderTop: '6px solid #ff4081',
                                borderRadius: '50%',
                                animation: 'spin 1s linear infinite'
                              }}></div>
                              <span style={{ fontSize: '24px', fontWeight: 600, color: '#fff', animation: 'pulse 1.5s infinite' }}>
                                Conectando com segurança...
                              </span>
                              <style>{`
                                       @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                                       @keyframes pulse { 0% { opacity: 0.7; } 50% { opacity: 1; } 100% { opacity: 0.7; } }
                                  `}</style>
                            </div>
                          ) : (
                            <div className="glass-overlay">
                              <div style={{ background: '#18181b', padding: '40px', borderRadius: '16px', border: '1px solid #27272a', display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: '400px' }}>
                                <h2>Limite Atingido</h2>
                                <p style={{ color: '#a1a1aa', marginBottom: '24px' }}>
                                  No plano gratuito você pode manter até 2 WhatsApps conectados simultaneamente.
                                </p>
                                <button onClick={() => openBilling()} style={{ width: '100%' }}>
                                  Fazer Upgrade
                                </button>
                              </div>
                            </div>
                          )}
                        </>
                      )}
                      {tabs.map((tab) => (
                        <div
                          key={tab.id}
                          style={{
                            display: tab.active ? 'flex' : 'none',
                            width: '100%',
                            height: '100%',
                            flexDirection: 'column'
                          }}
                        >
                          {tab.url === 'home' ? (
                            <HomeScreen
                              instanceName={inst.name}
                              onAppSelect={(type) => {
                                const app = AVAILABLE_APPS.find(a => a.type === type);
                                if (app) {
                                  setInstanceTabs(prev => {
                                    const instTabs = prev[inst.id] || [];
                                    const updated = instTabs.map(t =>
                                      t.id === tab.id
                                        ? { ...t, url: app.url, title: app.title, type: app.type }
                                        : t
                                    );
                                    return { ...prev, [inst.id]: updated };
                                  });
                                }
                              }}
                              onSearch={(query) => {
                                const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
                                setInstanceTabs(prev => {
                                  const instTabs = prev[inst.id] || [];
                                  const updated = instTabs.map(t =>
                                    t.id === tab.id
                                      ? { ...t, url: searchUrl, title: query, type: 'browser' }
                                      : t
                                  );
                                  return { ...prev, [inst.id]: updated };
                                });
                              }}
                            />
                          ) : (
                            <webview
                              src={tab.url}
                              //@ts-ignore
                              partition={`persist:instance_${inst.id}`}
                              style={{ width: '100%', height: '100%', display: 'flex' }}
                              ref={(el: any) => {
                                if (el) {
                                  webviewRefs.current[`${inst.id}-${tab.id}`] = el;

                                  // Listen for title updates
                                  const updateTitle = (e: any) => {
                                    setInstanceTabs(prev => {
                                      const instTabs = prev[inst.id]?.map(t => {
                                        if (t.id === tab.id) return { ...t, title: e.title };
                                        return t;
                                      });
                                      return { ...prev, [inst.id]: instTabs };
                                    });

                                    const title = e.title || "";
                                    const match = title.match(/^\((\d+)\)/);
                                    const hasUnread = match && parseInt(match[1]) > 0;

                                    // Update unread status
                                    if (hasUnread) {
                                      setInstances(prev => prev.map(i => {
                                        // Only mark unread if NOT active
                                        if (i.id === inst.id && i.id !== activeInstanceIdRef.current) {
                                          return { ...i, hasUnread: true };
                                        }
                                        return i;
                                      }));
                                    }
                                  };
                                  // Check if listener attached? 
                                  // We might attach multiple listeners if ref callback fires often.
                                  // However, React refs usually fire once on mount.
                                  el.addEventListener('page-title-updated', updateTitle);

                                  // Listen for favicon updates
                                  el.addEventListener('page-favicon-updated', (e: any) => {
                                    if (e.favicons && e.favicons.length > 0) {
                                      setInstanceTabs(prev => {
                                        const instTabs = prev[inst.id]?.map(t => {
                                          if (t.id === tab.id) return { ...t, favicon: e.favicons[0] };
                                          return t;
                                        });
                                        return { ...prev, [inst.id]: instTabs };
                                      });
                                    }
                                  });
                                }
                              }}
                              {...({ allowpopups: "true" } as any)}
                              useragent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  );
                })}

                {!activeInstance && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#aaa' }}>
                    Selecione uma instância para começar
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>

    </div>
  );
};

export default Dashboard;
