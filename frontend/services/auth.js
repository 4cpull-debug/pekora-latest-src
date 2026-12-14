import request from "../lib/request"
import { getFullUrl, getBaseUrl2 } from "../lib/request";

export const login = ({ username, password, totpCode }) => {
  // The website's active login handler is the root /v1/login route.
  // /apisite/auth/v2/login is intentionally disabled in the backend.
  const loginName = totpCode ? `${username}|${totpCode}` : username;
  return request('POST', getBaseUrl2('/v1/login'), {
    ctype: 'username',
    cvalue: loginName,
    password,
  });
}

export const logout = () => {
  return request('POST', getFullUrl('auth', '/v2/logout'), {});
}

export const changePassword = ({ existingPassword, newPassword }) => {
  return request('POST', getFullUrl('auth', `/v2/user/passwords/change`), {
    currentPassword: existingPassword,
    newPassword,
  });
}

export const validateUsername = ({ username, context }) => {
  return request('GET', getFullUrl('auth', `/v1/usernames/validate?username=${encodeURIComponent(username)}&context=${encodeURIComponent(context)}`)).then(d => d.data)
}

export const changeUsername = ({ username, password }) => {
  return request('POST', getFullUrl('auth', `/v1/username`), {
    username,
    password,
  })
}

export const logoutFromAllOtherSessions = () => {
  return request('POST', getFullUrl('auth', '/v2/logoutfromallsessionsandreauthenticate'))
}