/**
 * Simple utility to detect if the user is on a mobile device
 * @returns {boolean}
 */
export const isMobileDevice = () => {
    return (
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
        (window.innerWidth <= 768)
    );
};

/**
 * Opens a URL in a new tab, particularly useful for PDFs on mobile
 * @param {string} url 
 */
export const openInNewTab = (url) => {
    const newWindow = window.open(url, '_blank', 'noopener,noreferrer');
    if (newWindow) newWindow.opener = null;
};
