/* ============================================
   IMAGE CACHE MODULE
   Handles caching of character images for offline play
   ============================================ */

/**
 * ImageCache class for managing character sprite caching
 * Provides offline support via Cache API
 */
export class ImageCache {
    constructor() {
        this.cacheName = 'tung-sahur-v3';
        this.imageLoaded = false;
        this.useCustomImage = false;
    }
    
    /**
     * Attempts to cache the image from the given URL
     * @param {string} url - The image URL to cache
     * @returns {Promise<boolean>} - True if caching succeeded
     */
    async cacheImage(url) {
        // Skip caching if URL is invalid or placeholder
        if (!url || url.includes('githubusercontent.com/user/repo')) return false;
        
        try {
            const cache = await caches.open(this.cacheName);
            const response = await fetch(url, { mode: 'cors' });
            
            if (response.ok) {
                await cache.put(url, response.clone());
                this.imageLoaded = true;
                this.useCustomImage = true;
                return true;
            }
        } catch (error) {
            console.log('Image cache failed, using SVG fallback');
        }
        return false;
    }
    
    /**
     * Retrieves cached image from storage
     * @param {string} url - The image URL to retrieve
     * @returns {Promise<Response|null>} - Cached response or null
     */
    async getImage(url) {
        // Skip if URL is invalid or placeholder
        if (!url || url.includes('githubusercontent.com/user/repo')) return null;
        
        try {
            const cache = await caches.open(this.cacheName);
            const response = await cache.match(url);
            
            if (response) {
                this.imageLoaded = true;
                this.useCustomImage = true;
                return response;
            }
        } catch (error) {
            console.log('Cache read failed');
        }
        return null;
    }
    
    /**
     * Clears old cache versions
     * @returns {Promise<void>}
     */
    async clearOldCaches() {
        try {
            const cacheNames = await caches.keys();
            const oldCaches = cacheNames.filter(name => 
                name.startsWith('tung-sahur-') && name !== this.cacheName
            );
            
            await Promise.all(
                oldCaches.map(name => caches.delete(name))
            );
        } catch (error) {
            console.log('Failed to clear old caches');
        }
    }
}

