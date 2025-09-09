import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client with authentication required
export const base44 = createClient({
  appId: "68c00e8098c1cc94c731ea3e", 
  requiresAuth: true // Ensure authentication is required for all operations
});
