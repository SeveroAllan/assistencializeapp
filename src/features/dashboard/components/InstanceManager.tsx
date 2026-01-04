import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import './InstanceManager.css';

export type Instance = {
  id: string;
  name: string;
  active: boolean; // This might be redundant if we use activeInstanceId, but we'll keep it for now
  status: 'online' | 'offline';
  avatar: string;
  hasUnread?: boolean; // Added for the unread indicator
};

interface InstanceManagerProps {
  instances: Instance[];
  loading: boolean;
  onInstanceSelect: (instance: Instance) => void;
  activeInstanceId?: string;
  onInstanceCreated: () => void;
}

const InstanceManager: React.FC<InstanceManagerProps> = ({
  instances,
  loading,
  onInstanceSelect,
  activeInstanceId,
  onInstanceCreated
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newInstanceName, setNewInstanceName] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Menu and Edit states
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [editingInstance, setEditingInstance] = useState<Instance | null>(null);

  const openModal = () => {
    setIsModalOpen(true);
    setEditingInstance(null);
    setNewInstanceName('');
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setNewInstanceName('');
    setEditingInstance(null);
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

  const handleCreateOrUpdateInstance = async () => {
    if (!newInstanceName.trim()) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const name = newInstanceName.trim();

      if (editingInstance) {
        // Update existing instance
        const { error } = await (supabase
          .from('whatsapp_instances') as any)
          .update({ name })
          .eq('id', editingInstance.id);

        if (error) throw error;
      } else {
        // Create new instance
        const { error } = await (supabase
          .from('whatsapp_instances') as any)
          .insert({
            user_id: user.id,
            name: name
          });

        if (error) throw error;
      }

      onInstanceCreated(); // Refresh list
      closeModal();

    } catch (err: any) {
      console.error('Error saving instance:', err.message);
      setError('Erro ao salvar instância.');
    }
  };

  const handleDeleteInstance = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent selecting the instance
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

      onInstanceCreated(); // Refresh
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
    return <div className="instance-manager"><p style={{ color: '#fff', padding: '20px' }}>Carregando...</p></div>;
  }

  return (
    <div className="instance-manager">
      <div className="sidebar-header">
        <img src="/imgs/logo.svg" alt="Logo" style={{ height: '32px' }} />
        <button className="add-instance-btn" onClick={openModal} aria-label="Add Instance">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {error && <div style={{ color: 'red', padding: '0 16px', fontSize: '12px' }}>{error}</div>}

      <div className="instance-list">
        {instances.map((instance) => (
          <div
            key={instance.id}
            className={`instance-card ${instance.id === activeInstanceId ? 'active' : ''}`}
            onClick={() => handleSelectInstance(instance)}
          >
            <img src={instance.avatar} alt={instance.name} className="instance-avatar" />
            <span className="instance-name">{instance.name}</span>

            {/* Options Menu Trigger */}
            <div className="instance-options-wrapper">
              <button
                className="instance-options-btn"
                onClick={(e) => toggleMenu(instance.id, e)}
                title="Opções"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="1"></circle>
                  <circle cx="19" cy="12" r="1"></circle>
                  <circle cx="5" cy="12" r="1"></circle>
                </svg>
              </button>

              {activeMenuId === instance.id && (
                <div className="instance-dropdown">
                  <button onClick={(e) => handleStartEdit(instance, e)}>Editar nome</button>
                  <button onClick={(e) => handleDeleteInstance(instance.id, e)} className="delete-btn">Deletar</button>
                </div>
              )}
            </div>

            {instance.hasUnread && instance.id !== activeInstanceId && (
              <div className="unread-dot"></div>
            )}
            {instance.status === 'online' && !instance.hasUnread && <div className="status-dot"></div>}
          </div>
        ))}
        {instances.length === 0 && !loading && (
          <p style={{ color: '#aaa', fontSize: '12px', padding: '0 16px' }}>Nenhuma instância encontrada.</p>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>{editingInstance ? 'Editar Instância' : 'Nova Instância'}</h3>
            <input
              type="text"
              value={newInstanceName}
              onChange={(e) => setNewInstanceName(e.target.value)}
              placeholder="Nome (ex: Pessoal, Vendas...)"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleCreateOrUpdateInstance()}
            />
            {error && <p style={{ color: '#ff5f57', fontSize: '12px', marginTop: '-10px', marginBottom: '10px' }}>{error}</p>}
            <div className="modal-actions">
              <button className="cancel-btn" onClick={closeModal}>Cancelar</button>
              <button className="create-btn" onClick={handleCreateOrUpdateInstance}>
                {editingInstance ? 'Salvar' : 'Criar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstanceManager;
