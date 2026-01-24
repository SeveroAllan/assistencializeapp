export type TabType = 'google-agenda' | 'nfse' | 'iclinic' | 'tribemd' | 'chatgpt' | 'google-sheets' | 'google' | 'whatsapp';

export interface Tab {
    id: string;
    type: TabType;
    title: string;
    url: string;
    icon: string;
}

export interface InstanceWithTabs {
    id: string;
    name: string;
    active: boolean;
    status: 'online' | 'offline';
    avatar: string;
    hasUnread?: boolean;
    tabs: Tab[];
    activeTabId: string;
}

export const AVAILABLE_APPS = [
    {
        type: 'google-agenda' as TabType,
        title: 'Google Agenda',
        url: 'https://calendar.google.com/',
        icon: 'https://www.google.com/s2/favicons?domain=calendar.google.com&sz=128',
        description: 'Organize seus compromissos'
    },
    {
        type: 'nfse' as TabType,
        title: 'NFSe Nacional',
        url: 'https://www.nfse.gov.br/EmissorNacional/Login',
        icon: 'https://www.google.com/s2/favicons?domain=www.nfse.gov.br&sz=128',
        description: 'Emissor Nacional de Notas'
    },
    {
        type: 'iclinic' as TabType,
        title: 'iClinic',
        url: 'https://app.iclinic.com.br/',
        icon: 'https://www.google.com/s2/favicons?domain=app.iclinic.com.br&sz=128',
        description: 'Gestão de clínicas'
    },
    {
        type: 'tribemd' as TabType,
        title: 'TribeMD',
        url: 'https://app.tribemd.com/login',
        icon: 'https://www.google.com/s2/favicons?domain=app.tribemd.com&sz=128',
        description: 'Plataforma médica'
    },
    {
        type: 'chatgpt' as TabType,
        title: 'ChatGPT',
        url: 'https://chatgpt.com/',
        icon: 'https://www.google.com/s2/favicons?domain=chatgpt.com&sz=128',
        description: 'Inteligência Artificial'
    },
    {
        type: 'google-sheets' as TabType,
        title: 'Google Planilhas',
        url: 'https://docs.google.com/spreadsheets/u/0/',
        icon: 'https://www.google.com/s2/favicons?domain=docs.google.com&sz=128',
        description: 'Planilhas online'
    },
    {
        type: 'google' as TabType,
        title: 'Google',
        url: 'https://www.google.com/',
        icon: 'https://www.google.com/s2/favicons?domain=google.com&sz=128',
        description: 'Pesquisa'
    }
];
