const API_URL =
    import.meta.env.VITE_API_URL ?? "http://localhost:8080";

const SAFE_METHODS = new Set([
    "GET",
    "HEAD",
    "OPTIONS",
    "TRACE",
]);

let csrfLoaded = false;

export class ApiError extends Error {
    constructor(message, status, data = null) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.data = data;
    }
}

async function parseResponse(response) {
    if (response.status === 204) {
        return null;
    }

    const text = await response.text();

    if (!text) {
        return null;
    }

    const contentType =
        response.headers.get("content-type") ?? "";

    if (contentType.includes("application/json")) {
        try {
            return JSON.parse(text);
        } catch {
            return { message: text };
        }
    }

    return text;
}

function getErrorMessage(data, response) {
    if (typeof data === "string" && data.trim()) {
        return data;
    }

    if (data?.message) {
        return data.message;
    }

    if (data?.error) {
        return data.error;
    }

    return `Request failed with status ${response.status}`;
}

function readCookie(name) {
    const cookiePrefix = `${encodeURIComponent(name)}=`;

    const cookie = document.cookie
        .split("; ")
        .find((entry) => entry.startsWith(cookiePrefix));

    if (!cookie) {
        return null;
    }

    return decodeURIComponent(
        cookie.substring(cookiePrefix.length),
    );
}

export async function loadCsrfToken(forceRefresh = false) {
    if (csrfLoaded && !forceRefresh) {
        return;
    }

    const response = await fetch(
        `${API_URL}/api/auth/csrf`,
        {
            method: "GET",
            credentials: "include",
        },
    );

    const data = await parseResponse(response);

    if (!response.ok) {
        throw new ApiError(
            getErrorMessage(data, response),
            response.status,
            data,
        );
    }

    csrfLoaded = true;
}
export function resetCsrfToken() {
    csrfLoaded = false;
}

export async function apiRequest(
    path,
    {
        method = "GET",
        body,
        headers = {},
        accessToken = null,
    } = {},
) {
    const normalizedMethod = method.toUpperCase();
    const requestHeaders = new Headers(headers);

    if (accessToken) {
        requestHeaders.set(
            "Authorization",
            `Bearer ${accessToken}`,
        );
    }

    let requestBody = body;

    if (
        body !== undefined &&
        body !== null &&
        !(body instanceof FormData) &&
        typeof body !== "string"
    ) {
        requestHeaders.set(
            "Content-Type",
            "application/json",
        );

        requestBody = JSON.stringify(body);
    }

    if (!SAFE_METHODS.has(normalizedMethod)) {
        await loadCsrfToken();

        let csrfToken = readCookie("XSRF-TOKEN");

        if (!csrfToken) {
            await loadCsrfToken(true);
            csrfToken = readCookie("XSRF-TOKEN");
        }

        if (!csrfToken) {
            throw new ApiError(
                "The CSRF token cookie is missing.",
                403,
            );
        }

        requestHeaders.set(
            "X-XSRF-TOKEN",
            csrfToken,
        );
    }

    const response = await fetch(
        `${API_URL}${path}`,
        {
            method: normalizedMethod,
            headers: requestHeaders,
            body: requestBody,
            credentials: "include",
        },
    );

    const data = await parseResponse(response);

    if (!response.ok) {
        throw new ApiError(
            getErrorMessage(data, response),
            response.status,
            data,
        );
    }

    return data;
}