let accesstoken = null;
let refreshPromise = null;
let onSessionExpired = null;

// Saving the token
 function setAccessToken(token) {
  accesstoken = token; // puts a token into memory
}

// on session expired
 function setSessionExpiredHandler(fn) {
  onSessionExpired = fn;
}

// Getting a new token (one refresh at a time)
 function doRefresh() {
  if (refreshPromise) {
    return refreshPromise;
  }
  refreshPromise = (async () => {
    try {
      const res = await fetch("/api/auth/refresh", {
        method: "POST",
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setAccessToken(data.accesstoken);
        return accesstoken;
      }
      setAccessToken(null);
      return false;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

// The routes that must not refresh
const NO_REFRESH_ROUTES = ["/api/auth/login", "/api/auth/refresh", '/api/auth/me'];

function isNoRefreshRoute(url) {
  return NO_REFRESH_ROUTES.includes(String(url).split("?")[0]);
}

// Sending one request
function send(url, method, body) {
  const headers = { "Content-Type": "application/json" };
  if (accesstoken) {
    headers.Authorization = `Bearer ${accesstoken}`;
  }
  return fetch(url, {
    method,
    headers,
    credentials: "include",
    body: body ? JSON.stringify(body) : undefined,
  });
}

// When a request fails, the page needs more than a message
 class ApiError extends Error {
  constructor(status, message, fieldErrors = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

// Choosing a message
function messageFor(status, data) {
  if (data && data.message) return data.message;
  if (status === 403) return "You do not have permission to do this.";
  if (status === 404) return "Not found.";
  if (status === 409) return "This record already exists.";
  if (status === 429) return "Too many attempts. Please wait a minute and try again.";
  if (status >= 500) return "Server error. Please try again.";
  return "Something went wrong. Please try again.";
}

// The function pages call, so they never write fetch or handle tokens
 async function request(url, method, body) {
  let res = await send(url, method, body);

  if (res.status === 401 && !isNoRefreshRoute(url)) {
    const newtoken = await doRefresh();
    if (newtoken) {
      res = await send(url, method, body);
    } else {
      if (onSessionExpired) onSessionExpired();
      throw new ApiError(401, "Your session has expired. Please log in again.");
    }
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(res.status, messageFor(res.status, data), data.errors || {});
  }
  return data;
}

// Shortcuts
 const api = {
  get: (url) => request(url, "GET"),
  post: (url, body) => request(url, "POST", body),
  put: (url, body) => request(url, "PUT", body),
  del: (url) => request(url, "DELETE"),
};

export { setAccessToken, setSessionExpiredHandler, doRefresh, ApiError, request, api }