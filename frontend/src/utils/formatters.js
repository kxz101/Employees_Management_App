export function formatDate(value) {
    if (!value) {
        return "—";
    }

    const date = new Date(`${value}T00:00:00`);

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(date);
}

export function formatTime(value) {
    if (!value) {
        return "—";
    }

    return value.slice(0, 5);
}

export function formatCurrency(value) {
    if (value === null || value === undefined) {
        return "—";
    }

    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "EUR",
    }).format(Number(value));
}

export function formatNumber(value, maximumFractionDigits = 2) {
    if (value === null || value === undefined) {
        return "—";
    }

    return new Intl.NumberFormat("en-US", {
        maximumFractionDigits,
    }).format(Number(value));
}

export function formatPercentage(value) {
    if (value === null || value === undefined) {
        return "—";
    }

    return new Intl.NumberFormat("en-US", {
        style: "percent",
        maximumFractionDigits: 1,
    }).format(Number(value));
}

export function formatMonth(value) {
    const validMonthPattern =
        /^\d{4}-(0[1-9]|1[0-2])$/;

    if (
        !value ||
        !validMonthPattern.test(value)
    ) {
        return "Select a month";
    }

    const [year, month] = value
        .split("-")
        .map(Number);

    const date = new Date(
        year,
        month - 1,
        1,
    );

    if (Number.isNaN(date.getTime())) {
        return "Select a month";
    }

    return new Intl.DateTimeFormat(
        "en-US",
        {
            month: "long",
            year: "numeric",
        },
    ).format(date);
}

export function getCurrentMonthValue() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");

    return `${year}-${month}`;
}