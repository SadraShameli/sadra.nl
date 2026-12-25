import { type profileUsersMessages } from '~/lib/i18n/messages/en/profile/users';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileUsersMessages: Translated<
    typeof profileUsersMessages
> = {
    allRoles: 'Alle rollen',
    changeRole: 'Rol wijzigen naar {role}',
    create: 'Gebruiker toevoegen',
    created: 'Gebruiker toegevoegd.',
    createFailed: 'De gebruiker kon niet worden toegevoegd.',
    createTitle: 'Gebruiker toevoegen',
    creating: 'Toevoegen…',
    deleted: 'Gebruiker verwijderd.',
    deleteDescription:
        'De gebruiker en alle bijbehorende gegevens worden definitief verwijderd.',
    deleteFailed: 'De gebruiker kon niet worden verwijderd.',
    deleteTitle: '“{name}” verwijderen?',
    email: 'E-mail',
    emptyTitle: 'Nog geen gebruikers',
    joined: 'Lid sinds',
    name: 'Naam',
    new: 'Gebruiker toevoegen',
    noun: 'gebruikers',
    password: 'Wachtwoord',
    role: 'Rol',
    roleFailed: 'De rol kon niet worden gewijzigd.',
    roles: {
        admin: 'Beheerder',
        root: 'Eigenaar',
        user: 'Gebruiker',
    },
    roleUpdated: 'Rol gewijzigd.',
    search: 'Gebruikers zoeken',
};
