// Utility functions for role-based access control

/**
 * Check if user has any of the required roles
 * @param {Object} user - The user object with roles
 * @param {string[]} requiredRoles - Array of roles that would grant access
 * @returns {boolean} - True if user has any of the required roles
 */
export const hasAnyRole = (user, requiredRoles) => {
  if (!user || !user.roles || !Array.isArray(requiredRoles)) {
    return false;
  }
  
  // If no specific roles are required, allow access
  if (requiredRoles.length === 0) {
    return true;
  }
  
  // Check if user has any of the required roles
  return requiredRoles.some(role => user.roles.includes(role));
};

/**
 * Check if user has all of the required roles
 * @param {Object} user - The user object with roles
 * @param {string[]} requiredRoles - Array of roles that are all required
 * @returns {boolean} - True if user has all of the required roles
 */
export const hasAllRoles = (user, requiredRoles) => {
  if (!user || !user.roles || !Array.isArray(requiredRoles)) {
    return false;
  }
  
  // If no specific roles are required, allow access
  if (requiredRoles.length === 0) {
    return true;
  }
  
  // Check if user has all of the required roles
  return requiredRoles.every(role => user.roles.includes(role));
};

/**
 * Check if user is a SuperAdmin
 * @param {Object} user - The user object
 * @returns {boolean} - True if user is a SuperAdmin
 */
export const isSuperAdmin = (user) => {
  return hasAnyRole(user, ['SuperAdmin']);
};

/**
 * Check if user can manage events
 * @param {Object} user - The user object
 * @returns {boolean} - True if user can manage events
 */
export const canManageEvents = (user) => {
  return hasAnyRole(user, ['SuperAdmin', 'AdminEvent', 'EventManager']);
};

export const canManageProposals = (user) => {
  return hasAnyRole(user, ['SuperAdmin', 'EventManager']);
};

/**
 * Check if user can manage achievements
 * @param {Object} user - The user object
 * @returns {boolean} - True if user can manage achievements
 */
export const canManageAchievements = (user) => {
  return hasAnyRole(user, ['SuperAdmin', 'AdminAchievement']);
};

/**
 * Check if user can manage the shop
 * @param {Object} user - The user object
 * @returns {boolean} - True if user can manage the shop
 */
export const canManageShop = (user) => {
  return hasAnyRole(user, ['SuperAdmin', 'AdminShop']);
};

/**
 * Check if user can manage users
 * @param {Object} user - The user object
 * @returns {boolean} - True if user can manage users
 */
export const canManageUsers = (user) => {
  return hasAnyRole(user, ['SuperAdmin', 'AdminUser']);
};

/**
 * Check if user is a student
 * @param {Object} user - The user object
 * @returns {boolean} - True if user is a student
 */
export const isStudent = (user) => {
  return hasAnyRole(user, ['Student']);
};

export default {
  hasAnyRole,
  hasAllRoles,
  isSuperAdmin,
  canManageEvents,
  canManageAchievements,
  canManageShop,
  canManageUsers,
  isStudent,
  canManageProposals
};