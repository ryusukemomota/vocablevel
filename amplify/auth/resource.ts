import { defineAuth } from '@aws-amplify/backend';

export const auth = defineAuth({
  loginWith: {
    email: true,
    // Google OAuth: uncomment after setting GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET
    // externalProviders: {
    //   google: {
    //     clientId: secret('GOOGLE_CLIENT_ID'),
    //     clientSecret: secret('GOOGLE_CLIENT_SECRET'),
    //   },
    //   callbackUrls: ['http://localhost:5173/', 'https://main.YOUR_APP_ID.amplifyapp.com/'],
    //   logoutUrls: ['http://localhost:5173/', 'https://main.YOUR_APP_ID.amplifyapp.com/'],
    // },
  },
});
