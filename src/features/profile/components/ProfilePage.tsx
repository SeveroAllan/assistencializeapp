import React from 'react';

interface ProfilePageProps {
    user: any;
    onClose?: () => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ user, onClose }) => {
    return (
        <div style={{ color: '#fff', padding: '40px', fontFamily: 'Manrope, sans-serif', height: '100%', overflow: 'auto', background: '#000' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>Meu Perfil</h1>
            <p style={{ color: '#a1a1aa' }}>Gerencie suas informações pessoais.</p>

            <div style={{ marginTop: '24px', background: '#18181b', padding: '24px', borderRadius: '12px', border: '1px solid #27272a', maxWidth: '600px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                    <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#3f3f46', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {user?.photo ? (
                            <img src={user.photo} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            <span style={{ fontSize: '24px' }}>{user?.name?.charAt(0).toUpperCase()}</span>
                        )}
                    </div>
                    <div>
                        <h2 style={{ margin: 0, fontSize: '18px', color: '#fff' }}>{user?.name || 'Usuário'}</h2>
                        <p style={{ margin: 0, color: '#a1a1aa', fontSize: '14px' }}>{user?.email}</p>
                    </div>
                </div>

                <div style={{ borderTop: '1px solid #27272a', paddingTop: '16px' }}>
                    <p style={{ fontSize: '14px', color: '#71717a' }}>ID do Usuário: <span style={{ fontFamily: 'monospace', color: '#a1a1aa' }}>{user?.id || '...'}</span></p>
                </div>
            </div>
        </div>
    );
};
export default ProfilePage;
