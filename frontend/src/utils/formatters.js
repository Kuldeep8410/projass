export const formatDateTime = (dateStr, timeStr) => {
    try {
        const d = new Date(dateStr);
        const day = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        return { day, time: timeStr };
    } catch (e) {
        return { day: dateStr, time: timeStr };
    }
}
