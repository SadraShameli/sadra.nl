export const profileAccountMessages = {
    addEmailFirst: 'Add an email address before setting a password.',
    approvalSent:
        'Approval link sent to your current address. Approve it there, then verify the new one.',
    confirmPassword: 'Confirm new password',
    currentPassword: 'Current password',
    deletion: {
        description: 'Permanently remove your account and all data.',
        dialogDescription:
            "We'll email you a link to confirm. Opening it permanently deletes your account and all associated data. This action cannot be undone.",
        failed: 'Could not delete your account.',
        title: 'Delete account',
    },
    displayName: 'Display name',
    displayNamePlaceholder: 'Your name',
    email: 'Email',
    emailFailed: 'Could not update email.',
    emailPlaceholder: 'your@email.com',
    nameFailed: 'Could not save name.',
    newPassword: 'New password',
    noChanges: 'No changes to save.',
    noPassword: "You don't have a password yet.",
    password: 'Password',
    passwordFailed: 'Could not update password.',
    saved: 'Profile saved.',
    setPassword: 'Email me a set-password link',
    setPasswordFailed: 'Could not send the email.',
    setPasswordSent: 'Check your inbox for the password set-up link.',
} as const;
