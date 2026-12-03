// Links to other sites open in a new tab
export const newTab = (link: string) => link.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {}
