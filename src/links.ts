// Links to other sites and the résumé open in a new tab
export const newTab = (link: string) => link.startsWith('http') || link.endsWith('.pdf') ? { target: '_blank', rel: 'noreferrer' } : {}
