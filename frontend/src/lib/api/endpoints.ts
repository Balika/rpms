/**
 * API Gateway Endpoints
 * 
 * This file defines all gateway endpoints organized by project modules.
 * All API files should import and use these endpoints instead of hardcoding URLs.
 */

const API_VERSION = '/api/v1'

/**
 * Authentication endpoints
 */
export const authEndpoints = {
  login: `${API_VERSION}/auth/login`,
  register: `${API_VERSION}/auth/register`,
  logout: `${API_VERSION}/auth/logout`,
  refresh: `${API_VERSION}/auth/refresh`,
} as const

/**
 * User management endpoints
 */
export const userEndpoints = {
  list: `${API_VERSION}/users`,
  detail: (id: string) => `${API_VERSION}/users/${id}`,
  create: `${API_VERSION}/users`,
  update: (id: string) => `${API_VERSION}/users/${id}`,
  delete: (id: string) => `${API_VERSION}/users/${id}`,
  resetPassword: (id: string) => `${API_VERSION}/users/${id}/reset-password`,
  suspend: (id: string) => `${API_VERSION}/users/${id}/suspend`,
  updateRole: (id: string) => `${API_VERSION}/users/${id}/role`,
} as const

/**
 * Project management endpoints
 */
export const projectEndpoints = {
  list: `${API_VERSION}/projects`,
  detail: (id: string) => `${API_VERSION}/projects/${id}`,
  create: `${API_VERSION}/projects`,
  update: (id: string) => `${API_VERSION}/projects/${id}`,
  delete: (id: string) => `${API_VERSION}/projects/${id}`,
} as const

/**
 * Progress tracking endpoints
 */
export const progressEndpoints = {
  list: `${API_VERSION}/progress`,
  detail: (id: string) => `${API_VERSION}/progress/${id}`,
  create: `${API_VERSION}/progress`,
  update: (id: string) => `${API_VERSION}/progress/${id}`,
  delete: (id: string) => `${API_VERSION}/progress/${id}`,
  byProject: (projectId: string) => `${API_VERSION}/progress?project_id=${projectId}`,
} as const

/**
 * Milestone endpoints
 */
export const milestoneEndpoints = {
  list: `${API_VERSION}/milestones`,
  detail: (id: string) => `${API_VERSION}/milestones/${id}`,
  create: `${API_VERSION}/milestones`,
  update: (id: string) => `${API_VERSION}/milestones/${id}`,
  delete: (id: string) => `${API_VERSION}/milestones/${id}`,
  byProject: (projectId: string) => `${API_VERSION}/milestones?project_id=${projectId}`,
} as const

/**
 * Contractor endpoints
 */
export const contractorEndpoints = {
  list: `${API_VERSION}/contractors`,
  detail: (id: string) => `${API_VERSION}/contractors/${id}`,
  create: `${API_VERSION}/contractors`,
  update: (id: string) => `${API_VERSION}/contractors/${id}`,
  delete: (id: string) => `${API_VERSION}/contractors/${id}`,
} as const

/**
 * Funding source endpoints
 */
export const fundingSourceEndpoints = {
  list: `${API_VERSION}/funding-sources`,
  detail: (id: string) => `${API_VERSION}/funding-sources/${id}`,
  create: `${API_VERSION}/funding-sources`,
  update: (id: string) => `${API_VERSION}/funding-sources/${id}`,
  delete: (id: string) => `${API_VERSION}/funding-sources/${id}`,
  byProject: (projectId: string) => `${API_VERSION}/funding-sources?project_id=${projectId}`,
} as const

/**
 * Related project endpoints
 */
export const relatedProjectEndpoints = {
  list: `${API_VERSION}/related-projects`,
  detail: (id: string) => `${API_VERSION}/related-projects/${id}`,
  create: `${API_VERSION}/related-projects`,
  update: (id: string) => `${API_VERSION}/related-projects/${id}`,
  delete: (id: string) => `${API_VERSION}/related-projects/${id}`,
  byProject: (projectId: string) => `${API_VERSION}/related-projects?project_id=${projectId}`,
} as const

/**
 * Variation order endpoints
 */
export const variationOrderEndpoints = {
  list: `${API_VERSION}/variation-orders`,
  detail: (id: string) => `${API_VERSION}/variation-orders/${id}`,
  create: `${API_VERSION}/variation-orders`,
  update: (id: string) => `${API_VERSION}/variation-orders/${id}`,
  delete: (id: string) => `${API_VERSION}/variation-orders/${id}`,
  byProject: (projectId: string) => `${API_VERSION}/variation-orders?project_id=${projectId}`,
} as const

/**
 * Media endpoints
 */
export const mediaEndpoints = {
  list: `${API_VERSION}/media`,
  detail: (id: string) => `${API_VERSION}/media/${id}`,
  upload: `${API_VERSION}/media`,
  update: (id: string) => `${API_VERSION}/media/${id}`,
  delete: (id: string) => `${API_VERSION}/media/${id}`,
  byProject: (projectId: string) => `${API_VERSION}/media?project_id=${projectId}`,
} as const

/**
 * IPC (Interim Payment Certificate) endpoints
 */
export const ipcEndpoints = {
  list: `${API_VERSION}/ipcs`,
  detail: (id: string) => `${API_VERSION}/ipcs/${id}`,
  create: `${API_VERSION}/ipcs`,
  update: (id: string) => `${API_VERSION}/ipcs/${id}`,
  delete: (id: string) => `${API_VERSION}/ipcs/${id}`,
  byProject: (projectId: string) => `${API_VERSION}/ipcs?project_id=${projectId}`,
} as const

/**
 * Payment endpoints
 */
export const paymentEndpoints = {
  list: `${API_VERSION}/payments`,
  detail: (id: string) => `${API_VERSION}/payments/${id}`,
  create: `${API_VERSION}/payments`,
  update: (id: string) => `${API_VERSION}/payments/${id}`,
  delete: (id: string) => `${API_VERSION}/payments/${id}`,
  byProject: (projectId: string) => `${API_VERSION}/payments?project_id=${projectId}`,
  byIpc: (ipcId: string) => `${API_VERSION}/payments?ipc_id=${ipcId}`,
} as const

/**
 * Budget endpoints
 */
export const budgetEndpoints = {
  list: `${API_VERSION}/budgets`,
  detail: (id: string) => `${API_VERSION}/budgets/${id}`,
  create: `${API_VERSION}/budgets`,
  update: (id: string) => `${API_VERSION}/budgets/${id}`,
  delete: (id: string) => `${API_VERSION}/budgets/${id}`,
  byProject: (projectId: string) => `${API_VERSION}/budgets?project_id=${projectId}`,
} as const

/**
 * Financial endpoints (general)
 */
export const financialEndpoints = {
  list: `${API_VERSION}/financial`,
  detail: (id: string) => `${API_VERSION}/financial/${id}`,
  create: `${API_VERSION}/financial`,
  update: (id: string) => `${API_VERSION}/financial/${id}`,
  delete: (id: string) => `${API_VERSION}/financial/${id}`,
} as const

/**
 * Agency endpoints
 */
export const agencyEndpoints = {
  list: `${API_VERSION}/agencies`,
  detail: (id: string) => `${API_VERSION}/agencies/${id}`,
  create: `${API_VERSION}/agencies`,
  update: (id: string) => `${API_VERSION}/agencies/${id}`,
  delete: (id: string) => `${API_VERSION}/agencies/${id}`,
} as const

/**
 * Region endpoints
 */
export const regionEndpoints = {
  list: `${API_VERSION}/regions`,
  detail: (id: string) => `${API_VERSION}/regions/${id}`,
  create: `${API_VERSION}/regions`,
  update: (id: string) => `${API_VERSION}/regions/${id}`,
  delete: (id: string) => `${API_VERSION}/regions/${id}`,
} as const

/**
 * Town endpoints
 */
export const townEndpoints = {
  list: `${API_VERSION}/towns`,
  detail: (id: string) => `${API_VERSION}/towns/${id}`,
  create: `${API_VERSION}/towns`,
  update: (id: string) => `${API_VERSION}/towns/${id}`,
  delete: (id: string) => `${API_VERSION}/towns/${id}`,
} as const

/**
 * District endpoints
 */
export const districtEndpoints = {
  list: `${API_VERSION}/districts`,
  detail: (id: string) => `${API_VERSION}/districts/${id}`,
  create: `${API_VERSION}/districts`,
  update: (id: string) => `${API_VERSION}/districts/${id}`,
  delete: (id: string) => `${API_VERSION}/districts/${id}`,
} as const

