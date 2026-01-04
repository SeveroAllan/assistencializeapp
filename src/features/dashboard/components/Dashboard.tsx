import React, { useState, useEffect } from 'react'; // Re-trigger compilation
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../../lib/supabaseClient';
import InstanceManager from './InstanceManager';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const [activeInstance, setActiveInstance] = useState<any>(null);
  const [userEmail, setUserEmail] = useState<string>('Usuário');
  //   Lifted state from InstanceManager
  const [instances, setInstances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Track unread status: { [instanceId]: boolean }
  const [unreadStatus, setUnreadStatus] = useState<{ [key: string]: boolean }>({});
  // Track custom avatars: { [instanceId]: string }
  const [customAvatars, setCustomAvatars] = useState<{ [key: string]: string }>({});
  // Subscription limit (default 2 for free plan)
  const [subscriptionLimit, setSubscriptionLimit] = useState<number>(2);

  // Sidebar resizing state
  const [sidebarWidth, setSidebarWidth] = useState(320);

  const webviewsRef = React.useRef<{ [key: string]: any }>({});

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user && user.email) {
        setUserEmail(user.email);

        // Fetch subscription details
        try {
          const { data: subData } = await supabase
            .from('user_subscriptions')
            .select('*, plans(*)')
            .eq('user_id', user.id)
            .single();

          if (subData && (subData as any).plans && (subData as any).plans.max_instances) {
            setSubscriptionLimit((subData as any).plans.max_instances);
          }
        } catch (error) {
          console.log("No subscription found or error fetching, defaulting to free tier.");
        }
      }
    };
    getUser();
    fetchInstances();
  }, []);

  // Poll for profile pictures
  useEffect(() => {
    const interval = setInterval(() => {
      Object.entries(webviewsRef.current).forEach(([id, webview]) => {
        if (webview && !customAvatars[id]) {
          try {
            // Attempt to extract profile picture from WhatsApp Web DOM
            // Selector targets the header image. Might change if WhatsApp updates UI.
            // header > div > div > img  is a common structure for the user profile
            webview.executeJavaScript(`
                         (function() {
                             const img = document.querySelector('header img');
                             return img ? img.src : null;
                         })()
                     `).then((src: string | null) => {
              if (src && src.startsWith('http')) {
                setCustomAvatars(prev => {
                  if (prev[id] !== src) {
                    return { ...prev, [id]: src };
                  }
                  return prev;
                });
              }
            }).catch(() => { }); // Ignore errors if webview is not ready
          } catch (e) { }
        }
      });
    }, 3000); // Check every 3 seconds

    return () => clearInterval(interval);
  }, [customAvatars]);

  const fetchInstances = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('whatsapp_instances')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      if (error) throw error;

      if (data) {
        const formattedInstances = (data as any[]).map(inst => ({
          id: inst.id,
          name: inst.name,
          active: false,
          status: 'offline',
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${inst.name}`
        }));
        setInstances(formattedInstances);
        // Set first instance as active if none selected
        if (!activeInstance && formattedInstances.length > 0) {
          setActiveInstance(formattedInstances[0]);
        }
      }
    } catch (err: any) {
      console.error('Error fetching instances:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        throw error;
      }
      navigate('/');
    } catch (error: any) {
      console.error('Error logging out:', error.message);
    }
  };

  const handleInstanceSelect = (inst: any) => {
    setActiveInstance(inst);
    // Clear unread status when selected
    setUnreadStatus(prev => ({
      ...prev,
      [inst.id]: false
    }));
  };

  // Merge instances with unread status and custom avatars
  const instancesWithStatus = instances.map(inst => ({
    ...inst,
    hasUnread: !!unreadStatus[inst.id],
    avatar: customAvatars[inst.id] || inst.avatar
  }));

  return (
    <div className="dashboard-container">
      <aside
        className="sidebar"
        style={{ width: `${sidebarWidth}px`, minWidth: `${sidebarWidth}px` }}
      >
        <div className="window-controls">
          <div className="control red" onClick={() => window.electron?.ipcRenderer.send('window-close')} title="Fechar"></div>
          <div className="control yellow" onClick={() => window.electron?.ipcRenderer.send('window-minimize')} title="Minimizar"></div>
          <div className="control green" onClick={() => window.electron?.ipcRenderer.send('window-maximize')} title="Expandir"></div>
        </div>

        <InstanceManager
          instances={instancesWithStatus}
          loading={loading}
          activeInstanceId={activeInstance?.id}
          onInstanceSelect={handleInstanceSelect}
          onInstanceCreated={fetchInstances}
        />

        <div className="sidebar-footer-controls">
          <div className="size-selector">
            <button
              className={sidebarWidth === 260 ? 'active' : ''}
              onClick={() => setSidebarWidth(260)}
            >
              Compacto
            </button>
            <button
              className={sidebarWidth === 320 ? 'active' : ''}
              onClick={() => setSidebarWidth(320)}
            >
              Normal
            </button>
            <button
              className={sidebarWidth === 450 ? 'active' : ''}
              onClick={() => setSidebarWidth(450)}
            >
              Largo
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="top-bar">
          <div className="user-profile">
            <img
              src={`https://api.dicebear.com/7.x/initials/svg?seed=${userEmail}`}
              alt="Profile"
              className="user-avatar"
            />
            <span className="user-name">{userEmail}</span>
            <button className="menu-dots" onClick={handleLogout} title="Sair">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="1" />
                <circle cx="12" cy="5" r="1" />
                <circle cx="12" cy="19" r="1" />
              </svg>
            </button>
          </div>
        </header>

        <div className="content-area">
          {instances.length === 0 && !loading && (
            <div className="empty-state">
              <p>Crie uma instância para começar</p>
            </div>
          )}

          {instances.map((inst, index) => {
            // Lock if over limit AND connected (has detected avatar)
            const isLocked = index >= subscriptionLimit && !!customAvatars[inst.id];

            return (
              <div
                key={inst.id}
                style={{
                  display: activeInstance?.id === inst.id ? 'block' : 'none',
                  height: '100%',
                  width: '100%',
                  position: 'relative'
                }}
              >
                {isLocked && (
                  <div className="glass-overlay">
                    <div className="pricing-overlay-content">
                      <div className="pricing-header">
                        <h2>Precisa gerenciar <span>mais</span> contas?</h2>
                        <p>Escolhe o melhor plano para você.</p>
                      </div>

                      <div className="pricing-cards">
                        {/* Plan 1 */}
                        <div className="pricing-card">
                          <div className="card-content">
                            <div className="plan-header">
                              <div className="plan-count">5</div>
                              <div className="plan-label">Contas<br />ativas</div>
                            </div>

                            <div className="plan-price-row">
                              <span className="currency">R$</span>
                              <span className="amount">8,99</span>
                              <span className="period">no 1º mês</span>
                            </div>
                            <div className="sub-price">DEPOIS 29/MÊS</div>

                            <div className="separator"></div>

                            <p className="features-title">E ainda garante:</p>
                            <ul className="features-list">
                              <li>Atualização anual</li>
                              <li>Suporte priorizado</li>
                              <li>Grupo vip de assistentes</li>
                              <li>E-book estratégias de captação</li>
                            </ul>

                            <button
                              className="invest-btn"
                              // @ts-ignore
                              onClick={() => window.electron?.openExternal('https://pay.kirvano.com/f4c46d8a-ba9c-4a7c-811d-5cae87b8c2cd')}
                            >
                              Investir nesse
                            </button>
                          </div>
                        </div>

                        {/* Plan 2 - Highlighted */}
                        <div className="pricing-card highlight">
                          <div className="badge-wrapper">
                            <span className="badge yellow">Mais escolhido</span>
                          </div>
                          <div className="card-content">
                            <div className="plan-header">
                              <div className="plan-count">18</div>
                              <div className="plan-label">Contas<br />ativas</div>
                            </div>

                            <div className="plan-price-row">
                              <span className="currency">R$</span>
                              <span className="amount">11,99</span>
                              <span className="period">no 1º mês</span>
                            </div>
                            <div className="sub-price">DEPOIS 67/MÊS</div>

                            <div className="separator"></div>

                            <p className="features-title">E ainda garante:</p>
                            <ul className="features-list">
                              <li>Atualização anual</li>
                              <li>Suporte priorizado</li>
                              <li>Grupo vip de assistentes</li>
                              <li>E-book estratégias de captação</li>
                            </ul>

                            <button
                              className="invest-btn"
                              // @ts-ignore
                              onClick={() => window.electron?.openExternal('https://pay.kirvano.com/af396ba2-0632-459a-b824-6d7c00915b8e')}
                            >
                              Investir nesse
                            </button>
                          </div>
                        </div>

                        {/* Plan 3 - Lifetime */}
                        <div className="pricing-card">
                          <div className="badge-wrapper">
                            <span className="badge pink">MENSALIDADE R$0,00</span>
                          </div>
                          <div className="card-content">
                            <h3 className="plan-name-title">Vitálicio</h3>

                            <div className="plan-price-row box-price">
                              <span className="currency">R$</span>
                              <span className="amount">397</span>
                            </div>
                            <div className="sub-price">PAGAMENTO ÚNICO</div>
                            <p className="system-own">O sistema é seu!</p>

                            <div className="separator"></div>

                            <p className="features-title">E ainda garante:</p>
                            <ul className="features-list">
                              <li>Atualização anual</li>
                              <li>Suporte priorizado</li>
                              <li>Grupo vip de assistentes</li>
                            </ul>

                            <button
                              className="invest-btn"
                              // @ts-ignore
                              onClick={() => window.electron?.openExternal('https://pay.kirvano.com/c0339270-73d6-48c4-b8a5-64ee59d77138')}
                            >
                              Investir nesse
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="pricing-footer">
                        <a href="#">Ficou com dúvidas? Clique aqui e fale com o time!</a>
                      </div>
                    </div>
                  </div>
                )}

                {/* @ts-ignore */}
                <webview
                  src="https://web.whatsapp.com/"
                  partition={`persist:${inst.id}`}
                  style={{ width: '100%', height: '100%', border: 'none' }}
                  useragent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
                  // @ts-ignore
                  allowpopups="true"
                  ref={(ref: any) => {
                    if (ref) {
                      webviewsRef.current[inst.id] = ref; // Store ref
                      // Attach listener for title update
                      const handleTitleUpdate = (e: any) => {
                        const title = e.title;
                        // Check for (N) pattern
                        const match = title.match(/\((\d+)\)/);
                        const hasUnread = !!match;

                        setUnreadStatus(prev => {
                          if (prev[inst.id] !== hasUnread) {
                            return { ...prev, [inst.id]: hasUnread };
                          }
                          return prev;
                        });
                      };
                      ref.addEventListener('page-title-updated', handleTitleUpdate);
                    }
                  }}
                />
              </div>
            )
          })}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
