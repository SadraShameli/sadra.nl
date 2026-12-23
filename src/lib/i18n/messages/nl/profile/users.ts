import { type profileUsersMessages } from '~/lib/i18n/messages/en/profile/users';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileUsersMessages: Translated<
    typeof profileUsersMessages
> = {
    allRoles: 'Alle rollen',
    changeRole: 'Rol wijzigen naar {role}',
    create: 'Aanmaken',
    created: 'Gebruiker aangemaakt.',
    createFailed: 'De gebruiker kan niet worden aangemaakt.',
    createTitle: 'Gebruiker aanmaken',
    creating: 'Aanmaken…',
    deleted: 'Gebruiker verwijderd.',
    deleteDescription:
        'De gebruiker en alle bijbehorende gegevens worden definitief verwijderd.',
    deleteFailed: 'De gebruiker kan niet worden verwijderd.',
    deleteTitle: '“{name}” verwijderen?',
    email: 'E-mail',
    emptyTitle: 'Nog geen gebruikers',
    joined: 'Lid sinds',
    name: 'Naam',
    new: 'Nieuwe gebruiker',
    noun: 'gebruikers',
    password: 'Wachtwoord',
    role: 'Rol',
    roleFailed: 'De rol kan niet worden gewijzigd.',
    roles: {
        admin: 'Beheerder',
        root: 'Root',
        user: 'Gebruiker',
    },
    roleUpdated: 'Rol gewijzigd.',
    search: 'Gebruikers zoeken…',
};
