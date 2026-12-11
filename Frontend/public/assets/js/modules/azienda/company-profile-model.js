const fixedEmailSlots = ['pec', 'amministrazione', 'personale'];
const phoneLabels = { telefonoAzienda: 'Telefono azienda', faxAzienda: 'Fax', referenteCellulare: 'Cellulare referente' };
export function companyProfileContacts(data) {
    const emails = fixedEmailSlots.map(slot => {
        const item = data.emails?.[slot] || {};
        return { ...item, id: slot, label: item.tipo || slot, address: item.email || (slot === 'pec' ? data.aziendaEmail : '') || '', password: item.password || (slot === 'pec' ? data.aziendaEmailPassword : '') || '', sourceSlot: slot };
    });
    (data.emails?.extra || []).forEach((item, index) => emails.push({ ...item, id: item.id || 'extra-' + index, sourceIndex: index, sourceSlot: 'extra', label: item.tipo || 'Email', address: item.email || '' }));
    const phones = Object.entries(phoneLabels).map(([id, label]) => ({id, label, number: data[id] || '', ...data.phoneAccountLinks?.[id]}));
    return { emails: emails.filter(e => e.address), phones: phones.filter(p => p.number) };
}
export function findCompanyProfileContact(data, type, id) {
    if (type === 'utility') return (data.siteUtilities || []).find(item => item.id === id);
    return companyProfileContacts(data)[type === 'email' ? 'emails' : 'phones'].find(c => c.id === id);
}
export function companyContactLinkPatch(data, contact, type, link, {clearPassword = false} = {}) {
    if (type === 'utility') return {siteUtilities: data.siteUtilities.map(item => item.id === contact.id ? {...item, ...link} : item)};
    if (type === 'phone') return { phoneAccountLinks: { ...data.phoneAccountLinks, [contact.id]: { ...data.phoneAccountLinks?.[contact.id], ...link } } };
    const emails = structuredClone(data.emails || {});
    if (contact.sourceSlot === 'extra') {
        emails.extra[contact.sourceIndex] = { ...emails.extra[contact.sourceIndex], id: contact.id, ...link, ...(clearPassword ? {password: ''} : {}) };
    } else {
        emails[contact.sourceSlot] = { ...emails[contact.sourceSlot], email: contact.address, ...link, ...(clearPassword ? {password: ''} : {}) };
    }
    // La PEC può ancora avere una copia nel vecchio campo radice: quando
    // l'utente sceglie esplicitamente la rimozione vanno pulite entrambe.
    return {
        emails,
        ...(clearPassword && contact.sourceSlot === 'pec' ? {aziendaEmailPassword: ''} : {})
    };
}

export function classifyCompanyProfilePassword(profilePassword, accountPassword) {
    const profile = String(profilePassword || '');
    const account = String(accountPassword || '');
    if (!profile) return 'profile-empty';
    if (!account) return 'account-empty';
    return profile === account ? 'same' : 'different';
}
export function companyProfileDraft(contact, sourceCompanyId, type, ownerUid, targetCompanyId = '') {
    return { profileContactId: contact.id, contactType: type, contactValue: type === 'utility' ? contact.id : contact.address || contact.number, sourceCompanyId, companyId: targetCompanyId, ownerUid };
}

export function companyAccountReferences(account, reference, remove=false) {
    const entries=[...(account?.linkedCompanyProfileFields || []),...(account?.linkedCompanyProfileField?[account.linkedCompanyProfileField]:[])];
    const key=item=>[item.companyId,item.type,item.id].join(':');
    const unique=new Map(entries.map(item=>[key(item),item]));
    if(remove)unique.delete(key(reference));else unique.set(key(reference),reference);
    return [...unique.values()];
}
