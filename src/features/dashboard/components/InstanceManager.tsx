import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import './InstanceManager.css';
import './CreateInstanceModal.css';

export type Instance = {
  id: string;
  name: string;
  active: boolean;
  status: 'online' | 'offline';
  avatar: string;
  hasUnread?: boolean;
};

interface InstanceManagerProps {
  instances: Instance[];
  loading: boolean;
  onInstanceSelect: (instance: Instance) => void;
  activeInstanceId?: string;
  onInstanceCreated: () => void;
  isCollapsed: boolean;
  toggleSidebar: () => void;
  isSystemMenuMode?: boolean;
  onSystemAction?: (action: 'profile' | 'billing' | 'settings') => void;
}

const InstanceManager: React.FC<InstanceManagerProps> = ({
  instances,
  loading,
  onInstanceSelect,
  activeInstanceId,
  onInstanceCreated,
  isCollapsed,
  toggleSidebar,
  isSystemMenuMode = false,
  onSystemAction
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newInstanceName, setNewInstanceName] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Avatar Upload State
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Menu and Edit states
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [editingInstance, setEditingInstance] = useState<Instance | null>(null);

  const openModal = () => {
    setIsModalOpen(true);
    setEditingInstance(null);
    setNewInstanceName('');
    setAvatarFile(null);
    setPreviewUrl(null);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setNewInstanceName('');
    setEditingInstance(null);
    setAvatarFile(null);
    setPreviewUrl(null);
    setError(null);
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (activeMenuId && !(event.target as Element).closest('.instance-options-wrapper')) {
        setActiveMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [activeMenuId]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatarFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError(null);
    }
  };

  const handleCreateOrUpdateInstance = async () => {
    if (!newInstanceName.trim()) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const name = newInstanceName.trim();
      let avatarUrl = editingInstance?.avatar || null;

      // Upload Avatar if selected
      if (avatarFile) {
        const fileExt = avatarFile.name.split('.').pop();
        const fileName = `${Date.now()}.${fileExt}`;
        const filePath = `${user.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('avatares')
          .upload(filePath, avatarFile, { upsert: true });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from('avatares')
          .getPublicUrl(filePath);

        avatarUrl = publicUrlData.publicUrl;
        console.log('DEBUG: Avatar Public URL generated:', avatarUrl); // DEBUG log
      }

      if (editingInstance) {
        // Update existing instance
        const updates: any = { name, avatar: avatarUrl };

        const { error } = await (supabase
          .from('whatsapp_instances') as any)
          .update(updates)
          .eq('id', editingInstance.id);

        if (error) throw error;
      } else {
        // Create new instance
        const { error } = await (supabase
          .from('whatsapp_instances') as any)
          .insert({
            user_id: user.id,
            name: name,
            avatar: avatarUrl
          });

        if (error) throw error;
      }

      onInstanceCreated();
      closeModal();
    } catch (err: any) {
      console.error('Error saving instance:', err.message);
      setError(err.message || 'Erro ao salvar instância.');
    }
  };

  const handleDeleteInstance = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Tem certeza que deseja excluir esta instância?')) {
      setActiveMenuId(null);
      return;
    }

    try {
      const { error } = await supabase
        .from('whatsapp_instances')
        .delete()
        .eq('id', id);

      if (error) throw error;

      onInstanceCreated();
      setActiveMenuId(null);
    } catch (err: any) {
      console.error('Error deleting instance:', err.message);
      setError('Erro ao deletar instância.');
    }
  };

  const handleStartEdit = (instance: Instance, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingInstance(instance);
    setNewInstanceName(instance.name);
    if (instance.avatar && !instance.avatar.includes('avataaars')) {
      setPreviewUrl(instance.avatar);
    } else {
      setPreviewUrl(null);
    }
    setAvatarFile(null);
    setIsModalOpen(true);
    setActiveMenuId(null);
  };

  const toggleMenu = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveMenuId(activeMenuId === id ? null : id);
  };

  const handleSelectInstance = (instance: Instance) => {
    if (onInstanceSelect) {
      onInstanceSelect(instance);
    }
  };

  if (loading) {
    return (
      <div className={`instance-manager ${isCollapsed ? 'collapsed' : ''}`}>
        {!isCollapsed && <p style={{ color: '#fff' }}>Carregando...</p>}
      </div>
    );
  }

  return (
    <div className={`instance-manager ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header" style={{ justifyContent: isCollapsed ? 'center' : 'space-between' }}>
        {!isCollapsed && !isSystemMenuMode && <h2>Meus perfis ({instances.length})</h2>}
        {!isCollapsed && isSystemMenuMode && <h2>Menu</h2>}

        <div
          className="toggle-icon-wrapper"
          onClick={toggleSidebar}
          title={isCollapsed ? "Expandir" : "Recolher"}
          style={{ cursor: 'pointer', padding: '4px', display: 'flex' }}
        >
          {isCollapsed ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M13 17l5-5-5-5M6 17l5-5-5-5" /></svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 17l-5-5 5-5M18 17l-5-5 5-5" /></svg>
          )}
        </div>
      </div>

      {error && !isCollapsed && <div style={{ color: 'red', padding: '0 16px', fontSize: '12px', marginBottom: '8px' }}>{error}</div>}

      {isSystemMenuMode ? (
        <div className="system-menu-list" style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center', marginTop: '20px' }}>
          {/* Profile */}
          <button
            className="system-menu-btn"
            onClick={() => onSystemAction?.('profile')}
            title="Meu perfil"
            style={{ background: 'transparent', border: 'none', color: '#a1a1aa', cursor: 'pointer', padding: '8px', borderRadius: '8px', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#27272a'; e.currentTarget.style.color = '#fff'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#a1a1aa'; }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </button>

          {/* Billing - Highlighted */}
          <button
            className="system-menu-btn"
            onClick={() => onSystemAction?.('billing')}
            title="Meu plano"
            style={{ background: '#27272a', border: '1px solid #3f3f46', color: '#fff', cursor: 'pointer', padding: '8px', borderRadius: '8px', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"></path>
            </svg>
          </button>

          {/* Settings */}
          <button
            className="system-menu-btn"
            onClick={() => onSystemAction?.('settings')}
            title="Configurações"
            style={{ background: 'transparent', border: 'none', color: '#a1a1aa', cursor: 'pointer', padding: '8px', borderRadius: '8px', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#27272a'; e.currentTarget.style.color = '#fff'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#a1a1aa'; }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
          </button>
        </div>
      ) : (
        <div className="instance-list">
          {instances.map((instance, index) => (
            <div
              key={instance.id}
              className={`instance-card ${instance.id === activeInstanceId ? 'active' : ''}`}
              onClick={() => handleSelectInstance(instance)}
              title={instance.name}
              style={{
                paddingTop: '12px',
                paddingBottom: '12px',
                justifyContent: isCollapsed ? 'center' : 'flex-start'
              }}
            >
              <div className="instance-avatar-wrapper">
                {instance.avatar ? (
                  <img
                    src={`${instance.avatar}?t=${Date.now()}`}
                    alt={instance.name}
                    className="instance-avatar"
                    onError={(e) => {
                      // Fallback: hide image if it fails to load so placeholder behind it (if any) shows? 
                      // Actually, let's just create a better structure in next step if this fails.
                      (e.target as HTMLImageElement).style.display = 'none';
                      // Force showing placeholder sibling? Too complex without component refactor.
                    }}
                  />
                ) : (
                  <div className="default-avatar-placeholder">
                    P{index + 1}
                  </div>
                )}
                {instance.hasUnread && <div className="unread-badge"></div>}
              </div>

              {!isCollapsed && (
                <>
                  <div className="instance-info">
                    <span className="instance-name">{instance.name}</span>
                  </div>

                  <div className="instance-actions">
                    <div className="whatsapp-icon-wrapper">
                      <svg className="whatsapp-icon-small" viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                      </svg>
                    </div>

                    <div className="instance-options-wrapper">
                      <button
                        className="instance-options-btn"
                        onClick={(e) => toggleMenu(instance.id, e)}
                        title="Opções"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="1"></circle>
                          <circle cx="12" cy="5" r="1"></circle>
                          <circle cx="12" cy="19" r="1"></circle>
                        </svg>
                      </button>

                      {activeMenuId === instance.id && (
                        <div className="instance-dropdown">
                          <button onClick={(e) => handleStartEdit(instance, e)}>Editar nome</button>
                          <button onClick={(e) => handleDeleteInstance(instance.id, e)} className="delete-btn">Deletar</button>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content-new">

            <div className="avatar-upload-placeholder" onClick={() => fileInputRef.current?.click()}>
              {previewUrl ? (
                <img src={previewUrl} alt="Preview" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
              ) : (
                <>
                  <span className="avatar-text">FOTO</span>
                  <span className="optional-badge">Opcional</span>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                ref={fileInputRef}
                onChange={handleFileChange}
              />
            </div>

            <div className="input-group">
              <input
                type="text"
                className="modal-input"
                value={newInstanceName}
                onChange={(e) => setNewInstanceName(e.target.value)}
                placeholder="Dê um nome"
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleCreateOrUpdateInstance()}
              />
            </div>

            {error && <p style={{ color: '#ff4081', fontSize: '12px', marginBottom: '20px', marginTop: '-20px' }}>{error}</p>}

            <div className="modal-actions-new">
              <button className="btn-cancel" onClick={closeModal}>Cancelar</button>
              <button className="btn-add" onClick={handleCreateOrUpdateInstance}>
                {editingInstance ? 'Salvar' : 'Adicionar'}
              </button>
            </div>

          </div>
        </div>
      )}

      {!isSystemMenuMode && (
        <button className="add-new-btn" onClick={openModal} title="Adicionar nova instância">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          {!isCollapsed && " Adicionar novo"}
        </button>
      )}
    </div>
  );
};

export default InstanceManager;
