export const emailMessages = {
    accountDeletion: {
        body: 'Click the button below to permanently delete your account and all of its data. Open it in the browser where you are logged in. This link expires in {lifetime}.',
        button: 'Delete my account',
        ignore: 'If you didn’t ask for this, ignore this email and change your password. Your account stays as it is.',
        subject: 'Confirm deleting your {site} account',
        title: 'Delete your account',
    },
    device: {
        id: 'Device ID',
        name: 'Name',
        preview: 'New device registered: {device}',
        subject: 'New device',
        title: 'New device registered',
    },
    emailChange: {
        body: 'Someone logged in to your account asked to change its email address to {newEmail}. Click the button below to approve it; after that a verification link goes to the new address. This link expires in {lifetime}.',
        button: 'Approve change',
        ignore: 'If this wasn’t you, don’t click the link and change your password right away.',
        preview: 'Approve the email change on your {site} account',
        subject: 'Confirm your new {site} email address',
        title: 'Approve your email change',
    },
    labels: {
        device: 'Device',
        location: 'Location',
    },
    layout: {
        codeExpiry:
            'The code expires in {lifetime} and works once. Never share it with anyone.',
        ignore: 'If you didn’t request this, you can safely ignore this email.',
        manageNotifications: 'Manage notifications',
    },
    location: {
        id: 'Location number',
        name: 'Name',
        preview: 'New location added: {location}',
        subject: 'New location',
        title: 'New location added',
    },
    loudness: {
        alert: '⚠ Warning',
        measured: 'Measured value',
        preview: 'Loudness alert: {value} exceeded threshold {threshold}',
        subject: 'Loudness alert',
        threshold: 'Threshold',
        title: 'Loudness threshold exceeded',
    },
    magicLink: {
        body: 'Click the button below to log in. This link expires in {lifetime}.',
        button: 'Log in',
        codePrompt: 'Or enter this code to log in:',
        preview: 'Your login link for {site}',
        subject: 'Log in to {site}',
    },
    passwordReset: {
        body: 'Click the button below to reset your password. This link expires in {lifetime}.',
        button: 'Reset password',
        preview: 'Reset your password on {site}',
        subject: 'Reset your password',
    },
    reading: {
        preview: 'New sensor reading received',
        readings: 'Readings',
        subject: 'New reading',
        title: 'New sensor reading',
    },
    recording: {
        file: 'File',
        preview: 'New recording: {file}',
        subject: 'New recording',
    },
    verification: {
        body: 'Click the button below to verify your email address. This link expires in {lifetime}.',
        button: 'Verify email',
        codePrompt: 'Or enter this code to verify your email address:',
        notMe: 'Wasn’t you? Don’t use the link or the code: whoever created the account could then log in with your address. You can ignore this email. To use the account yourself, <link>ask for a login link</link> instead, which removes their access.',
        preview: 'Verify your email address for {site}',
        signUpBody:
            'If that was you, click the button below to verify your email address. This link expires in {lifetime}.',
        signUpNotice:
            'An account for {email} was created on {site} on {time} UTC.',
        subject: 'Verify your email',
    },
} as const;
