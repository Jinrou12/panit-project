import React, { createContext, useContext } from 'react';
import { getRoleCapabilities } from './authSyncService';

const DEFAULT_CAPABILITIES = getRoleCapabilities(null);

export const AuthRoleContext = createContext({
  authUser: null,
  capabilities: DEFAULT_CAPABILITIES
});

export function useAuthRole() {
  return useContext(AuthRoleContext);
}
