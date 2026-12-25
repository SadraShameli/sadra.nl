import { type profileUsersMessages } from '~/lib/i18n/messages/en/profile/users';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileUsersMessages: Translated<
    typeof profileUsersMessages
> = {
    allRoles: 'Alle rollen',
    changeRole: 'Rol wijzigen naar {role}',
    changeRoleTitle: 'Rol van “{name}” wijzigen naar {role}?',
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
    roleEffects: {
        admin: 'Een beheerder kan Gebruikers en Sensor Hub openen, gebruikers en andere beheerders toevoegen, blokkeren en verwijderen, en hun rol, e-mailadres en wachtwoord wijzigen. Inloggen als een gebruiker die geen beheerder is, kan ook. Alleen de eigenaar is beschermd.',
        user: 'Deze persoon kan Gebruikers en Sensor Hub niet meer openen.',
    },
    roleFailed: 'De rol kon niet worden gewijzigd.',
    roles: {
        admin: 'Beheerder',
        root: 'Eigenaar',
        user: 'Gebruiker',
    },
    roleUpdated: 'Rol gewijzigd.',
    search: 'Gebruikers zoeken',
};
