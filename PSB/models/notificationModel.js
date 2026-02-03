const pool = require('../utilities/db');

const NotificationModel = {
    /**
     * Saves or updates a push subscription for a user.
     * Uses ON CONFLICT to avoid duplicates for the same endpoint.
     * @param {object} params
     * @param {number} params.userId - The ID of the user.
     * @param {object} params.subscription - The push subscription object from the browser.
     * @returns {Promise<void>}
     */
    async saveSubscription({ userId, subscription }) {
        const { endpoint, keys } = subscription;
        const query = {
            text: `
                INSERT INTO push_subscriptions (user_id, endpoint, p256dh, auth)
                VALUES ($1, $2, $3, $4)
                ON CONFLICT (endpoint) DO NOTHING;
            `,
            values: [
                userId,
                endpoint,
                keys.p256dh,
                keys.auth
            ],
        };
        await pool.query(query);
    },

    /**
     * Retrieves all push subscriptions for a given user.
     * @param {number} targetUserId - The ID of the user.
     * @returns {Promise<Array<object>>} - A promise that resolves to an array of subscription objects.
     */
    async getSubscriptionsByUserId(targetUserId) {
        const result = await pool.query(
            'SELECT * FROM push_subscriptions WHERE user_id = $1',
            [targetUserId]
        );
        return result.rows;
    },

    /**
     * Retrieves all push subscriptions from the database.
     * @returns {Promise<Array<object>>} - A promise that resolves to an array of all subscription objects.
     */
    async getAllSubscriptions() {
        const result = await pool.query('SELECT * FROM push_subscriptions');
        return result.rows;
    },

    /**
     * Deletes a push subscription by its endpoint.
     * This is used for cleanup when a subscription is no longer valid.
     * @param {string} endpoint - The endpoint URL of the subscription to delete.
     * @returns {Promise<void>}
     */
    async deleteSubscriptionByEndpoint(endpoint) {
        await pool.query('DELETE FROM push_subscriptions WHERE endpoint = $1', [endpoint]);
    }
};

module.exports = NotificationModel;
